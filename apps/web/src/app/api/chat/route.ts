import { connection } from "next/server";

import { toLang } from "@/i18n/config";
import { askAssistant, isChatConfigured } from "@/lib/chat/ask";
import {
  MAX_HISTORY,
  MAX_QUESTION_LENGTH,
  type ChatError,
  type ChatMessage,
} from "@/lib/chat/limits";
import { createRateLimiter, getClientIp } from "@/lib/rate-limit";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const MAX_ANSWER_LENGTH = 4000;
const MAX_BODY_BYTES = 200_000;
const ANSWER_TIMEOUT_MS = 60_000;

const allowBurst = createRateLimiter({ limit: 20, windowMs: 10 * MINUTE });
const allowVisitorToday = createRateLimiter({ limit: 60, windowMs: DAY });
/** Hard ceiling on spending: every visitor together, per day. */
const allowSiteToday = createRateLimiter({
  limit: Number(process.env.CHAT_DAILY_LIMIT) || 200,
  windowMs: DAY,
});

const NO_STORE = { "cache-control": "no-store" };

const fail = (error: ChatError, status: number) =>
  Response.json({ error }, { status, headers: NO_STORE });

/** Returns the conversation, trimmed to size, or null when the body is not one. */
function readMessages(body: unknown): ChatMessage[] | null {
  const list = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(list)) return null;

  const messages: ChatMessage[] = [];
  for (const item of list.slice(-MAX_HISTORY)) {
    const { role, content } = (item ?? {}) as Partial<ChatMessage>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    const text = content.trim();
    if (!text || (role === "user" && text.length > MAX_QUESTION_LENGTH)) return null;
    messages.push({ role, content: text.slice(0, MAX_ANSWER_LENGTH) });
  }

  // A conversation starts with the visitor, and there must be a question to answer.
  while (messages[0]?.role === "assistant") messages.shift();
  return messages.at(-1)?.role === "user" ? messages : null;
}

/** Lets the chat window show the contact form right away when there is no assistant. */
export async function GET() {
  await connection();
  return Response.json({ available: isChatConfigured() }, { headers: NO_STORE });
}

export async function POST(request: Request) {
  // Browsers send this header on HTTPS; other sites must not spend this site's tokens.
  const origin = request.headers.get("sec-fetch-site");
  if (origin && origin !== "same-origin") return fail("invalid", 403);
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return fail("invalid", 413);
  if (!isChatConfigured()) return fail("unavailable", 503);

  const visitor = getClientIp(request.headers);
  if (!allowBurst(visitor) || !allowVisitorToday(visitor)) return fail("too-many", 429);

  const body: unknown = await request.json().catch(() => null);
  const messages = readMessages(body);
  if (!messages) return fail("invalid", 400);

  if (!allowSiteToday("all")) {
    console.warn("Chat: the daily limit is reached, see CHAT_DAILY_LIMIT.");
    return fail("unavailable", 503);
  }

  // Leaving the page stops the request, so no tokens are spent on an answer nobody reads.
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(ANSWER_TIMEOUT_MS)]);
  const lang = toLang((body as { lang?: unknown }).lang);
  const answer = askAssistant(messages, lang, signal);
  const logFailure = (message: string, error: unknown) => {
    if (!request.signal.aborted) console.error(message, error);
  };

  // Wait for the first words: until then a failure can still be reported with a status code.
  let first: IteratorResult<string>;
  try {
    first = await answer.next();
  } catch (error) {
    logFailure("Chat: no answer.", error);
    return fail("unavailable", 503);
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      if (!first.done) controller.enqueue(encoder.encode(first.value));
    },
    async pull(controller) {
      try {
        const { done, value } = await answer.next();
        if (done) controller.close();
        else controller.enqueue(encoder.encode(value));
      } catch (error) {
        logFailure("Chat: the answer was cut off.", error);
        controller.error(error);
      }
    },
    async cancel() {
      await answer.return(undefined);
    },
  });

  return new Response(stream, {
    headers: {
      ...NO_STORE,
      "content-type": "text/plain; charset=utf-8",
      // Tells nginx not to collect the whole answer before passing it on.
      "x-accel-buffering": "no",
    },
  });
}

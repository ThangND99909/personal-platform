import "server-only";

import OpenAI from "openai";

import { formatDate, todayInVietnam } from "@/lib/format";

import { getKnowledge } from "./knowledge";
import type { ChatMessage } from "./limits";
import { maskContactDetails } from "./mask";
import { buildSystemPrompt } from "./prompt";

const REFUSED =
  'Câu này mình chưa trả lời được. Bạn bấm "Để lại số điện thoại" ở cuối khung chat để được trả lời trực tiếp nhé.';

/** False until an API key is set; the chat window then offers the contact form instead. */
export const isChatConfigured = () => Boolean(process.env.OPENAI_API_KEY);

/** Streams the answer piece by piece. Throws when the AI service fails. */
export async function* askAssistant(
  messages: ChatMessage[],
  signal: AbortSignal,
): AsyncGenerator<string> {
  const client = new OpenAI({ maxRetries: 1, timeout: 30_000 });
  const { brandName, text } = await getKnowledge();

  const stream = await client.responses.create(
    {
      model: process.env.OPENAI_MODEL || "gpt-6-luna",
      stream: true,
      // Without this OpenAI keeps every conversation for 30 days so it can be opened again.
      store: false,
      reasoning: { effort: "low" },
      text: { verbosity: "low" },
      // Answers are short; the room is for the model's own reasoning, which counts too.
      max_output_tokens: 4096,
      input: [
        // First and the same for every visitor, so requests close together read it from the cache at a fraction of the price.
        { role: "developer", content: buildSystemPrompt(brandName, text) },
        // After the cached part, so a new day does not invalidate it.
        { role: "developer", content: `Hôm nay là ngày ${formatDate(todayInVietnam())}.` },
        ...messages.map(({ role, content }) => ({
          role,
          // Answers may quote the owner's own number, which has to stay readable.
          content: role === "user" ? maskContactDetails(content) : content,
        })),
      ],
    },
    { signal },
  );

  let hasText = false;
  let refused = false;
  let result: OpenAI.Responses.Response | undefined;
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") {
      hasText = true;
      yield event.delta;
    } else if (event.type === "response.refusal.delta") {
      refused = true;
    } else if (event.type === "response.completed" || event.type === "response.incomplete") {
      result = event.response;
    } else if (event.type === "response.failed") {
      throw new Error(`The model failed: ${event.response.error?.message ?? "no reason given"}`);
    } else if (event.type === "error") {
      throw new Error(`The AI service reported an error: ${event.message}`);
    }
  }
  if (!result) throw new Error("The answer ended early.");

  // Sizes only: what visitors write is never logged.
  const { model, status, usage } = result;
  const stopped = result.incomplete_details?.reason;
  console.info(
    `Chat: ${model}, ${stopped ?? status}, tokens in ${usage?.input_tokens ?? 0}, of which cached ${usage?.input_tokens_details.cached_tokens ?? 0}, out ${usage?.output_tokens ?? 0}`,
  );

  if (refused || stopped === "content_filter") yield hasText ? `\n\n${REFUSED}` : REFUSED;
  else if (!hasText) throw new Error(`The model returned no text (${stopped ?? status}).`);
  else if (stopped) yield "…";
}

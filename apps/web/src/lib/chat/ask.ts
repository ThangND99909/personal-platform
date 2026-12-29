import "server-only";

import Anthropic from "@anthropic-ai/sdk";

import { formatDate, todayInVietnam } from "@/lib/format";

import { getKnowledge } from "./knowledge";
import type { ChatMessage } from "./limits";
import { maskContactDetails } from "./mask";
import { buildSystemPrompt } from "./prompt";

const REFUSED =
  'Câu này mình chưa trả lời được. Bạn bấm "Để lại số điện thoại" ở cuối khung chat để được trả lời trực tiếp nhé.';

/** False until an API key is set; the chat window then offers the contact form instead. */
export const isChatConfigured = () => Boolean(process.env.ANTHROPIC_API_KEY);

/** If a safety filter stops a harmless question, another Claude model answers it. Not offered for Haiku. */
const fallbackFor = (model: string) =>
  model.startsWith("claude-haiku")
    ? {}
    : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const };

/** Streams the answer piece by piece. Throws when the AI service fails. */
export async function* askAssistant(
  messages: ChatMessage[],
  signal: AbortSignal,
): AsyncGenerator<string> {
  const client = new Anthropic({ maxRetries: 1, timeout: 30_000 });
  const model = process.env.ANTHROPIC_MODEL || "claude-opus-5-6";
  const { brandName, text } = await getKnowledge();

  const stream = client.beta.messages.stream(
    {
      model,
      ...fallbackFor(model),
      // Answers are short; the room is for the model's own thinking, which counts too.
      max_tokens: 4096,
      output_config: { effort: "low" },
      system: [
        {
          type: "text",
          text: buildSystemPrompt(brandName, text),
          // The same for every visitor, so requests close together read it from the cache at a fraction of the price.
          cache_control: { type: "ephemeral" },
        },
        // After the cached part, so a new day does not invalidate it.
        { type: "text", text: `Hôm nay là ngày ${formatDate(todayInVietnam())}.` },
      ],
      messages: messages.map(({ role, content }) => ({
        role,
        // Answers may quote the owner's own number, which has to stay readable.
        content: role === "user" ? maskContactDetails(content) : content,
      })),
    },
    { signal },
  );

  let hasText = false;
  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      hasText = true;
      yield event.delta.text;
    }
  }

  // Sizes only: what visitors write is never logged.
  const { stop_reason, model: answeredBy, usage } = await stream.finalMessage();
  console.info(
    `Chat: ${answeredBy}, ${stop_reason}, tokens in ${usage.input_tokens}, cache write ${usage.cache_creation_input_tokens ?? 0}, cache read ${usage.cache_read_input_tokens ?? 0}, out ${usage.output_tokens}`,
  );

  if (stop_reason === "refusal") yield hasText ? `\n\n${REFUSED}` : REFUSED;
  else if (stop_reason === "max_tokens" && hasText) yield "…";
  else if (!hasText) throw new Error(`The model returned no text (${stop_reason}).`);
}

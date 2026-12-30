import { useRef, useState } from "react";

import { MAX_HISTORY, type ChatError, type ChatMessage } from "@/lib/chat/limits";

/** "failed" covers a lost connection and an answer that broke off half way. */
export type ChatFailure = ChatError | "failed";

const readError = async (response: Response): Promise<ChatFailure> =>
  ((await response.json().catch(() => null)) as { error?: ChatError } | null)?.error ?? "failed";

/** Keeps the conversation and writes the answer into it while it arrives. */
export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isAnswering, setIsAnswering] = useState(false);
  const [failure, setFailure] = useState<ChatFailure | null>(null);
  const request = useRef<AbortController>(null);

  async function send(history: ChatMessage[]) {
    const { signal } = (request.current = new AbortController());
    setMessages(history);
    setFailure(null);
    setIsAnswering(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-MAX_HISTORY) }),
        signal,
      });
      if (!response.ok || !response.body) {
        const reason = await readError(response);
        if (!signal.aborted) setFailure(reason);
        return;
      }

      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done || signal.aborted) break;
        answer += value;
        setMessages([...history, { role: "assistant", content: answer }]);
      }
    } catch {
      if (!signal.aborted) setFailure("failed");
    } finally {
      if (!signal.aborted) setIsAnswering(false);
    }
  }

  /** Forgets the conversation, including an answer that is still being written. */
  function reset() {
    request.current?.abort();
    setMessages([]);
    setFailure(null);
    setIsAnswering(false);
  }

  return {
    messages,
    isAnswering,
    failure,
    reset,
    ask: (question: string) => send([...messages, { role: "user", content: question }]),
    /** Repeats the last question, without the half answer if there was one. */
    retry: () => send(messages.slice(0, messages.findLastIndex(({ role }) => role === "user") + 1)),
  };
}

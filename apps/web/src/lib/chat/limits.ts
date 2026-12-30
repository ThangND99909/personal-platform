/** Shared by the chat window and the API so both enforce the same sizes. */
export const MAX_QUESTION_LENGTH = 500;

/** Older messages are left out: they cost money on every turn and rarely matter. */
export const MAX_HISTORY = 12;

export type ChatMessage = { role: "user" | "assistant"; content: string };

export type ChatError = "invalid" | "unavailable" | "too-many";

/** "failed" covers a lost connection and an answer that broke off half way. */
export type ChatFailure = ChatError | "failed";

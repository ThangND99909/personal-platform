"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { MAX_QUESTION_LENGTH } from "@/lib/chat/limits";

import { AnswerText } from "./answer-text";
import { ChatLeadForm } from "./chat-lead-form";
import { useChat, type ChatFailure } from "./use-chat";

export type ChatContact = { kind: string; href: string };

type Props = { brandName: string; contacts: ChatContact[]; isOpen: boolean; onClose: () => void };

const STARTERS = [
  "Chụp ảnh có những gói nào, giá bao nhiêu?",
  "Mình chưa biết gì về AI, nên học khóa nào?",
  "Làm website cần chuẩn bị những gì?",
];

const FAILURES: Record<ChatFailure, string> = {
  invalid: "Câu hỏi này chưa gửi được. Bạn thử viết ngắn hơn nhé.",
  failed: "Kết nối bị ngắt nên chưa có đủ câu trả lời.",
  "too-many":
    "Bạn đã hỏi khá nhiều trong thời gian ngắn. Để lại số để được trả lời trực tiếp, hoặc quay lại sau ít phút.",
  unavailable: "Trợ lý AI đang tạm nghỉ. Để lại số, mình sẽ trả lời bạn trực tiếp.",
};

const BUBBLE = "max-w-[86%] rounded-2xl px-3.5 py-2.5 whitespace-pre-line wrap-anywhere";
const SMALL_BUTTON =
  "inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-line px-4 py-1.5 text-left no-underline hover:bg-ink/5";

export function ChatPanel({ brandName, contacts, isOpen, onClose }: Props) {
  const { messages, isAnswering, failure, ask, retry } = useChat();
  const [draft, setDraft] = useState("");
  const [hasAssistant, setHasAssistant] = useState(true);
  const [wantsContact, setWantsContact] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const contactForm = useRef<HTMLDivElement>(null);

  const isOffline = !hasAssistant || failure === "unavailable";
  const showForm = wantsContact || isOffline || failure === "too-many";
  const lastMessage = messages.at(-1);
  const lastQuestion = messages.findLast(({ role }) => role === "user")?.content;

  // Without an API key there is nobody to answer, so do not invite questions.
  useEffect(() => {
    fetch("/api/chat")
      .then((response) => response.json())
      .then(({ available }: { available: boolean }) => setHasAssistant(available))
      .catch(() => setHasAssistant(false));
  }, []);

  useEffect(() => {
    if (isOpen) (input.current ?? panel.current)?.focus();
  }, [isOpen]);

  // Follow the conversation while the answer is being written; show a form from its first field.
  useEffect(() => {
    if (showForm) contactForm.current?.scrollIntoView({ block: "start" });
    else log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages, isAnswering, failure, showForm]);

  function submit(question: string) {
    const text = question.trim();
    if (!text || isAnswering) return;
    setDraft("");
    setWantsContact(false);
    void ask(text);
    input.current?.focus();
  }

  return (
    <section
      ref={panel}
      role="dialog"
      aria-label="Trợ lý tư vấn"
      tabIndex={-1}
      hidden={!isOpen}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
      // On a phone the chat covers the page the link leads to.
      onClick={(event) => {
        const isLink = (event.target as Element).closest("a[href^='/']");
        if (isLink && window.matchMedia("(max-width: 639px)").matches) onClose();
      }}
      className="tone-paper fixed inset-x-2 bottom-2 z-50 flex h-[min(640px,100dvh-1rem)] flex-col overflow-hidden rounded-2xl text-[0.95rem] leading-normal shadow-2xl hidden:hidden sm:left-auto sm:right-6 sm:bottom-6 sm:w-96"
    >
      <div className="flex items-center gap-3 bg-accent py-2.5 pr-2 pl-4 text-on-accent">
        <div>
          <h2 className="font-semibold">Trợ lý tư vấn {brandName}</h2>
          <p className="text-sm">{isOffline ? "Để lại số, mình liên hệ lại" : "Trả lời bằng AI"}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng khung chat"
          className="ml-auto grid size-11 cursor-pointer place-items-center rounded-full hover:bg-black/10"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div ref={log} className="flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-4">
        <p className={`${BUBBLE} bg-ink/8`}>
          {isOffline
            ? "Chào bạn. Hiện chưa có trợ lý trả lời ngay, bạn để lại số nhé."
            : "Chào bạn. Bạn đang cần chụp ảnh, học AI hay làm phần mềm?"}
        </p>
        {messages.length === 0 && !isOffline && (
          <div className="flex flex-wrap gap-2">
            {STARTERS.map((question) => (
              <button key={question} type="button" onClick={() => submit(question)} className={SMALL_BUTTON}>
                {question}
              </button>
            ))}
          </div>
        )}

        {messages.map(({ role, content }, index) => (
          <p
            key={index}
            className={
              role === "user" ? `${BUBBLE} self-end bg-ink text-bg` : `${BUBBLE} self-start bg-ink/8`
            }
          >
            <span className="sr-only">{role === "user" ? "Bạn: " : "Trợ lý: "}</span>
            {role === "user" ? content : <AnswerText text={content} />}
          </p>
        ))}
        {isAnswering && lastMessage?.role === "user" && (
          <p className={`${BUBBLE} self-start bg-ink/8 motion-safe:animate-pulse`}>Đang trả lời…</p>
        )}

        {failure && (
          <div role="alert" className="grid justify-items-start gap-2">
            <p>{FAILURES[failure]}</p>
            {failure === "failed" && (
              <button type="button" onClick={retry} className={SMALL_BUTTON}>
                Hỏi lại
              </button>
            )}
          </div>
        )}
        {showForm && (
          <div ref={contactForm} className="scroll-mt-24">
            <ChatLeadForm question={lastQuestion} />
          </div>
        )}
      </div>

      {/* Read out once the answer is complete, not word by word. */}
      <p role="status" className="sr-only">
        {!isAnswering && lastMessage?.role === "assistant" && lastMessage.content}
      </p>

      <div className="grid gap-2.5 border-t border-line p-3">
        <div className="flex flex-wrap gap-2">
          {!showForm && (
            <button type="button" onClick={() => setWantsContact(true)} className={SMALL_BUTTON}>
              Để lại số điện thoại
            </button>
          )}
          {contacts.map(({ kind, href }) => (
            <a key={kind} href={href} className={SMALL_BUTTON}>
              {kind === "Điện thoại" ? "Gọi" : kind}
            </a>
          ))}
        </div>
        {!isOffline && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submit(draft);
            }}
            className="flex gap-2"
          >
            <input
              ref={input}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={MAX_QUESTION_LENGTH}
              aria-label="Câu hỏi của bạn"
              placeholder="Nhập câu hỏi"
              autoComplete="off"
              enterKeyHint="send"
              // 16px or larger keeps iPhones from zooming in.
              className="min-h-12 min-w-0 flex-1 rounded-full border-[1.5px] border-line px-4 text-base placeholder:text-ink-soft placeholder:opacity-100"
            />
            <button
              type="submit"
              disabled={isAnswering || !draft.trim()}
              className="min-h-12 cursor-pointer rounded-full bg-ink px-5 font-semibold text-bg disabled:cursor-default disabled:opacity-60"
            >
              Gửi
            </button>
          </form>
        )}
        <p className="text-xs text-ink-soft">
          {!isOffline && `AI có thể trả lời sai. Giá và lịch do ${brandName} xác nhận. `}
          <Link href="/chinh-sach-bao-mat" className="underline">
            Chính sách bảo mật
          </Link>
        </p>
      </div>
    </section>
  );
}

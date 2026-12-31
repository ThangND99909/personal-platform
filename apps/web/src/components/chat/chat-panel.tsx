"use client";

import { useEffect, useRef, useState } from "react";

import { SiteLink } from "@/components/ui/site-link";
import { useUi } from "@/i18n/client";
import { withoutLang } from "@/i18n/config";
import { placeCaret } from "@/lib/caret";
import { MAX_QUESTION_LENGTH } from "@/lib/chat/limits";
import type { ContactLink } from "@/lib/contact-links";

import { AnswerText } from "./answer-text";
import { ChatHeader } from "./chat-header";
import { ChatLeadForm } from "./chat-lead-form";
import { useChat } from "./use-chat";

type Props = { brandName: string; contacts: ContactLink[]; isOpen: boolean; onClose: () => void };

/** Opens small and grows with the first question, so there is no empty space to stare at. */
const SIZES = {
  // The narrowest phones need more lines for the same words.
  start: "h-[min(380px,100dvh-1rem)] max-[359px]:h-[min(460px,100dvh-1rem)] sm:h-[min(380px,100dvh-3rem)] sm:w-96",
  normal: "h-[min(640px,100dvh-1rem)] sm:h-[min(640px,100dvh-3rem)] sm:w-96",
  large: "h-[calc(100dvh-1rem)] sm:h-[min(860px,100dvh-3rem)] sm:w-[min(720px,100vw-3rem)]",
};

const LEADS_TO_FORM = /^\/lien-he|#(dang-ky|bao-gia)$/;

const BUBBLE = "max-w-[min(86%,34rem)] rounded-2xl px-3.5 py-2.5 whitespace-pre-line wrap-anywhere";
const CHIP =
  "inline-flex min-h-9 cursor-pointer items-center rounded-full border border-accent bg-accent/15 px-2.5 text-sm font-medium hover:bg-accent/35";
const CONTACT_LINK =
  "inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-sm font-medium no-underline hover:underline";

export function ChatPanel({ brandName, contacts, isOpen, onClose }: Props) {
  const { chat: t, privacyPolicy } = useUi();
  const { messages, isAnswering, failure, ask, retry, reset } = useChat();
  const [draft, setDraft] = useState("");
  const [hasAssistant, setHasAssistant] = useState(true);
  const [wantsContact, setWantsContact] = useState(false);
  const [isLarge, setIsLarge] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const contactForm = useRef<HTMLDivElement>(null);

  const isOffline = !hasAssistant || failure === "unavailable";
  const showForm = wantsContact || isOffline || failure === "too-many";
  const isStarting = messages.length === 0 && !showForm;
  const size = isLarge ? SIZES.large : isStarting ? SIZES.start : SIZES.normal;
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

  function startOver() {
    reset();
    setDraft("");
    setWantsContact(false);
    input.current?.focus();
  }

  return (
    <section
      ref={panel}
      role="dialog"
      aria-label={t.title(brandName)}
      tabIndex={-1}
      hidden={!isOpen}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
      // The chat would cover the form a link leads to, and on a phone any page.
      onClick={(event) => {
        const href = (event.target as Element).closest("a[href^='/']")?.getAttribute("href");
        if (!href) return;
        if (LEADS_TO_FORM.test(withoutLang(href)) || window.matchMedia("(max-width: 639px)").matches) onClose();
      }}
      className={`tone-paper fixed inset-x-2 bottom-2 z-50 flex flex-col overflow-hidden rounded-2xl text-[0.95rem] leading-normal shadow-2xl transition-[width,height] duration-300 hidden:hidden motion-reduce:transition-none sm:left-auto sm:right-6 sm:bottom-6 ${size}`}
    >
      <ChatHeader
        brandName={brandName}
        isOffline={isOffline}
        isLarge={isLarge}
        onStartOver={isStarting || isOffline ? undefined : startOver}
        onResize={() => setIsLarge(!isLarge)}
        onClose={onClose}
      />

      <div ref={log} className="flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-4">
        <p className={`${BUBBLE} bg-ink/8`}>
          {isOffline ? t.offlineGreeting : t.greeting}
        </p>
        {messages.map(({ role, content }, index) => (
          <p
            key={index}
            className={
              role === "user" ? `${BUBBLE} self-end bg-ink text-bg` : `${BUBBLE} self-start bg-ink/8`
            }
          >
            <span className="sr-only">{role === "user" ? t.you : t.assistant} </span>
            {role === "user" ? content : <AnswerText text={content} />}
          </p>
        ))}
        {isAnswering && lastMessage?.role === "user" && (
          <p className={`${BUBBLE} self-start bg-ink/8 motion-safe:animate-pulse`}>{t.answering}</p>
        )}

        {failure && (
          <div role="alert" className="grid justify-items-start gap-2">
            <p>{t.failures[failure]}</p>
            {failure === "failed" && (
              <button type="button" onClick={retry} className={CHIP}>
                {t.askAgain}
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

      <div className="grid gap-2 border-t border-ink/10 p-3">
        {isStarting && (
          <div role="group" aria-label={t.startersLabel} className="flex flex-wrap gap-1.5">
            {t.starters.map(({ label, question }) => (
              <button key={label} type="button" onClick={() => submit(question)} className={CHIP}>
                {label}
              </button>
            ))}
          </div>
        )}
        {!isOffline && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submit(draft);
            }}
            className="relative"
          >
            <input
              ref={input}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onClick={placeCaret}
              maxLength={MAX_QUESTION_LENGTH}
              aria-label={t.question}
              placeholder={t.placeholder}
              autoComplete="off"
              enterKeyHint="send"
              // 16px or larger keeps iPhones from zooming in.
              className="min-h-12 w-full rounded-full border-[1.5px] border-line pr-13 pl-4 text-base placeholder:text-ink-soft placeholder:opacity-100"
            />
            <button
              type="submit"
              aria-label={t.send}
              disabled={isAnswering || !draft.trim()}
              className="absolute top-1.5 right-1.5 grid size-9 cursor-pointer place-items-center rounded-full bg-ink text-bg disabled:cursor-default disabled:opacity-40"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 15V3M4 8l5-5 5 5" />
              </svg>
            </button>
          </form>
        )}
        {(!showForm || contacts.length > 0) && (
          <div className="flex flex-wrap gap-x-5 px-1">
            {!showForm && (
              <button type="button" onClick={() => setWantsContact(true)} className={CONTACT_LINK}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5.5 2H3a1 1 0 0 0-1 1c0 6 5 11 11 11a1 1 0 0 0 1-1v-2.5l-3-1.5-1.5 1.5c-1.5-.7-3-2.2-3.8-3.8L7 5z" />
                </svg>
                {t.leaveNumber}
              </button>
            )}
            {contacts.map(({ kind, name, href }) => (
              <a key={kind} href={href} className={CONTACT_LINK}>
                {name ?? t.call}
              </a>
            ))}
          </div>
        )}
        <p className="px-1 text-xs text-ink-soft">
          {!isOffline && `${t.disclaimer(brandName)} `}
          <SiteLink href="/chinh-sach-bao-mat" className="underline">
            {privacyPolicy}
          </SiteLink>
        </p>
      </div>
    </section>
  );
}

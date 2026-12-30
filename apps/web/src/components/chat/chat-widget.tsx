"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { useUi } from "@/i18n/client";
import type { ContactLink } from "@/lib/contact-links";

import { openChat, OPEN_CHAT_EVENT } from "./open-chat";

/** Downloaded on the first click, so pages stay light for visitors who never chat. */
const ChatPanel = dynamic(() => import("./chat-panel").then((module) => module.ChatPanel), {
  ssr: false,
});

type Props = { brandName: string; contacts: ContactLink[] };

export function ChatWidget({ brandName, contacts }: Props) {
  const { chat: t } = useUi();
  const [isOpen, setIsOpen] = useState(false);
  /** Stays true after closing, so the conversation is still there next time. */
  const [wasOpened, setWasOpened] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    const open = () => {
      opener.current = document.activeElement;
      setWasOpened(true);
      setIsOpen(true);
    };
    window.addEventListener(OPEN_CHAT_EVENT, open);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, open);
  }, []);

  // After closing, go back to the button that opened the chat.
  useEffect(() => {
    if (isOpen || !wasOpened) return;
    const target = opener.current;
    const canFocus =
      target instanceof HTMLElement && target.isConnected && target !== document.body;
    // A link in the chat may just have scrolled the page to a form.
    (canFocus ? target : launcher.current)?.focus({ preventScroll: true });
  }, [isOpen, wasOpened]);

  return (
    <>
      <button
        ref={launcher}
        type="button"
        hidden={isOpen}
        aria-haspopup="dialog"
        onClick={openChat}
        className="fixed right-4 bottom-4 z-40 flex min-h-14 min-w-14 cursor-pointer items-center justify-center gap-2.5 rounded-[1.875rem] rounded-br-md bg-accent font-semibold text-on-accent shadow-xl hover:brightness-105 hidden:hidden sm:right-6 sm:bottom-6 sm:min-h-15 sm:pr-5 sm:pl-4.5"
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H11l-5 4v-4H4z" />
        </svg>
        <span className="sr-only sm:not-sr-only">{t.launcher}</span>
      </button>
      {wasOpened && (
        <ChatPanel brandName={brandName} contacts={contacts} isOpen={isOpen} onClose={() => setIsOpen(false)} />
      )}
    </>
  );
}

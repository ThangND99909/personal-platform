"use client";

import { Button } from "@/components/ui/button";

import { openChat } from "./open-chat";

export function OpenChatButton({ children }: { children: React.ReactNode }) {
  return (
    <Button type="button" variant="outline" onClick={openChat}>
      {children}
    </Button>
  );
}

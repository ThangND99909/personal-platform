"use client";

import { usePathname } from "next/navigation";
import { startTransition, useActionState } from "react";

import { submitLead } from "@/app/actions";
import { ConsentField } from "@/components/forms/consent-field";
import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { SERVICES } from "@/lib/services";

/** Goes straight to the site owner. Nothing typed here is sent to the AI provider. */
export function ChatLeadForm({ question }: { question?: string }) {
  const [state, action, isPending] = useActionState(submitLead, { status: "idle" });
  const pathname = usePathname();

  if (state.status === "sent") {
    return (
      <p role="status" className="rounded-lg border-[1.5px] border-line p-4 font-medium">
        Đã nhận. Mình sẽ liên hệ lại qua số điện thoại bạn để lại.
      </p>
    );
  }

  return (
    <form
      aria-label="Để lại số điện thoại"
      // Submitting this way keeps what the visitor typed when the server finds a mistake.
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => action(form));
      }}
      className="relative grid gap-3 rounded-lg border-[1.5px] border-line p-4"
    >
      <Field label="Bạn cần" error={state.errors?.service}>
        {(props) => (
          <select {...props} name="service" defaultValue="" required>
            <option value="" disabled>
              Chọn dịch vụ
            </option>
            {SERVICES.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label="Tên của bạn" error={state.errors?.name}>
        {(props) => <input {...props} name="name" autoComplete="name" maxLength={80} required />}
      </Field>
      <Field label="Số điện thoại hoặc Zalo" error={state.errors?.phone}>
        {(props) => (
          <input {...props} name="phone" type="tel" autoComplete="tel" maxLength={30} required />
        )}
      </Field>
      <Field label="Lời nhắn (không bắt buộc)">
        {(props) => (
          <textarea {...props} name="message" rows={2} maxLength={1000} defaultValue={question} />
        )}
      </Field>
      <ConsentField error={state.errors?.consent} />
      <input type="hidden" name="page" value={pathname} />
      <input type="hidden" name="channel" value="chat" />
      <Button type="submit" disabled={isPending}>
        {isPending ? "Đang gửi…" : "Gửi"}
      </Button>
      <p role="alert" className="font-medium empty:hidden">
        {state.message}
      </p>
    </form>
  );
}

"use client";

import { startTransition, useActionState } from "react";

import { submitLead } from "@/app/actions";
import { ConsentField } from "@/components/forms/consent-field";
import { Field } from "@/components/forms/field";
import { PhoneField } from "@/components/forms/phone-field";
import { Select } from "@/components/forms/pickers";
import { Button } from "@/components/ui/button";
import { useLang, useSitePath, useUi } from "@/i18n/client";
import { localPath } from "@/i18n/config";
import { SERVICES } from "@/lib/services";

/** Goes straight to the site owner. Nothing typed here is sent to the AI provider. */
export function ChatLeadForm({ question }: { question?: string }) {
  const [state, action, isPending] = useActionState(submitLead, { status: "idle" });
  const { chat, form: t, services } = useUi();
  const lang = useLang();
  const path = useSitePath();

  if (state.status === "sent") {
    return (
      <p role="status" className="rounded-lg border-[1.5px] border-line p-4 font-medium">
        {t.sent}
      </p>
    );
  }

  return (
    <form
      aria-label={chat.leaveNumber}
      // Submitting this way keeps what the visitor typed when the server finds a mistake.
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => action(form));
      }}
      className="relative grid gap-3 rounded-lg border-[1.5px] border-line p-4"
    >
      <Field label={chat.service} error={state.errors?.service}>
        {(props) => (
          <Select {...props} name="service" defaultValue="" required>
            <option value="" disabled>
              {chat.chooseService}
            </option>
            {SERVICES.map(({ id }) => (
              <option key={id} value={id}>
                {services[id]}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label={t.name} error={state.errors?.name}>
        {(props) => <input {...props} name="name" autoComplete="name" maxLength={80} required />}
      </Field>
      <PhoneField error={state.errors?.phone} />
      <Field label={t.message}>
        {(props) => (
          <textarea {...props} name="message" rows={2} maxLength={1000} defaultValue={question} />
        )}
      </Field>
      <ConsentField error={state.errors?.consent} />
      <input type="hidden" name="page" value={localPath(lang, path)} />
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="channel" value="chat" />
      <Button type="submit" disabled={isPending}>
        {isPending ? t.sending : chat.send}
      </Button>
      <p role="alert" className="font-medium empty:hidden">
        {state.message}
      </p>
    </form>
  );
}

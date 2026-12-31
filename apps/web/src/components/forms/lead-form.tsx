"use client";

import { startTransition, useActionState, useState } from "react";

import { submitLead } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { useLang, useSitePath, useUi } from "@/i18n/client";
import { localPath } from "@/i18n/config";
import { DETAIL_FIELDS, type DetailName } from "@/lib/lead";
import { SERVICES, type ServiceId } from "@/lib/services";

import { ConsentField } from "./consent-field";
import { Field } from "./field";
import { PhoneField } from "./phone-field";
import { DateInput, Select } from "./pickers";

type Props = {
  service?: ServiceId;
  /** What the visitor was looking at, such as a package or an album. */
  about?: string;
  courses: string[];
  services: string[];
};

export function LeadForm({ service: initial = "chup-anh", about, courses, services }: Props) {
  const [state, action, isPending] = useActionState(submitLead, { status: "idle" });
  const [service, setService] = useState<ServiceId>(initial);
  const { form: t, services: serviceNames, courseFormats } = useUi();
  const lang = useLang();
  const path = useSitePath();

  if (state.status === "sent") {
    return (
      <p role="status" className="self-start rounded-lg border-[1.5px] border-accent px-5 py-4">
        {t.sent}
      </p>
    );
  }

  const toOptions = (names: string[]) => names.map((name) => ({ value: name, label: name }));
  const options: Partial<Record<DetailName, { value: string; label: string }[]>> = {
    course: toOptions(courses),
    // The value reaches the owner and stays in Vietnamese.
    format: Object.entries(courseFormats).map(([value, label]) => ({ value, label })),
    kind: toOptions(services),
  };

  return (
    <form
      action={action}
      // Submitting this way keeps what the visitor typed when the server finds a mistake.
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => action(form));
      }}
      className="@container grid gap-5"
    >
      <fieldset>
        <legend className="font-medium">{t.service}</legend>
        <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
          {SERVICES.map(({ id }) => (
            <label
              key={id}
              className="grid min-h-12 cursor-pointer place-items-center rounded-lg border-[1.5px] border-line px-2 text-center has-checked:border-accent has-checked:bg-accent has-checked:font-semibold has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-head"
            >
              <input
                type="radio"
                name="service"
                value={id}
                checked={service === id}
                onChange={() => setService(id)}
                className="sr-only"
              />
              {serviceNames[id]}
            </label>
          ))}
        </div>
      </fieldset>

      {/* Two columns once the form itself, not the screen, has room for a whole phone number. */}
      <div className="grid gap-5 @md:grid-cols-2">
        <Field label={t.name} error={state.errors?.name}>
          {(props) => <input {...props} name="name" autoComplete="name" maxLength={80} required />}
        </Field>
        <PhoneField error={state.errors?.phone} />
        {DETAIL_FIELDS[service].map(({ name, type }) => {
          const choices = options[name] ?? [];
          return (
            <Field key={name} label={t.details[name].label}>
              {(props) => {
                if (type === "date") return <DateInput {...props} name={name} />;
                if (type === "select" && choices.length > 0) {
                  return (
                    <Select {...props} name={name} defaultValue="">
                      <option value="">{t.notChosen}</option>
                      {choices.map(({ value, label }) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </Select>
                  );
                }
                return (
                  <input
                    {...props}
                    name={name}
                    type="text"
                    placeholder={t.details[name].placeholder}
                    maxLength={100}
                  />
                );
              }}
            </Field>
          );
        })}
      </div>

      <Field label={t.message}>
        {(props) => (
          <textarea
            {...props}
            name="message"
            rows={4}
            maxLength={1000}
            defaultValue={about && t.interestedIn(about)}
          />
        )}
      </Field>

      <ConsentField error={state.errors?.consent} />
      <input type="hidden" name="page" value={localPath(lang, path)} />
      <input type="hidden" name="lang" value={lang} />

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={isPending}>
          {isPending ? t.sending : t.send}
        </Button>
        <p role="alert" className="font-medium">
          {state.message}
        </p>
      </div>
    </form>
  );
}

"use client";

import { usePathname } from "next/navigation";
import { startTransition, useActionState, useState } from "react";

import { submitLead } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { DETAIL_FIELDS } from "@/lib/lead";
import { SERVICES, type ServiceId } from "@/lib/services";

import { ConsentField } from "./consent-field";
import { Field } from "./field";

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
  const pathname = usePathname();

  if (state.status === "sent") {
    return (
      <p role="status" className="self-start rounded-lg border-[1.5px] border-accent px-5 py-4">
        Đã nhận yêu cầu. Mình sẽ liên hệ lại qua số điện thoại bạn để lại.
      </p>
    );
  }

  const options: Record<string, string[]> = {
    course: courses,
    format: ["Trực tuyến", "Trực tiếp"],
    kind: services,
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
      className="grid gap-5"
    >
      <fieldset>
        <legend className="font-medium">Bạn quan tâm dịch vụ nào?</legend>
        <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
          {SERVICES.map(({ id, label }) => (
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
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Tên của bạn" error={state.errors?.name}>
          {(props) => <input {...props} name="name" autoComplete="name" maxLength={80} required />}
        </Field>
        <Field label="Số điện thoại hoặc Zalo" error={state.errors?.phone}>
          {(props) => (
            <input {...props} name="phone" type="tel" autoComplete="tel" maxLength={30} required />
          )}
        </Field>
        {DETAIL_FIELDS[service].map(({ name, label, type, placeholder }) => {
          const choices = options[name] ?? [];
          return (
            <Field key={name} label={label}>
              {(props) =>
                type === "select" && choices.length > 0 ? (
                  <select {...props} name={name} defaultValue="">
                    <option value="">Chưa chọn</option>
                    {choices.map((choice) => (
                      <option key={choice}>{choice}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    {...props}
                    name={name}
                    type={type === "date" ? "date" : "text"}
                    placeholder={placeholder}
                    maxLength={100}
                  />
                )
              }
            </Field>
          );
        })}
      </div>

      <Field label="Lời nhắn (không bắt buộc)">
        {(props) => (
          <textarea
            {...props}
            name="message"
            rows={4}
            maxLength={1000}
            defaultValue={about && `Mình quan tâm: ${about}.`}
          />
        )}
      </Field>

      <ConsentField error={state.errors?.consent} />
      <input type="hidden" name="page" value={pathname} />

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Đang gửi…" : "Gửi yêu cầu"}
        </Button>
        <p role="alert" className="font-medium">
          {state.message}
        </p>
      </div>
    </form>
  );
}

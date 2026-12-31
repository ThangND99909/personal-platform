import { useRef, useState } from "react";

import { useUi } from "@/i18n/client";
import { groupPhone, readPhone, type CountryId } from "@/lib/phone";

import { CountrySelect } from "./country-select";
import { Field } from "./field";

/**
 * Checks the number while the visitor is still on the form. The browser does not send the form
 * while the number is wrong, and submitLead() checks it once more.
 */
export function PhoneField({ error }: { error?: string }) {
  const { form: t } = useUi();
  const [country, setCountry] = useState<CountryId>("VN");
  const [isWrong, setIsWrong] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  /** Returns true when there is something to complain about; an empty field is handled by "required". */
  const check = (field: HTMLInputElement, from: CountryId) => {
    const wrong = field.value.trim() !== "" && !readPhone(field.value, from);
    field.setCustomValidity(wrong ? t.errors.phone(from) : "");
    return wrong;
  };

  const choose = (chosen: CountryId) => {
    setCountry(chosen);
    if (input.current) setIsWrong(check(input.current, chosen));
  };

  const tidy = (field: HTMLInputElement) => {
    // A number typed or filled in with another country code brings its own flag.
    const from = readPhone(field.value, country)?.country ?? country;
    if (from === "VN") field.value = groupPhone(field.value);
    setCountry(from);
    setIsWrong(check(field, from));
  };

  return (
    <Field label={t.phone} error={isWrong ? t.errors.phone(country) : error}>
      {({ className, ...props }) => (
        <div className="relative">
          <CountrySelect value={country} onChange={choose} />
          <input
            {...props}
            ref={input}
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={30}
            required
            // Do not complain while someone is still typing, but take the message away at once.
            onChange={({ target }) => !check(target, country) && setIsWrong(false)}
            onBlur={({ target }) => tidy(target)}
            onInvalid={({ currentTarget }) => setIsWrong(check(currentTarget, country))}
            className={`${className} pl-18`}
          />
        </div>
      )}
    </Field>
  );
}

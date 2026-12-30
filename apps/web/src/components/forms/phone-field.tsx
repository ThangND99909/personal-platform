import { useState } from "react";

import { useUi } from "@/i18n/client";
import { parsePhone } from "@/lib/phone";

import { Field } from "./field";

/**
 * Checks the number while the visitor is still on the form. The browser does not send the form
 * while the number is wrong, and submitLead() checks it once more.
 */
export function PhoneField({ error }: { error?: string }) {
  const { form: t } = useUi();
  const [isWrong, setIsWrong] = useState(false);

  /** Returns true when there is something to complain about; an empty field is handled by "required". */
  const check = (input: HTMLInputElement) => {
    const wrong = input.value.trim() !== "" && !parsePhone(input.value);
    input.setCustomValidity(wrong ? t.errors.phone : "");
    return wrong;
  };

  return (
    <Field label={t.phone} error={isWrong ? t.errors.phone : error}>
      {(props) => (
        <input
          {...props}
          name="phone"
          type="tel"
          autoComplete="tel"
          maxLength={30}
          required
          // Do not complain while someone is still typing, but take the message away at once.
          onChange={({ target }) => !check(target) && setIsWrong(false)}
          onBlur={({ target }) => setIsWrong(check(target))}
          onInvalid={({ currentTarget }) => setIsWrong(check(currentTarget))}
        />
      )}
    </Field>
  );
}

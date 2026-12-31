import { useSyncExternalStore } from "react";

import { useUi } from "@/i18n/client";
import { COUNTRIES, OTHER, toCountry, type CountryId } from "@/lib/phone";

type Props = { value: CountryId; onChange: (country: CountryId) => void };

const flag = (id: CountryId) =>
  ({ "--flag": `url(/flags/${id.toLowerCase()}.svg)` }) as React.CSSProperties;

/** The two letters of a country, written with the characters that phones show as its flag. */
const toEmoji = (id: CountryId) =>
  id === OTHER ? "🌐" : id.replace(/./g, (letter) => String.fromCodePoint(0x1f1a5 + letter.charCodeAt(0)));

const subscribe = () => () => undefined;
const canDrawFlags = () => CSS.supports("appearance", "base-select");

/**
 * The flag in front of the phone number, which opens the list of countries. It is a normal <select>
 * under a drawing of the chosen flag, so the keyboard, screen readers and phones handle it as usual.
 */
export function CountrySelect({ value, onChange }: Props) {
  const { form: t } = useUi();
  // Chrome draws our flags in the list (see flag-list in globals.css) but has no flag emoji on
  // Windows. Browsers that cannot style a list do have them.
  const hasDrawnFlags = useSyncExternalStore(subscribe, canDrawFlags, () => true);
  const label = (id: CountryId, text: string) => (hasDrawnFlags ? text : `${toEmoji(id)} ${text}`);

  return (
    <>
      <select
        name="country"
        aria-label={t.country}
        value={value}
        onChange={(event) => onChange(toCountry(event.target.value))}
        className="flag-list peer absolute inset-y-0 left-0 w-15 cursor-pointer opacity-0"
      >
        {COUNTRIES.map(({ id, code }) => (
          <option key={id} value={id} style={flag(id)}>
            {label(id, `${t.countries[id]} (+${code})`)}
          </option>
        ))}
        <option value={OTHER} style={flag(OTHER)}>
          {label(OTHER, t.countries[OTHER])}
        </option>
      </select>
      <span
        aria-hidden="true"
        style={flag(value)}
        className="pointer-events-none absolute inset-y-0 left-0 flex w-15 items-center justify-center gap-1.5 rounded-l-lg border-r-[1.5px] border-line outline-offset-3 outline-head peer-focus-visible:outline-3"
      >
        <span className="flag" />
        <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1 1l4 4 4-4" />
        </svg>
      </span>
    </>
  );
}

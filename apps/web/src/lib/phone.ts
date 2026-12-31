/**
 * Countries in the phone field, the most likely ones first. `national` is what follows the country
 * code, without the 0 that many countries put in front of it at home.
 */
export const COUNTRIES = [
  { id: "VN", code: "84", national: /^(?:[35789]\d{8}|2\d{9})$/ },
  { id: "US", code: "1", national: /^[2-9]\d{9}$/ },
  { id: "CA", code: "1", national: /^[2-9]\d{9}$/ },
  { id: "AU", code: "61", national: /^\d{9}$/ },
  { id: "JP", code: "81", national: /^\d{9,10}$/ },
  { id: "KR", code: "82", national: /^\d{8,10}$/ },
  { id: "TW", code: "886", national: /^\d{8,9}$/ },
  { id: "SG", code: "65", national: /^\d{8}$/ },
  { id: "TH", code: "66", national: /^\d{8,9}$/ },
  { id: "MY", code: "60", national: /^\d{8,10}$/ },
  { id: "KH", code: "855", national: /^\d{8,9}$/ },
  { id: "LA", code: "856", national: /^\d{8,10}$/ },
  { id: "CN", code: "86", national: /^\d{9,11}$/ },
  { id: "HK", code: "852", national: /^\d{8}$/ },
  { id: "ID", code: "62", national: /^\d{7,12}$/ },
  { id: "PH", code: "63", national: /^\d{8,10}$/ },
  { id: "IN", code: "91", national: /^\d{10}$/ },
  { id: "GB", code: "44", national: /^\d{9,10}$/ },
  { id: "FR", code: "33", national: /^\d{9}$/ },
  { id: "DE", code: "49", national: /^\d{6,11}$/ },
  { id: "CZ", code: "420", national: /^\d{9}$/ },
  { id: "PL", code: "48", national: /^\d{9}$/ },
  { id: "NL", code: "31", national: /^\d{9}$/ },
] as const;

/** Every other country: the number then has to start with a plus sign and the country code. */
export const OTHER = "other";
export type CountryId = (typeof COUNTRIES)[number]["id"] | typeof OTHER;

/** For values that visitors can change, such as a form field. */
export const toCountry = (value: unknown): CountryId =>
  value === OTHER ? OTHER : (COUNTRIES.find(({ id }) => id === value)?.id ?? "VN");

/**
 * Returns the number without spaces and punctuation, and its country, or null when nobody could be
 * reached on it. A country code in front of the number counts for more than the chosen country.
 * Vietnamese numbers always start with 0, however they were typed: "+84 901 234 567" becomes
 * "0901234567". All others start with their country code.
 */
export function readPhone(
  text: string,
  chosen: CountryId = "VN",
): { country: CountryId; number: string } | null {
  const typed = text.replace(/[\s.()-]/g, "").replace(/^00/, "+");
  if (!/^\+?\d+$/.test(typed)) return null;

  const hasCode = typed.startsWith("+");
  const sameCode = COUNTRIES.filter(({ code }) => typed.startsWith(`+${code}`));
  // The United States and Canada share +1, so the chosen one of them stays.
  const country =
    (hasCode ? sameCode : COUNTRIES).find(({ id }) => id === chosen) ?? sameCode[0];
  if (!country) return /^\+[1-9]\d{7,14}$/.test(typed) ? { country: OTHER, number: typed } : null;

  const { id, code } = country;
  const digits = typed.replace("+", "");
  // Some people type the country code but not the plus sign.
  const candidates = digits.startsWith(code) ? [digits.slice(code.length)] : [];
  if (!hasCode) candidates.push(digits);
  const national = candidates
    .map((candidate) => candidate.replace(/^0/, ""))
    .find((candidate) => country.national.test(candidate));
  return national ? { country: id, number: (id === "VN" ? "0" : `+${code}`) + national } : null;
}

/**
 * "0901234567" becomes "0901 234 567", also when it has a digit too many or too few. A wrong digit
 * is easier to spot, and to reach: a tap on an iPhone only puts the cursor between words. For
 * Vietnamese mobile numbers only; landlines (02...) are grouped in another way and stay as typed.
 */
export function groupPhone(text: string) {
  const number = readPhone(text)?.number ?? text.replace(/\s/g, "");
  return /^0[13-9]\d{6,9}$/.test(number) ? number.replace(/^(\d{4})(\d{3})/, "$1 $2 ") : text;
}

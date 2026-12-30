/** Mobile numbers have ten digits, landlines with their area code eleven. */
const VIETNAMESE = /^0(?:[35789]\d{8}|2\d{9})$/;
/** Any other country: a plus sign, the country code and the number, 15 digits at most. */
const FOREIGN = /^\+(?!84)[1-9]\d{7,14}$/;

/**
 * Returns the number without spaces and punctuation, or null when nobody could be reached on it.
 * Vietnamese numbers always start with 0, however they were typed: "+84 901 234 567" becomes
 * "0901234567".
 */
export function parsePhone(text: string) {
  const number = text
    .replace(/[\s.()-]/g, "")
    .replace(/^00/, "+")
    .replace(/^\+?840?(?=\d{9,10}$)/, "0");
  return VIETNAMESE.test(number) || FOREIGN.test(number) ? number : null;
}

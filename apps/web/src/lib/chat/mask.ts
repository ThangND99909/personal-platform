const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g;

/**
 * Vietnamese mobile (10 digits) and landline (11 digits) numbers, with or without separators.
 * The second lookahead leaves dates such as "03-05-2027" alone.
 */
const PHONE =
  /(?<!\d)(?!\d{1,2}[-.\s]\d{1,2}[-.\s]\d{4}(?!\d))(?:\+?84|0)[\s.-]?(?:[35789](?:[\s.-]?\d){8}|2(?:[\s.-]?\d){9})(?!\d)/g;

/** Removes phone numbers and email addresses before a message leaves for the AI provider. */
export const maskContactDetails = (text: string) =>
  text.replace(EMAIL, "[email đã ẩn]").replace(PHONE, "[số điện thoại đã ẩn]");

const number = new Intl.NumberFormat("vi-VN");

export const formatPrice = (amount: number) => `${number.format(amount)}đ`;

/** "2026-12-28" becomes "28/12/2026". */
export const formatDate = (isoDate: string) =>
  isoDate.split("-").reverse().join("/");

/** "2026-12-28" becomes "12/2026". */
export const formatMonth = (isoDate: string) =>
  isoDate.split("-").slice(0, 2).reverse().join("/");

export const todayInVietnam = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(
    new Date(),
  );

/** Splits a text area where every line is one item. */
export const toLines = (text: string | null | undefined) =>
  (text ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

/** Keeps digits and a leading plus sign: "0900 000 000" becomes "0900000000". */
export const toPhoneNumber = (text: string) => text.replace(/[^\d+]/g, "");

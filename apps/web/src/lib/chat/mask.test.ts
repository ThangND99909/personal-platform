import { describe, expect, it } from "vitest";

import { maskContactDetails } from "./mask";

describe("maskContactDetails", () => {
  it.each([
    "0901234567",
    "0901 234 567",
    "090.123.4567",
    "090-123-4567",
    "+84901234567",
    "+84 901 234 567",
    "84901234567",
    "02838123456",
    "028 3812 3456",
  ])("hides the phone number %s", (phone) => {
    expect(maskContactDetails(`Gọi mình số ${phone} nhé`)).toBe(
      "Gọi mình số [số điện thoại đã ẩn] nhé",
    );
  });

  it("hides email addresses", () => {
    expect(maskContactDetails("Gửi về lan.nguyen+cuoi@example.com.vn giúp mình")).toBe(
      "Gửi về [email đã ẩn] giúp mình",
    );
  });

  it("hides every number in a message", () => {
    expect(maskContactDetails("0901234567 hoặc 0912345678")).toBe(
      "[số điện thoại đã ẩn] hoặc [số điện thoại đã ẩn]",
    );
  });

  it.each([
    "Gói 3.500.000đ có gì?",
    "Ngân sách 15000000 đồng",
    "Chụp ngày 03-05-2027 được không?",
    "Chụp ngày 20/11/2027",
    "Lớp mình có 45 bạn, năm 2027",
  ])("leaves prices, dates and counts alone: %s", (text) => {
    expect(maskContactDetails(text)).toBe(text);
  });
});

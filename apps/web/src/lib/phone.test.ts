import { describe, expect, it } from "vitest";

import { parsePhone } from "./phone";

describe("parsePhone", () => {
  it.each([
    ["0901234567", "0901234567"],
    ["0901 234 567", "0901234567"],
    ["(090) 123-45.67", "0901234567"],
    ["+84 901 234 567", "0901234567"],
    ["84901234567", "0901234567"],
    ["0084 901 234 567", "0901234567"],
    ["+84 0901 234 567", "0901234567"],
    ["028 3822 1234", "02838221234"],
    ["+84 28 3822 1234", "02838221234"],
    ["+44 7911 123456", "+447911123456"],
    ["001 415 555 2671", "+14155552671"],
  ])("accepts %s", (typed, expected) => {
    expect(parsePhone(typed)).toBe(expected);
  });

  it.each([
    ["nothing", ""],
    ["too short", "090123456"],
    ["too long", "09012345678"],
    ["not a Vietnamese prefix", "0123456789"],
    ["no leading zero", "901234567"],
    ["letters", "0901abc567"],
    ["two numbers", "0901234567 / 0907654321"],
    ["an email address", "lan@example.com"],
    ["a Vietnamese number that is too short", "+84 901 234"],
    ["only a plus sign", "+"],
  ])("rejects %s", (_reason, typed) => {
    expect(parsePhone(typed)).toBeNull();
  });
});

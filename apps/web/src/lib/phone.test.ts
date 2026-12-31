import { describe, expect, it } from "vitest";

import { groupPhone, readPhone, toCountry, type CountryId } from "./phone";

describe("readPhone", () => {
  it.each([
    ["0901234567", "0901234567"],
    ["0901 234 567", "0901234567"],
    ["(090) 123-45.67", "0901234567"],
    ["901 234 567", "0901234567"],
    ["+84 901 234 567", "0901234567"],
    ["84901234567", "0901234567"],
    ["0084 901 234 567", "0901234567"],
    ["+84 0901 234 567", "0901234567"],
    ["0841 234 567", "0841234567"],
    ["841 234 567", "0841234567"],
    ["028 3822 1234", "02838221234"],
    ["+84 28 3822 1234", "02838221234"],
  ])("accepts %s in Vietnam", (typed, number) => {
    expect(readPhone(typed)).toEqual({ country: "VN", number });
  });

  it.each<[string, string, CountryId]>([
    ["nothing", "", "VN"],
    ["too short", "090123456", "VN"],
    ["too long", "09012345678", "VN"],
    ["not a Vietnamese prefix", "0123456789", "VN"],
    ["letters", "0901abc567", "VN"],
    ["two numbers", "0901234567 / 0907654321", "VN"],
    ["an email address", "lan@example.com", "VN"],
    ["a Vietnamese number that is too short", "+84 901 234", "VN"],
    ["a short one that looks right with the country code in it", "+84 9012345", "VN"],
    ["only a plus sign", "+", "VN"],
    ["a British number without its country", "07911 123456", "VN"],
    ["a Vietnamese number under another flag", "0901 234 567", "US"],
    ["a number without a country code", "0901 234 567", "other"],
  ])("rejects %s", (_reason, typed, country) => {
    expect(readPhone(typed, country)).toBeNull();
  });

  it.each<[string, CountryId, string]>([
    ["07911 123456", "GB", "+447911123456"],
    ["7911 123456", "GB", "+447911123456"],
    ["44 7911 123456", "GB", "+447911123456"],
    ["(415) 555-2671", "US", "+14155552671"],
    ["1 415 555 2671", "US", "+14155552671"],
    ["090-1234-5678", "JP", "+819012345678"],
    ["010-2000-0000", "KR", "+821020000000"],
    ["8123 4567", "SG", "+6581234567"],
    ["138 1234 5678", "CN", "+8613812345678"],
  ])("adds the country code to %s in %s", (typed, country, number) => {
    expect(readPhone(typed, country)).toEqual({ country, number });
  });

  it.each<[string, CountryId, string]>([
    ["+44 7911 123456", "GB", "+447911123456"],
    ["+44 (0)7911 123456", "GB", "+447911123456"],
    ["001 415 555 2671", "US", "+14155552671"],
    ["+39 312 345 6789", "other", "+393123456789"],
  ])("finds the country of %s, whichever flag is chosen", (typed, country, number) => {
    expect(readPhone(typed, "VN")).toEqual({ country, number });
    expect(readPhone(typed, "JP")).toEqual({ country, number });
  });
});

describe("a country code that two countries share", () => {
  it("keeps the chosen flag", () => {
    expect(readPhone("+1 604 555 2671", "CA")).toEqual({ country: "CA", number: "+16045552671" });
  });
});

describe("toCountry", () => {
  it("falls back to Vietnam for anything that is not in the list", () => {
    expect(["GB", "other", "XX", "", undefined].map(toCountry)).toEqual(["GB", "other", "VN", "VN", "VN"]);
  });
});

describe("groupPhone", () => {
  it.each([
    ["0901234567", "0901 234 567"],
    ["901234567", "0901 234 567"],
    ["+84 901234567", "0901 234 567"],
    ["028 3822 1234", "028 3822 1234"],
    ["090123456", "0901 234 56"],
    ["09012345678", "0901 234 5678"],
    ["0901234567 0907654321", "0901234567 0907654321"],
    ["0901abc567", "0901abc567"],
    ["0901", "0901"],
    ["", ""],
  ])("shows %s as %s", (typed, expected) => {
    expect(groupPhone(typed)).toBe(expected);
    expect(readPhone(expected)).toEqual(readPhone(typed));
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { submitLead } from "./actions";

const visitor = vi.hoisted(() => ({ ip: "" }));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": visitor.ip }),
}));

const strapi = vi.fn<typeof fetch>();
let visitorCount = 0;

beforeEach(() => {
  // The limits are kept in memory, so every test is a new visitor.
  visitor.ip = `203.0.113.${++visitorCount}`;
  strapi.mockReset().mockImplementation(async () => new Response(null, { status: 201 }));
  vi.stubGlobal("fetch", strapi);
  vi.stubEnv("LEAD_SECRET", "test-secret");
});
afterEach(() => vi.restoreAllMocks());

const VALID = {
  service: "chup-anh",
  name: " Lan ",
  phone: "0901 234 567",
  consent: "on",
  date: "2027-03-20",
  message: "Chụp ngoại cảnh",
};

function send(fields: Record<string, string>) {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return submitLead({ status: "idle" }, form);
}

describe("submitLead", () => {
  it("saves a request with the secret that Strapi asks for", async () => {
    expect(await send(VALID)).toEqual({ status: "sent" });

    const [url, init] = strapi.mock.calls[0];
    expect(String(url)).toMatch(/\/api\/leads$/);
    expect(new Headers(init?.headers).get("x-lead-secret")).toBe("test-secret");
    expect(JSON.parse(String(init?.body)).data).toMatchObject({
      name: "Lan",
      phone: "0901234567",
      service: "Chụp ảnh",
      details: "Ngày chụp dự kiến: 2027-03-20",
      message: "Chụp ngoại cảnh",
      channel: "Form",
    });
  });

  it("saves a foreign number with the code of the chosen country", async () => {
    await send({ ...VALID, country: "GB", phone: "07911 123456" });
    expect(JSON.parse(String(strapi.mock.calls[0][1]?.body)).data.phone).toBe("+447911123456");
    expect((await send({ ...VALID, country: "FR", phone: "12" })).errors?.phone).toContain("Pháp");
  });

  it("marks requests from the chat window", async () => {
    await send({ ...VALID, channel: "chat" });
    expect(JSON.parse(String(strapi.mock.calls[0][1]?.body)).data.channel).toBe("Khung chat");
  });

  it("answers in English but keeps the labels for the owner in Vietnamese", async () => {
    expect((await send({ ...VALID, lang: "en", phone: "12" })).errors?.phone).toContain("not a valid number");

    await send({ ...VALID, lang: "en", phone: "+44 7911 123456" });
    expect(JSON.parse(String(strapi.mock.calls[0][1]?.body)).data).toMatchObject({
      phone: "+447911123456",
      details: "Ngày chụp dự kiến: 2027-03-20\nKhách dùng bản tiếng Anh của website",
    });
  });

  it.each([
    ["service", { service: "khac" }],
    ["name", { name: "   " }],
    ["phone", { phone: "12345" }],
    ["consent", { consent: "" }],
  ])("asks for a valid %s and saves nothing", async (field, change) => {
    const result = await send({ ...VALID, ...change });
    expect(Object.keys(result.errors ?? {})).toEqual([field]);
    expect(strapi).not.toHaveBeenCalled();
  });

  it("drops messages from bots without telling them", async () => {
    expect(await send({ ...VALID, website: "https://spam.example" })).toEqual({ status: "sent" });
    expect(strapi).not.toHaveBeenCalled();
  });

  it("stops a visitor after five requests", async () => {
    for (let count = 0; count < 5; count++) expect((await send(VALID)).status).toBe("sent");
    expect((await send(VALID)).status).toBe("error");
    expect(strapi).toHaveBeenCalledTimes(5);
  });

  it("tells the visitor when Strapi could not save the request", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    strapi.mockImplementation(async () => new Response(null, { status: 500 }));
    const result = await send(VALID);
    expect(result.status).toBe("error");
    expect(result.message).toContain("Chưa gửi được");
  });
});

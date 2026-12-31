"use server";

import { headers } from "next/headers";

import { toLang } from "@/i18n/config";
import { UI } from "@/i18n/ui";
import { DETAIL_FIELDS, type LeadErrors, type LeadState } from "@/lib/lead";
import { readPhone, toCountry } from "@/lib/phone";
import { createRateLimiter, getClientIp } from "@/lib/rate-limit";
import { findService } from "@/lib/services";
import { createLead } from "@/lib/strapi/leads";

const MINUTE = 60_000;
const allowVisitor = createRateLimiter({ limit: 5, windowMs: 10 * MINUTE });
const allowSite = createRateLimiter({ limit: 200, windowMs: 24 * 60 * MINUTE });

/** Saves a contact request from the page form or the chat. */
export async function submitLead(_previous: LeadState, form: FormData): Promise<LeadState> {
  const read = (name: string, maxLength: number) => {
    const value = form.get(name);
    return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
  };

  // People never see this field, so only bots fill it in. Pretend it worked.
  if (read("website", 10)) return { status: "sent" };

  const lang = toLang(read("lang", 5));
  const texts = UI[lang].form.errors;
  const service = findService(read("service", 20));
  const name = read("name", 80);
  const country = toCountry(read("country", 5));
  const phone = readPhone(read("phone", 30), country)?.number;

  const errors: LeadErrors = {};
  if (!service) errors.service = texts.service;
  if (!name) errors.name = texts.name;
  if (!phone) errors.phone = texts.phone(country);
  if (!form.get("consent")) errors.consent = texts.consent;
  if (!service || !phone || Object.keys(errors).length > 0) return { status: "error", errors };

  if (!allowVisitor(getClientIp(await headers())) || !allowSite("all")) {
    return { status: "error", message: texts.tooMany };
  }

  // The owner reads these in Strapi, so the labels are always Vietnamese.
  const details = DETAIL_FIELDS[service.id]
    .map(({ name }) => [UI.vi.form.details[name].label, read(name, 100)])
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`);
  if (lang === "en") details.push("Khách dùng bản tiếng Anh của website");

  try {
    await createLead({
      name,
      phone,
      service: service.label,
      details: details.join("\n"),
      message: read("message", 1000),
      page: read("page", 200),
      channel: read("channel", 10) === "chat" ? "Khung chat" : "Form",
      consentedAt: new Date().toISOString(),
    });
    return { status: "sent" };
  } catch (error) {
    console.error("Could not save a lead.", error);
    return { status: "error", message: texts.failed };
  }
}

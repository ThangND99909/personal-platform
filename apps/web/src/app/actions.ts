"use server";

import { headers } from "next/headers";

import { toPhoneNumber } from "@/lib/format";
import { DETAIL_FIELDS, type LeadErrors, type LeadState } from "@/lib/lead";
import { createRateLimiter, getClientIp } from "@/lib/rate-limit";
import { findService } from "@/lib/services";
import { createLead } from "@/lib/strapi/leads";

const MINUTE = 60_000;
const allowVisitor = createRateLimiter({ limit: 5, windowMs: 10 * MINUTE });
const allowSite = createRateLimiter({ limit: 200, windowMs: 24 * 60 * MINUTE });

const TOO_MANY = "Bạn gửi hơi nhiều lần. Vui lòng thử lại sau ít phút hoặc gọi trực tiếp.";
const FAILED = "Chưa gửi được yêu cầu. Vui lòng thử lại hoặc gọi trực tiếp.";

/** Saves a contact request from the page form or the chat. */
export async function submitLead(_previous: LeadState, form: FormData): Promise<LeadState> {
  const read = (name: string, maxLength: number) => {
    const value = form.get(name);
    return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
  };

  // People never see this field, so only bots fill it in. Pretend it worked.
  if (read("website", 10)) return { status: "sent" };

  const service = findService(read("service", 20));
  const name = read("name", 80);
  const phone = toPhoneNumber(read("phone", 30));

  const errors: LeadErrors = {};
  if (!service) errors.service = "Chọn một dịch vụ.";
  if (!name) errors.name = "Nhập tên của bạn.";
  if (!/^\+?\d{9,15}$/.test(phone)) errors.phone = "Nhập số điện thoại, ví dụ 0901 234 567.";
  if (!form.get("consent")) errors.consent = "Cần bạn đồng ý để mình được liên hệ lại.";
  if (!service || Object.keys(errors).length > 0) return { status: "error", errors };

  if (!allowVisitor(getClientIp(await headers())) || !allowSite("all")) {
    return { status: "error", message: TOO_MANY };
  }

  const details = DETAIL_FIELDS[service.id]
    .map((field) => [field.label, read(field.name, 100)])
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");

  try {
    await createLead({
      name,
      phone,
      service: service.label,
      details,
      message: read("message", 1000),
      page: read("page", 200),
      channel: read("channel", 10) === "chat" ? "Khung chat" : "Form",
      consentedAt: new Date().toISOString(),
    });
    return { status: "sent" };
  } catch (error) {
    console.error("Could not save a lead.", error);
    return { status: "error", message: FAILED };
  }
}

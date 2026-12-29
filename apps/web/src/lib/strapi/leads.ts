import "server-only";

import type { Service } from "@/lib/services";

import { STRAPI_URL } from "./client";

type NewLead = {
  name: string;
  phone: string;
  service: Service;
  details?: string;
  message?: string;
  page?: string;
  channel: "Form" | "Khung chat";
  consentedAt: string;
};

export async function createLead(lead: NewLead) {
  const response = await fetch(new URL("/api/leads", STRAPI_URL), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-lead-secret": process.env.LEAD_SECRET ?? "",
    },
    body: JSON.stringify({ data: lead }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Strapi returned HTTP ${response.status} for a new lead`);
}

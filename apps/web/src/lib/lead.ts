import type { ServiceId } from "./services";

export type DetailName = "date" | "place" | "course" | "format" | "kind" | "deadline";
type Field = { name: DetailName; type: "date" | "text" | "select" };

/** The two extra questions for each service. Answers are stored as "label: answer". */
export const DETAIL_FIELDS: Record<ServiceId, Field[]> = {
  "chup-anh": [
    { name: "date", type: "date" },
    { name: "place", type: "text" },
  ],
  "khoa-hoc-ai": [
    { name: "course", type: "select" },
    { name: "format", type: "select" },
  ],
  "phan-mem": [
    { name: "kind", type: "select" },
    { name: "deadline", type: "text" },
  ],
};

export type LeadErrors = Partial<Record<"service" | "name" | "phone" | "consent", string>>;

export type LeadState = {
  status: "idle" | "sent" | "error";
  message?: string;
  errors?: LeadErrors;
};

import type { ServiceId } from "./services";

type Field = {
  name: string;
  label: string;
  type: "date" | "text" | "select";
  placeholder?: string;
};

/** The two extra questions for each service. Answers are stored as "label: answer". */
export const DETAIL_FIELDS: Record<ServiceId, Field[]> = {
  "chup-anh": [
    { name: "date", label: "Ngày chụp dự kiến", type: "date" },
    {
      name: "place",
      label: "Địa điểm",
      type: "text",
      placeholder: "Studio, ngoại cảnh, trường học",
    },
  ],
  "khoa-hoc-ai": [
    { name: "course", label: "Khóa quan tâm", type: "select" },
    { name: "format", label: "Hình thức học", type: "select" },
  ],
  "phan-mem": [
    { name: "kind", label: "Bạn cần làm gì", type: "select" },
    {
      name: "deadline",
      label: "Thời gian mong muốn",
      type: "text",
      placeholder: "Ví dụ: trong 2 tháng",
    },
  ],
};

export type LeadErrors = Partial<Record<"service" | "name" | "phone" | "consent", string>>;

export type LeadState = {
  status: "idle" | "sent" | "error";
  message?: string;
  errors?: LeadErrors;
};

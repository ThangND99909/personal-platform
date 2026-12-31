import type { ChatFailure } from "@/lib/chat/limits";
import type { DetailName } from "@/lib/lead";
import type { CountryId } from "@/lib/phone";
import type { ServiceId } from "@/lib/services";

type Detail = { label: string; placeholder?: string };

const services: Record<ServiceId, string> = {
  "chup-anh": "Chụp ảnh",
  "khoa-hoc-ai": "Khóa học AI",
  "phan-mem": "Phần mềm",
};

/** The two extra questions of the contact form, see DETAIL_FIELDS. */
const details: Record<DetailName, Detail> = {
  date: { label: "Ngày chụp dự kiến" },
  place: { label: "Địa điểm", placeholder: "Studio, ngoại cảnh, trường học" },
  course: { label: "Khóa quan tâm" },
  format: { label: "Hình thức học" },
  kind: { label: "Bạn cần làm gì" },
  deadline: { label: "Thời gian mong muốn", placeholder: "Ví dụ: trong 2 tháng" },
};

const countries: Record<CountryId, string> = {
  VN: "Việt Nam",
  US: "Mỹ",
  CA: "Canada",
  AU: "Úc",
  JP: "Nhật Bản",
  KR: "Hàn Quốc",
  TW: "Đài Loan",
  SG: "Singapore",
  TH: "Thái Lan",
  MY: "Malaysia",
  KH: "Campuchia",
  LA: "Lào",
  CN: "Trung Quốc",
  HK: "Hồng Kông",
  ID: "Indonesia",
  PH: "Philippines",
  IN: "Ấn Độ",
  GB: "Anh",
  FR: "Pháp",
  DE: "Đức",
  CZ: "Séc",
  PL: "Ba Lan",
  NL: "Hà Lan",
  other: "Nước khác",
};

const failures: Record<ChatFailure, string> = {
  invalid: "Câu hỏi này chưa gửi được. Bạn thử viết ngắn hơn nhé.",
  failed: "Kết nối bị ngắt nên chưa có đủ câu trả lời.",
  "too-many":
    "Bạn đã hỏi khá nhiều trong thời gian ngắn. Để lại số để được trả lời trực tiếp, hoặc quay lại sau ít phút.",
  unavailable: "Trợ lý AI đang tạm nghỉ. Để lại số, mình sẽ trả lời bạn trực tiếp.",
};

export const ui = {
  services,
  /** How a class is held; the keys are the options in Strapi. */
  courseFormats: { "Trực tuyến": "Trực tuyến", "Trực tiếp": "Trực tiếp" },
  phoneNumber: "Điện thoại",
  privacyPolicy: "Chính sách bảo mật",
  nav: {
    home: (brandName: string) => `${brandName}, về trang chủ`,
    services: "Dịch vụ",
    info: "Thông tin",
    main: "Menu chính",
    open: "Menu",
    close: "Đóng",
    about: "Giới thiệu",
    contact: "Liên hệ",
    book: "Đặt lịch",
  },
  backToTop: "Quay lại đầu trang",
  carousel: {
    previous: "Ảnh trước",
    next: "Ảnh sau",
    slide: (number: number) => `Ảnh ${number}`,
    play: "Cho ảnh tự chuyển",
    pause: "Dừng tự chuyển ảnh",
  },
  windows: {
    open: (name: string) => `Giới thiệu ${name}`,
    close: "Đóng cửa sổ",
    albums: "Xem bộ ảnh",
    book: "Đặt lịch",
  },
  albums: { filter: "Lọc theo loại ảnh", all: "Tất cả" },
  gallery: {
    photo: (album: string, number: number) => `${album}, ảnh ${number}`,
    enlarge: (photo: string) => `Xem lớn ${photo}`,
    viewer: (album: string) => `Ảnh của ${album}`,
    close: "Đóng",
  },
  form: {
    service: "Bạn quan tâm dịch vụ nào?",
    name: "Tên của bạn",
    phone: "Số điện thoại hoặc Zalo",
    country: "Mã nước",
    countries,
    message: "Lời nhắn (không bắt buộc)",
    interestedIn: (item: string) => `Mình quan tâm: ${item}.`,
    details,
    notChosen: "Chưa chọn",
    consent: "Tôi đồng ý cho dùng thông tin này để liên hệ lại, theo",
    consentPolicy: "chính sách bảo mật",
    send: "Gửi yêu cầu",
    sending: "Đang gửi…",
    sent: "Đã nhận yêu cầu. Mình sẽ liên hệ lại qua số điện thoại bạn để lại.",
    errors: {
      service: "Chọn một dịch vụ.",
      name: "Nhập tên của bạn.",
      phone: (country: CountryId) => {
        if (country === "VN") return "Số điện thoại chưa đúng. Ví dụ: 0901 234 567.";
        if (country === "other") return "Nhập số kèm mã nước. Ví dụ: +39 312 345 6789.";
        return `Số này chưa đúng với nước đã chọn (${countries[country]}).`;
      },
      consent: "Cần bạn đồng ý để mình được liên hệ lại.",
      tooMany: "Bạn gửi hơi nhiều lần. Vui lòng thử lại sau ít phút hoặc gọi trực tiếp.",
      failed: "Chưa gửi được yêu cầu. Vui lòng thử lại hoặc gọi trực tiếp.",
    },
  },
  chat: {
    launcher: "Hỏi nhanh",
    title: (brandName: string) => `Trợ lý tư vấn ${brandName}`,
    byAi: "Trả lời bằng AI",
    offline: "Để lại số, mình liên hệ lại",
    startOver: "Cuộc trò chuyện mới",
    enlarge: "Phóng to khung chat",
    shrink: "Thu nhỏ khung chat",
    close: "Đóng khung chat",
    greeting: "Chào bạn. Bạn đang cần chụp ảnh, học AI hay làm phần mềm?",
    offlineGreeting: "Chào bạn. Hiện chưa có trợ lý trả lời ngay, bạn để lại số nhé.",
    you: "Bạn:",
    assistant: "Trợ lý:",
    answering: "Đang trả lời…",
    askAgain: "Hỏi lại",
    failures,
    startersLabel: "Câu hỏi gợi ý",
    /** Labels share one line above the text field; the full question is what gets sent. */
    starters: [
      { label: "Giá chụp ảnh", question: "Chụp ảnh có những gói nào, giá bao nhiêu?" },
      { label: "Khóa học AI", question: "Mình chưa biết gì về AI, nên học khóa nào?" },
      { label: "Làm web", question: "Làm website cần chuẩn bị những gì?" },
    ],
    question: "Câu hỏi của bạn",
    placeholder: "Nhập câu hỏi",
    send: "Gửi",
    /** The chatbot tells visitors to press this button, see prompt.ts. */
    leaveNumber: "Để lại số điện thoại",
    /** Said when the AI service declines to answer. */
    refused:
      'Câu này mình chưa trả lời được. Bạn bấm "Để lại số điện thoại" ở cuối khung chat để được trả lời trực tiếp nhé.',
    call: "Gọi",
    service: "Bạn cần",
    chooseService: "Chọn dịch vụ",
    disclaimer: (brandName: string) =>
      `AI có thể trả lời sai. Giá và lịch do ${brandName} xác nhận.`,
    /** Names for links in an answer. The keys are the last part of an address or an #anchor. */
    pages: {
      ...services,
      "lien-he": "Liên hệ",
      "chinh-sach-bao-mat": "Chính sách bảo mật",
    } as Record<string, string>,
    sections: {
      "dang-ky": "Đăng ký học",
      "bao-gia": "Nhận báo giá",
      "bang-gia": "Bảng giá",
      lich: "Lịch khai giảng",
    } as Record<string, string>,
    pageLink: (name: string) => `trang ${name}`,
    sectionLink: (name: string) => `mục ${name}`,
  },
};

/** The Vietnamese texts set the pattern: TypeScript reports every text missing in English. */
export type Ui = typeof ui;

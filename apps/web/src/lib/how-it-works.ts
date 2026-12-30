/** Shown on the service pages and told to the chatbot, so the two never disagree. */

type Step = { title: string; text: string };

export const PHOTO_STEPS: Step[] = [
  { title: "Trao đổi", text: "Ngày, địa điểm, phong cách bạn thích." },
  { title: "Giữ lịch", text: "Xác nhận gói và đặt cọc." },
  { title: "Chụp", text: "Có kế hoạch dự phòng nếu trời mưa." },
  { title: "Nhận ảnh", text: "Chọn ảnh trên mạng, nhận bản đã chỉnh." },
];

export const SOFTWARE_STEPS: Step[] = [
  { title: "Nghe việc", text: "Xem bạn đang làm thủ công ở đâu." },
  { title: "Vẽ thử", text: "Có bản xem trước để sửa trước khi viết mã." },
  { title: "Làm từng phần", text: "Mỗi giai đoạn có bản chạy được để dùng thử." },
  { title: "Bàn giao", text: "Hướng dẫn dùng, bảo hành, mã nguồn." },
];

export const COURSE_PROMISE = "Mỗi khóa kết thúc bằng một sản phẩm của chính bạn.";
export const SOFTWARE_PROMISE = "Bạn tự sửa được nội dung sau khi bàn giao.";

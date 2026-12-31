# Kiến trúc

## Tổng quan

```
Khách ──► Next.js (apps/web) ──► Strapi (apps/cms) ──► Cơ sở dữ liệu
              │                      ▲
              │                      └── Bạn đăng nội dung ở /admin
              └──► OpenAI API (chatbot)
```

- Trình duyệt chỉ gọi Next.js, kể cả khi tải ảnh. Mã bí mật và khóa OpenAI API nằm ở máy chủ, không xuống trình duyệt.
- Next.js lưu đệm nội dung bằng `use cache` với một nhãn chung `strapi`. Khi bạn lưu nội dung, Strapi gọi `/api/revalidate` kèm mã bí mật và mọi trang được làm mới, nên các phần liên quan nhau không bao giờ lệch.
- Nếu Strapi tạm dừng, trang đã lưu vẫn xem được với nội dung gần nhất.
- Hai ứng dụng có `package.json` và `package-lock.json` riêng. Trang quản trị Strapi dùng React 18 còn Next.js dùng React 19, nên không gộp chung `node_modules`.

| Thành phần | Phiên bản đã cài |
|---|---|
| Next.js | 16.5.3, React 19, Tailwind CSS 4, TypeScript 5 |
| Strapi | 5.68.0, TypeScript 5 |
| Node.js | 22 (Strapi hỗ trợ 22 đến 26) |
| Cơ sở dữ liệu | PostgreSQL 17 |

## Docker

| File | Vai trò |
|---|---|
| `compose.yaml` | Phần chung: `db`, `cms`, `web`, kiểm tra tình trạng, biến môi trường |
| `compose.override.yaml` | Phát triển: tự tải lại khi sửa mã, mở cổng 3000 và 1337 |
| `compose.prod.yaml` | Chạy thật: image gọn, tự khởi động lại, chỉ mở cổng nội bộ |

Mọi mã bí mật nằm trong một file `.env` ở thư mục gốc, không đưa lên Git.

## Cấu trúc thư mục

```
personal-platform/
├── apps/
│   ├── web/                      Next.js
│   │   ├── evals/                Bộ câu hỏi thử cho chatbot
│   │   └── src/
│   │       ├── app/              Các trang, form liên hệ, sitemap, robots
│   │       │   ├── api/          chat, revalidate
│   │       │   └── uploads/      Chuyển ảnh từ Strapi
│   │       ├── components/
│   │       │   ├── ui/           Nút, slider, ảnh, câu hỏi thường gặp
│   │       │   ├── layout/       Logo, header, footer
│   │       │   ├── sections/     Từng khối của trang chủ
│   │       │   ├── photo/  course/  software/
│   │       │   ├── forms/        Form liên hệ, các ô nhập dùng chung
│   │       │   ├── chat/         Khung chat
│   │       │   └── seo/          Dữ liệu có cấu trúc
│   │       ├── i18n/             Chữ tiếng Việt và tiếng Anh, chọn ngôn ngữ
│   │       └── lib/
│   │           ├── strapi/       Gọi API, kiểu dữ liệu, bộ nhớ đệm
│   │           ├── chat/         Lời nhắc, dữ liệu cho AI, ẩn số điện thoại
│   │           └── rate-limit.ts Giới hạn số lần gửi
│   └── cms/                      Strapi
│       ├── config/
│       ├── tests/                Kiểm tra quyền xem bản nháp, khách liên hệ, email báo khách và khóa đăng ký
│       └── src/
│           ├── api/              Loại nội dung
│           ├── components/       Khối dùng lại
│           ├── bootstrap/        Phân quyền, dữ liệu mẫu, báo cho web và cho bạn
│           ├── middlewares/      Chặn đọc bản nháp
│           └── admin/            Nhãn tiếng Việt, logo
├── docs/
├── scripts/                      Tạo file .env
└── compose*.yaml                 Docker
```

## Đường dẫn

| Trang | URL |
|---|---|
| Trang chủ | `/` |
| Chụp ảnh, bảng giá | `/chup-anh` |
| Chi tiết bộ ảnh | `/chup-anh/[slug]` |
| Khóa học AI | `/khoa-hoc-ai` |
| Phần mềm | `/phan-mem` |
| Liên hệ | `/lien-he` |
| Chính sách bảo mật | `/chinh-sach-bao-mat` |

Bản tiếng Anh thêm `/en` ở đầu: `/en`, `/en/chup-anh`, `/en/lien-he`… Nút VI | EN trên đầu trang mở đúng trang đang xem ở ngôn ngữ kia, giữ nguyên bộ lọc và dịch vụ đã chọn. Website không tự chuyển theo ngôn ngữ của trình duyệt, vì khách Việt dùng máy cài tiếng Anh khá nhiều. Google được báo hai bản là một cặp.

Trong mã, các trang nằm ở `app/[lang]`. Địa chỉ không có `/en` được Next.js chuyển ngầm vào `/vi`.

## Nội dung trong Strapi

Tên API bằng tiếng Anh, nhãn hiển thị trong trang quản trị bằng tiếng Việt.

Mỗi ô chữ có thêm một ô "Tiếng Anh: …" ở cuối form (tên trường có đuôi `En`). Để trống thì bản tiếng Anh hiện chữ tiếng Việt. Giá, ngày và ảnh dùng chung nên hai bản không bao giờ lệch nhau. Khi sửa chữ tiếng Việt, nhớ sửa cả ô tiếng Anh.

**Trang đơn**

| Nhãn | API | Trường chính |
|---|---|---|
| Cài đặt chung | `site-setting` | bảng màu, tên, điện thoại, Zalo, email, mạng xã hội, khu vực, SEO mặc định |
| Trang chủ | `homepage` | ảnh đầu trang (ảnh, tiêu đề, mô tả, nút), giới thiệu, phong cách, dải ảnh |

**Danh sách**

| Nhãn | API | Trường chính |
|---|---|---|
| Loại chụp | `photo-category` | tên, slug, ảnh bìa, mô tả ngắn, giới thiệu (hiện khi mở khung cửa ở trang chủ), thứ tự, là dịch vụ chính |
| Bộ ảnh | `album` | tên, slug, loại chụp, ảnh bìa, các ảnh, địa điểm, ngày, câu chuyện, nổi bật |
| Gói chụp | `photo-package` | tên, loại chụp, giá hoặc "Liên hệ", danh sách quyền lợi, thứ tự |
| Khóa học | `course` | tên, slug, dành cho ai, kết quả, nội dung từng buổi, học phí, các đợt khai giảng |
| Dịch vụ phần mềm | `software-service` | tên, mô tả, thứ tự |
| Dự án | `project` | tên, dịch vụ, ảnh màn hình, vấn đề, cách làm, kết quả, nổi bật |
| Nhận xét | `testimonial` | tên khách, dịch vụ, nội dung, ảnh, đã xin phép đăng |
| Câu hỏi thường gặp | `faq` | câu hỏi, trả lời, dịch vụ, hiện trên website, cho chatbot dùng |
| Khách liên hệ | `lead` | tên, điện thoại, dịch vụ, chi tiết, lời nhắn, trang gửi, kênh gửi, lúc đồng ý, tiến độ, ghi chú |

**Quyền truy cập**

- Các loại nội dung hiện trên website cho phép đọc công khai, chỉ bản đã xuất bản. Bản nháp và nhận xét chưa được khách cho phép đăng không lộ ra ngoài.
- `lead` không ai đọc được từ bên ngoài. Chỉ máy chủ Next.js, kèm mã `LEAD_SECRET`, được tạo mới, và chỉ người đăng nhập trang quản trị được xem.
- Người lạ không tự đăng ký tài khoản được. CMS tắt chức năng này mỗi lần khởi động. Người quản lý nội dung được mời trong trang quản trị.

**Khi có khách gửi form**

1. Khách chọn nước bằng lá cờ, mặc định là Việt Nam. Số điện thoại được kiểm tra theo nước đó ngay trên form, rồi kiểm tra lại ở máy chủ: di động Việt Nam 10 số, số bàn 11 số, nước khác theo số chữ số của nước đó. Số lưu lại đã bỏ khoảng trắng: số Việt Nam bắt đầu bằng `0`, số nước ngoài bắt đầu bằng `+` và mã nước. Danh sách nước nằm trong `src/lib/phone.ts`. Trên iPhone, chạm vào đâu trong ô chữ thì con trỏ vào đúng chỗ đó (`src/lib/caret.ts`), vì Safari chỉ tự đưa con trỏ tới đầu hoặc cuối từ.
2. Yêu cầu được lưu vào Khách liên hệ trước, sau đó mới báo cho bạn qua email và Telegram (kênh nào đã điền trong `.env`). Gửi báo bị lỗi thì yêu cầu vẫn còn trong Strapi.

Ảnh nào bị cắt mất phần chính (ví dụ mặt người trong khung cửa ở trang chủ) thì mở ảnh đó trong Thư viện ảnh của Strapi và đặt điểm lấy nét (focal point). Website luôn giữ điểm đó trong khung.

Trang chủ dùng các khối cố định thay vì kéo thả tự do, để nội dung luôn khớp thiết kế. Nếu sau này cần tạo nhiều landing page quảng cáo thì thêm Dynamic Zone.

## Chatbot

1. Widget gửi tin nhắn tới `/api/chat` trên Next.js.
2. Máy chủ kiểm tra giới hạn số tin, ẩn số điện thoại và email khách lỡ gõ, rồi ghép lời nhắc hệ thống với gói chụp, khóa học, dịch vụ và câu hỏi thường gặp lấy từ Strapi, cùng cách đăng ký và quy trình làm việc. Quy trình nằm trong `src/i18n`, trang web và chatbot cùng đọc từ đó nên luôn khớp nhau. Khách xem bản tiếng Anh thì chatbot nhận dữ liệu và trả lời bằng tiếng Anh.
3. Máy chủ gọi OpenAI API bằng SDK chính thức và truyền chữ về dần. Phần lời nhắc giống nhau cho mọi khách nên được lưu đệm để giảm chi phí.
4. Khách để lại số qua form trong khung chat. Form này gửi thẳng vào `lead`, không đi qua AI, nên số điện thoại nhập ở đó không gửi tới nhà cung cấp mô hình.
5. Khi chưa có khóa API, AI lỗi hoặc hết hạn mức, khung chat hiện form để lại số, Zalo và nút gọi.

Đường dẫn trong câu trả lời chỉ thành link khi trỏ tới trang của website này. Nội dung trò chuyện không được lưu và không ghi vào log.

Dữ liệu tư vấn ngắn nên đưa thẳng vào lời nhắc, chưa cần cơ sở dữ liệu vector.

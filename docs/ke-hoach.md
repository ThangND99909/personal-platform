# Kế hoạch thực hiện

Website cá nhân gồm ba mảng: chụp ảnh (cưới, kỷ yếu, gia đình…), khóa học AI và thiết kế phần mềm. Có chatbot tư vấn ở góc màn hình.

Làm lần lượt từng giai đoạn. Mỗi giai đoạn kết thúc bằng một bản chạy được để xem và duyệt rồi mới sang giai đoạn sau.

## Nhận xét về yêu cầu

| Vấn đề | Hướng xử lý |
|---|---|
| Ba dịch vụ khác nhau trên một trang dễ làm khách rối | Trang chủ dẫn bằng ảnh vì đó là thứ khách nhìn thấy đầu tiên. Khóa học và phần mềm nằm trên nền sáng để tách khỏi phần ảnh. Mỗi mảng có trang riêng để chạy quảng cáo và lên Google. |
| Trang tham khảo chỉ làm về ảnh, đầu trang không có chữ | Giữ bố cục: slider tràn viền, ảnh khung vòm, logo ở giữa menu. Thêm một câu nói rõ ba dịch vụ. Không dùng lại ảnh, chữ hay logo của họ. |
| Website ảnh dễ nặng | Ảnh tự thu nhỏ theo màn hình, tải dần khi cuộn. Khi chạy thật, ảnh lưu ở kho riêng thay vì trên máy chủ Strapi. |
| Next.js và Strapi là hai ứng dụng | Strapi cần một máy chủ chạy liên tục. Trang web có bộ nhớ đệm nên vẫn xem được các trang đã lưu khi Strapi tạm dừng. |
| Chatbot công khai có thể bị lạm dụng và tốn tiền | Giới hạn số tin mỗi khách, đặt hạn mức chi tiêu, luôn có đường chuyển sang Zalo và điện thoại. |
| Có số điện thoại và ảnh của khách | Form có dòng đồng ý và trang chính sách bảo mật. Chỉ đăng ảnh và nhận xét khi khách đã cho phép. |

## Các giai đoạn

### 0. Khung dự án và wireframe

- [x] Tạo `apps/web` (Next.js) và `apps/cms` (Strapi)
- [x] Wireframe 6 trang, có bản điện thoại, chatbot bấm thử được
- [x] Kế hoạch và tài liệu kiến trúc
- [x] Chạy bằng Docker: web, Strapi và PostgreSQL

### 1. Nền giao diện

- [x] Năm bảng màu, mặc định nền sáng, chọn trong Strapi
- [x] Logo HDMI và biểu tượng tab trình duyệt
- [x] Header, menu điện thoại, footer, nút
- [x] Nút đổi tiếng Việt / tiếng Anh, cả nội dung trong Strapi lẫn chatbot
- [x] GitHub Actions: tự kiểm tra lint và build mỗi lần đẩy mã

Xong khi: mở được khung trang đúng màu, đúng font trên máy tính và điện thoại; đổi màu trong Strapi thì web đổi theo.

### 2. Nội dung trong Strapi

- [x] Cài đặt chung: màu, tên, liên hệ, SEO mặc định
- [x] Các loại nội dung còn lại trong [kien-truc.md](kien-truc.md), nhãn tiếng Việt
- [x] Phân quyền: khách không đọc được dữ liệu liên hệ
- [x] Tắt chức năng người lạ tự đăng ký tài khoản qua API
- [x] Dữ liệu mẫu để dựng giao diện
- [x] Kết nối Next.js với Strapi; sửa nội dung thì trang tự cập nhật

Xong khi: bạn tự sửa một dòng chữ trong Strapi và thấy nó đổi trên web.

### 3. Trang chủ

- [x] Hero và dải ảnh: nút chuyển ảnh sát mép trái, phải; dãy chấm ở giữa cạnh dưới
- [x] Hero tự chuyển ảnh sau 7 giây, chữ trượt nhẹ từ dưới lên; dừng khi khách tự chọn ảnh hoặc bấm nút dừng
- [x] Nút quay lại đầu trang khi cuộn xuống quá một màn hình
- [x] Giới thiệu, chụp ảnh, khóa học, phần mềm, nhận xét
- [x] Khung vòm là cửa sổ: bấm vào thì hai cánh mở ra, bên trong có lời giới thiệu, nút xem bộ ảnh và nút đặt lịch
- [x] Phần chưa có nội dung tự ẩn

Xong khi: trang chủ giống wireframe, toàn bộ nội dung lấy từ Strapi.

### 4. Trang con và form liên hệ

- [x] Chụp ảnh: lọc theo loại, bảng giá, câu hỏi thường gặp
- [x] Chi tiết bộ ảnh: xem ảnh lớn, lướt qua lại
- [x] Khóa học AI: nội dung, lịch khai giảng
- [x] Phần mềm: dự án, cách làm việc
- [x] Liên hệ: form đổi trường theo dịch vụ, lưu vào Strapi, chống thư rác
- [x] Kiểm tra số điện thoại ngay trên form và ở máy chủ
- [ ] Báo khách mới qua email: đã viết và thử với máy chủ thư giả, chờ bạn điền mật khẩu ứng dụng Gmail để bật
- [ ] Báo qua Telegram (không bắt buộc): đã viết, chờ bạn tạo bot

Xong khi: gửi thử form trên điện thoại, yêu cầu hiện trong Strapi và bạn nhận được thông báo.

### 5. Chatbot AI

- [x] Khung chat ở góc màn hình, chữ hiện dần khi trả lời
- [x] Trả lời dựa trên bảng giá, lịch học, câu hỏi thường gặp trong Strapi; không biết thì mời để lại số
- [x] Form để lại số ngay trong khung chat
- [x] Giới hạn số tin, hạn mức chi tiêu, phương án khi AI lỗi
- [x] Bộ 32 câu hỏi thử và công cụ tự bắt giá bịa
- [ ] Chạy bộ câu hỏi với AI thật để chọn mô hình (cần khóa API của bạn)

Xong khi: chatbot trả lời đúng bộ câu hỏi thử và không tự bịa giá.

### 6. SEO, tốc độ và kiểm tra

- [x] Tiêu đề, mô tả, ảnh chia sẻ, sitemap, dữ liệu có cấu trúc
- [x] Kiểm tra tốc độ, bàn phím, độ tương phản
- [x] Quét từng pixel bề ngang từ 280 đến 2560 ở cả hai thứ tiếng: không tràn, không che nhau
- [x] Trang chính sách bảo mật, trang 404

Xong khi: trang chủ đạt từ 90 điểm Lighthouse trên điện thoại ở cả bốn mục.

### 7. Đưa lên mạng

- [ ] Máy chủ chạy Docker, dùng `compose.prod.yaml`
- [ ] Kho lưu ảnh, tên miền, HTTPS, sao lưu hằng ngày
- [ ] Hướng dẫn ngắn: thêm bộ ảnh, mở lớp mới, xem khách liên hệ

Xong khi: website chạy trên tên miền của bạn và đã khôi phục thử được một bản sao lưu.

## Cần bạn quyết định

**Đã chốt**

1. Bảng màu mặc định: nền sáng. Đổi được trong Strapi.
2. Tên thương hiệu: HDMI. Logo ở [logo/index.html](logo/index.html).

**Nội dung thật, thay cho nội dung mẫu**

3. Thứ tự các phần trên trang chủ, có bỏ hay thêm phần nào không.
4. Khoảng 30–50 ảnh đẹp nhất, đủ loại cưới, kỷ yếu, gia đình.
5. Đoạn giới thiệu bản thân và khu vực nhận chụp.
6. Giá các gói: hiện công khai hay ghi "Liên hệ".
7. Tên khóa học, thời lượng, học phí. Ba khóa hiện có chỉ là ví dụ.
8. Đọc lại trang `/chinh-sach-bao-mat`, vì đó là lời cam kết của bạn với khách.

**Để bật chatbot và thông báo**

9. Khóa API của OpenAI: đã có, đang dùng gpt-6-luna.
10. Mật khẩu ứng dụng của Gmail để nhận email khi có khách mới, cách lấy ở [README](../README.md#email-for-new-contact-requests). Bot Telegram nếu muốn thêm.

**Trước giai đoạn 7**

11. Tên miền và máy chủ.

## Chi phí AI của chatbot

Ước tính cho 1.000 cuộc trò chuyện, theo giá API của OpenAI xem ngày 29/12/2026.

| Mô hình | Giá mỗi 1 triệu token (vào / ra) | Khoảng cho 1.000 cuộc |
|---|---|---|
| gpt-6-luna (đang dùng) | $0,10 / $0,50 | $4 |
| gpt-6.1-terra | $1 / $5 | $41 |
| gpt-6.2-sol | $2 / $10 | $82 |

Giả định: mỗi cuộc 6 lượt hỏi đáp, mỗi lượt gửi 4.800 token và nhận 400 token, chưa tính giảm giá nhờ bộ nhớ đệm. Bộ câu hỏi thử ngày 29/12/2026 với nội dung mẫu tốn ít hơn nhiều: mỗi lượt khoảng 3.000 token vào (gần hết đọc từ bộ nhớ đệm) và 120 token ra. Khi bạn nhập nội dung thật, số này sẽ tăng.

Hạn mức mặc định là 200 câu trả lời mỗi ngày cho cả website. Theo giả định trên, ngày kín hạn mức tốn khoảng $0,14 với gpt-6-luna. Nên đặt thêm hạn mức chi tiêu hằng tháng trong trang quản lý của OpenAI.

Mặc định dùng gpt-6-luna: trả lời đúng cả 32 câu hỏi thử, trung bình khoảng 1,3 giây mỗi câu. Tên mô hình nằm trong biến môi trường nên đổi không cần sửa mã. OpenAI giữ nhật ký chống lạm dụng tối đa 30 ngày, trang chính sách bảo mật đã ghi điều này.

/**
 * Vietnamese field labels for the admin, keyed by content type or component. The label of an English
 * field (nameEn) follows from the Vietnamese one (name).
 */
const TYPES: Record<string, Record<string, string>> = {
  'site-setting': {
    theme: 'Bảng màu website',
    brandName: 'Tên thương hiệu',
    tagline: 'Giới thiệu ngắn ở chân trang',
    phone: 'Số điện thoại',
    zalo: 'Số Zalo',
    email: 'Email',
    area: 'Khu vực nhận chụp',
    replyHours: 'Giờ trả lời tin nhắn',
    photoNotice: 'Ghi chú ảnh minh họa (xóa khi đã dùng ảnh của bạn)',
    facebookUrl: 'Link Facebook (bắt đầu bằng https://)',
    instagramUrl: 'Link Instagram (bắt đầu bằng https://)',
    seoTitle: 'Tiêu đề trên Google',
    seoDescription: 'Mô tả trên Google',
  },
  homepage: {
    heroSlides: 'Ảnh đầu trang',
    greeting: 'Lời chào',
    stories: 'Các đoạn giới thiệu',
    photoTagline: 'Câu ngắn dưới chữ "Chụp ảnh"',
    courseIntro: 'Đoạn mở đầu phần Khóa học AI',
    photoStrip: 'Dải ảnh gần cuối trang',
  },
  'photo-category': {
    name: 'Tên loại chụp',
    slug: 'Đường dẫn',
    cover: 'Ảnh bìa',
    summary: 'Mô tả ngắn',
    intro: 'Giới thiệu, 2–3 câu (hiện khi khách mở khung cửa ở trang chủ)',
    isMain: 'Dịch vụ chính (khung cửa lớn ở trang chủ)',
    order: 'Thứ tự (số nhỏ đứng trước)',
  },
  album: {
    name: 'Tên bộ ảnh',
    slug: 'Đường dẫn',
    category: 'Loại chụp',
    cover: 'Ảnh bìa',
    photos: 'Các ảnh trong bộ (kéo để đổi thứ tự)',
    location: 'Địa điểm',
    shotAt: 'Ngày chụp',
    story: 'Câu chuyện của buổi chụp',
    featured: 'Nổi bật (đứng đầu danh sách)',
  },
  'photo-package': {
    name: 'Tên gói',
    category: 'Loại chụp (để trống nếu dùng cho mọi loại)',
    price: 'Giá bằng đồng (để trống sẽ hiện "Liên hệ")',
    isStartingPrice: 'Giá khởi điểm (hiện thêm chữ "Từ")',
    benefits: 'Quyền lợi, mỗi dòng một ý',
    highlighted: 'Gói nên chọn (nút nổi bật)',
    order: 'Thứ tự (số nhỏ đứng trước)',
  },
  course: {
    name: 'Tên khóa học',
    slug: 'Đường dẫn',
    audience: 'Dành cho ai',
    summary: 'Mô tả ngắn',
    outcome: 'Học xong làm được gì',
    sessions: 'Nội dung từng buổi, mỗi dòng một buổi',
    fee: 'Học phí bằng đồng (để trống sẽ hiện "Liên hệ")',
    intakes: 'Các đợt khai giảng (đợt đã qua tự ẩn)',
    order: 'Thứ tự (số nhỏ đứng trước)',
  },
  'software-service': {
    name: 'Tên dịch vụ',
    summary: 'Mô tả ngắn',
    order: 'Thứ tự (số nhỏ đứng trước)',
  },
  project: {
    name: 'Tên dự án',
    service: 'Dịch vụ',
    cover: 'Ảnh màn hình',
    problem: 'Khách gặp vấn đề gì',
    solution: 'Đã làm gì',
    result: 'Kết quả đo được',
    duration: 'Thời gian làm',
    url: 'Link dự án (bắt đầu bằng https://)',
    featured: 'Nổi bật (hiện lớn, có trên trang chủ)',
    order: 'Thứ tự (số nhỏ đứng trước)',
  },
  testimonial: {
    customerName: 'Tên khách',
    customerDetail: 'Ghi chú sau tên, ví dụ: chụp ảnh cưới',
    quote: 'Nội dung nhận xét',
    photo: 'Ảnh khách',
    service: 'Dịch vụ',
    consentGiven: 'Khách đã đồng ý cho đăng (bật thì mới hiện trên web)',
    order: 'Thứ tự (số nhỏ đứng trước)',
  },
  faq: {
    question: 'Câu hỏi',
    answer: 'Trả lời',
    service: 'Thuộc dịch vụ',
    showOnSite: 'Hiện trên website',
    useInChatbot: 'Cho chatbot dùng để trả lời',
    order: 'Thứ tự (số nhỏ đứng trước)',
  },
  lead: {
    name: 'Tên khách',
    phone: 'Điện thoại hoặc Zalo',
    service: 'Dịch vụ quan tâm',
    details: 'Chi tiết',
    message: 'Lời nhắn',
    page: 'Gửi từ trang',
    channel: 'Gửi qua',
    consentedAt: 'Đồng ý cho liên hệ lúc',
    progress: 'Tình trạng',
    note: 'Ghi chú của bạn',
  },
};

const COMPONENTS: Record<string, Record<string, string>> = {
  'home.slide': {
    image: 'Ảnh ngang',
    title: 'Tiêu đề (xuống dòng được)',
    text: 'Mô tả ngắn',
    primaryLabel: 'Chữ trên nút chính',
    primaryUrl: 'Link nút chính, ví dụ: /lien-he',
    secondaryLabel: 'Chữ trên nút phụ',
    secondaryUrl: 'Link nút phụ',
  },
  'home.story': { heading: 'Tiêu đề', body: 'Nội dung', image: 'Ảnh dọc' },
  'course.intake': { startDate: 'Ngày khai giảng', schedule: 'Buổi học, ví dụ: Tối thứ 3, 5', format: 'Hình thức' },
};

const withPrefix = (prefix: string, fields: Record<string, string>) =>
  Object.entries(fields).flatMap(([field, label]) => [
    [`${prefix}.${field}`, label],
    [`${prefix}.${field}En`, `Tiếng Anh: ${label}`],
  ]);

export const labels: Record<string, string> = Object.fromEntries([
  ...Object.entries(TYPES).flatMap(([name, fields]) =>
    withPrefix(`content-manager.content-types.api::${name}.${name}`, fields)
  ),
  ...Object.entries(COMPONENTS).flatMap(([uid, fields]) => withPrefix(`content-manager.components.${uid}`, fields)),
]);

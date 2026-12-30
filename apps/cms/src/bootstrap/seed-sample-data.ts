import type { Core } from '@strapi/strapi';

import { SAMPLE_PHOTO_NOTICE, uploadSampleImages, type SampleImage } from './sample-images';

const DAY_MS = 24 * 60 * 60 * 1000;
const inDays = (days: number) => new Date(Date.now() + days * DAY_MS).toISOString().slice(0, 10);

/**
 * Fills an empty development database with clearly marked sample content.
 * Runs once: deleting the samples in the admin does not bring them back.
 */
export async function seedSampleData(strapi: Core.Strapi) {
  if (process.env.SEED_SAMPLE_DATA !== 'true') return;

  const store = strapi.store({ type: 'core', name: 'sample-data' });
  if (await store.get({ key: 'seeded' })) return;
  if ((await strapi.documents('api::photo-category.photo-category').count({})) > 0) return;

  strapi.log.info('Adding sample content.');

  // First, so the drawings are never shown as real photos, even if the rest is interrupted.
  const settings = await strapi.documents('api::site-setting.site-setting').findFirst();
  if (settings) {
    await strapi
      .documents('api::site-setting.site-setting')
      .update({ documentId: settings.documentId, data: { photoNotice: SAMPLE_PHOTO_NOTICE } });
  }

  const image = await uploadSampleImages(strapi);

  const createCategory = (data: {
    order: number;
    name: string;
    slug: string;
    cover: number;
    summary?: string;
    intro?: string;
    isMain?: boolean;
  }) => strapi.documents('api::photo-category.photo-category').create({ data });
  const wedding = await createCategory({
    order: 1,
    name: 'Ảnh cưới',
    slug: 'cuoi',
    cover: image('cuoi-rung-thong'),
    summary: 'Ngoại cảnh, studio, ngày cưới',
    intro:
      'Chụp ngoại cảnh, trong studio hoặc ngay trong ngày cưới. Chưa quen đứng trước ống kính cũng không sao, HDMI gợi ý dáng để hai bạn thấy thoải mái.',
    isMain: true,
  });
  const yearbook = await createCategory({
    order: 2,
    name: 'Kỷ yếu',
    slug: 'ky-yeu',
    cover: image('ky-yeu-ba-ban'),
    summary: 'Lớp, nhóm, cá nhân',
    intro:
      'Chụp cho cả lớp, nhóm bạn thân hoặc từng người. Lớp cứ kể ý tưởng, trang phục và nơi muốn chụp, HDMI cùng lên kịch bản cho buổi chụp thật vui.',
    isMain: true,
  });
  const couple = await createCategory({
    order: 3,
    name: 'Cặp đôi',
    slug: 'cap-doi',
    cover: image('cap-doi-pho-co'),
    summary: 'Hẹn hò, kỷ niệm, cầu hôn',
    intro:
      'Một buổi hẹn hò, một ngày kỷ niệm hay lời cầu hôn bất ngờ. Hai bạn cứ dạo chơi, trò chuyện như mọi ngày, HDMI ghi lại những khoảnh khắc tự nhiên.',
    isMain: true,
  });
  const family = await createCategory({
    order: 4,
    name: 'Gia đình',
    slug: 'gia-dinh',
    cover: image('gia-dinh-dao-choi'),
    summary: 'Tại nhà hoặc ngoài trời',
    intro:
      'Chụp tại nhà hoặc ngoài trời, từ gia đình nhỏ đến đông đủ ông bà, con cháu. Các bé cứ chơi thoải mái, HDMI đợi đúng lúc cả nhà cùng cười.',
    isMain: true,
  });
  await createCategory({ order: 5, name: 'Mẹ bầu và bé', slug: 'me-bau-va-be', cover: image('me-bau-va-be') });
  await createCategory({ order: 6, name: 'Chân dung, hồ sơ', slug: 'chan-dung', cover: image('chan-dung') });
  await createCategory({ order: 7, name: 'Sự kiện', slug: 'su-kien', cover: image('su-kien') });
  await createCategory({ order: 8, name: 'Sản phẩm, thương hiệu', slug: 'san-pham', cover: image('san-pham') });

  const albums: { name: string; slug: string; category: { documentId: string }; photos: SampleImage[]; featured?: boolean }[] = [
    {
      name: 'Bộ ảnh cưới mẫu 1',
      slug: 'bo-anh-cuoi-mau-1',
      category: wedding,
      photos: ['cuoi-khieu-vu', 'cuoi-binh-minh', 'cuoi-cong-hoa', 'cuoi-rung-thong', 'cuoi-xe-dap'],
      featured: true,
    },
    {
      name: 'Lớp mẫu, trường mẫu',
      slug: 'ky-yeu-mau-1',
      category: yearbook,
      photos: ['ky-yeu-san-truong', 'ky-yeu-lop-hoc', 'ky-yeu-ba-ban'],
    },
    {
      name: 'Gia đình mẫu',
      slug: 'gia-dinh-mau-1',
      category: family,
      photos: ['gia-dinh-picnic', 'gia-dinh-dao-choi', 'gia-dinh-o-nha'],
    },
    {
      name: 'Bộ ảnh cặp đôi mẫu',
      slug: 'cap-doi-mau-1',
      category: couple,
      photos: ['cap-doi-mua', 'cap-doi-bong-bay', 'cap-doi-pho-co'],
    },
    {
      name: 'Nhóm bạn mẫu',
      slug: 'ky-yeu-mau-2',
      category: yearbook,
      photos: ['ky-yeu-tung-mu', 'ky-yeu-ba-ban', 'ky-yeu-san-truong'],
    },
    {
      name: 'Bộ ảnh cưới mẫu 2',
      slug: 'bo-anh-cuoi-mau-2',
      category: wedding,
      photos: ['cuoi-ao-dai', 'cuoi-bien', 'cuoi-cong-hoa'],
    },
  ];
  for (const { category, photos, ...album } of albums) {
    await strapi.documents('api::album.album').create({
      status: 'published',
      data: {
        ...album,
        category: category.documentId,
        cover: image(photos[0]),
        photos: photos.map(image),
        location: 'Tranh minh họa',
        story: 'Nội dung mẫu. Khi có ảnh của bạn, viết hai, ba câu kể về khách và buổi chụp.',
      },
    });
  }

  const packages = [
    { name: 'Gói mẫu cơ bản', price: 3_000_000, benefits: 'Thời gian chụp\nSố ảnh chỉnh sửa\nSố địa điểm' },
    {
      name: 'Gói mẫu đầy đủ',
      price: 7_000_000,
      isStartingPrice: true,
      highlighted: true,
      benefits: 'Thời gian chụp\nSố ảnh chỉnh sửa\nSố địa điểm\nTrang phục, trang điểm',
    },
    { name: 'Theo yêu cầu', benefits: 'Lớp đông, chụp xa\nQuay phim kèm chụp ảnh\nIn album, ảnh khổ lớn' },
  ];
  for (const [order, data] of packages.entries()) {
    await strapi.documents('api::photo-package.photo-package').create({ data: { ...data, order } });
  }

  const courses = [
    {
      name: 'AI cho người mới',
      slug: 'ai-cho-nguoi-moi',
      audience: 'Chưa từng dùng AI',
      summary: 'Dùng trợ lý AI để viết, tìm hiểu và sắp xếp công việc hằng ngày.',
      outcome: 'Tự viết được yêu cầu rõ ràng, kiểm tra lại câu trả lời và dùng AI cho việc hằng ngày.',
      sessions: 'Làm quen và đặt câu hỏi\nViết, tóm tắt, dịch\nKiểm tra thông tin, bảo mật dữ liệu\nBài tập trên việc của bạn',
      fee: 1_000_000,
      intakes: [{ startDate: inDays(21), schedule: 'Tối thứ 3, 5', format: 'Trực tuyến' as const }],
    },
    {
      name: 'AI cho công việc văn phòng',
      slug: 'ai-van-phong',
      audience: 'Nhân viên, chủ cửa hàng',
      summary: 'Báo cáo, bảng tính, thuyết trình và tự động hóa việc lặp lại.',
      fee: 2_000_000,
      intakes: [{ startDate: inDays(35), schedule: 'Sáng thứ 7', format: 'Trực tiếp' as const }],
    },
    {
      name: 'Lập trình cùng AI',
      slug: 'lap-trinh-cung-ai',
      audience: 'Sinh viên, người chuyển nghề',
      summary: 'Tự làm một website hoặc công cụ nhỏ, có người kèm.',
      intakes: [],
    },
  ];
  for (const [order, data] of courses.entries()) {
    await strapi.documents('api::course.course').create({ status: 'published', data: { ...data, order } });
  }

  const createService = (order: number, name: string, summary: string) =>
    strapi.documents('api::software-service.software-service').create({ data: { name, summary, order } });
  const website = await createService(1, 'Website, landing page', 'Giới thiệu dịch vụ, nhận đặt lịch, tự sửa nội dung.');
  const management = await createService(2, 'Phần mềm quản lý', 'Đơn hàng, lịch hẹn, khách hàng, báo cáo.');
  const chatbot = await createService(3, 'Chatbot, tích hợp AI', 'Trả lời khách trên website bằng dữ liệu của bạn.');

  const projects: { name: string; service: { documentId: string }; cover: SampleImage; featured?: boolean; duration?: string }[] = [
    { name: 'Dự án mẫu nổi bật', service: management, cover: 'man-hinh-quan-ly', featured: true, duration: '6 tuần (mẫu)' },
    { name: 'Dự án mẫu 2', service: website, cover: 'man-hinh-website' },
    { name: 'Chatbot của website này', service: chatbot, cover: 'man-hinh-chatbot' },
  ];
  for (const [order, { service, cover, ...data }] of projects.entries()) {
    await strapi.documents('api::project.project').create({
      status: 'published',
      data: {
        ...data,
        service: service.documentId,
        cover: image(cover),
        problem: 'Nội dung mẫu: khách gặp vấn đề gì.',
        solution: 'Nội dung mẫu: đã làm gì.',
        result: 'Nội dung mẫu: kết quả đo được sau khi dùng.',
        order,
      },
    });
  }

  const testimonials = [
    { customerName: 'Khách mẫu 1', customerDetail: 'chụp ảnh cưới', service: 'Chụp ảnh' as const },
    { customerName: 'Học viên mẫu', customerDetail: 'khóa AI cho người mới', service: 'Khóa học AI' as const },
    { customerName: 'Khách mẫu 2', customerDetail: 'phần mềm quản lý', service: 'Phần mềm' as const },
  ];
  for (const [order, data] of testimonials.entries()) {
    await strapi.documents('api::testimonial.testimonial').create({
      data: { ...data, quote: 'Nhận xét mẫu. Thay bằng lời thật của khách, hai đến ba câu.', consentGiven: true, order },
    });
  }

  const faqs = [
    ['Trời mưa thì sao?', 'Chụp ảnh'],
    ['Bao lâu thì nhận được ảnh?', 'Chụp ảnh'],
    ['Có nhận chụp ở tỉnh khác không?', 'Chụp ảnh'],
    ['Không biết lập trình có học được không?', 'Khóa học AI'],
    ['Sau khi bàn giao có được hỗ trợ không?', 'Phần mềm'],
  ] as const;
  for (const [order, [question, service]] of faqs.entries()) {
    await strapi.documents('api::faq.faq').create({
      data: {
        question,
        service,
        answer: 'Câu trả lời mẫu, cần bạn viết lại.',
        // The chatbot must never repeat placeholder answers to a visitor.
        useInChatbot: false,
        order,
      },
    });
  }

  await strapi.documents('api::homepage.homepage').create({
    data: {
      heroSlides: [
        {
          image: image('cuoi-binh-minh'),
          title: 'Chụp ảnh cưới, kỷ yếu.\nDạy AI. Làm phần mềm.',
          text: 'Xem bộ ảnh, lịch khai giảng và các dự án, rồi chọn cách liên hệ tiện nhất.',
          primaryLabel: 'Đặt lịch chụp',
          primaryUrl: '/lien-he',
          secondaryLabel: 'Xem bộ ảnh',
          secondaryUrl: '/chup-anh',
        },
        {
          image: image('ky-yeu-san-truong'),
          title: 'Kỷ yếu của lớp bạn',
          text: 'Chụp tại trường, ngoại cảnh hoặc theo chủ đề lớp chọn.',
          primaryLabel: 'Xem ảnh kỷ yếu',
          primaryUrl: '/chup-anh?loai=ky-yeu',
        },
        {
          image: image('hoc-ai'),
          title: 'Học dùng AI vào việc thật',
          text: 'Khóa cho người mới, dân văn phòng và người muốn lập trình.',
          primaryLabel: 'Xem lịch khai giảng',
          primaryUrl: '/khoa-hoc-ai#lich',
        },
        {
          image: image('phan-mem'),
          title: 'Phần mềm theo cách bạn làm việc',
          text: 'Website, phần mềm quản lý và chatbot cho cửa hàng, công ty nhỏ.',
          primaryLabel: 'Xem dự án',
          primaryUrl: '/phan-mem',
        },
      ],
      greeting: 'Xin chào!',
      stories: [
        {
          heading: 'Mình là [Tên bạn]',
          body: 'Nội dung mẫu. Viết hai, ba câu giới thiệu: bạn làm nghề này từ khi nào, vì sao vừa cầm máy ảnh vừa viết phần mềm.\n\nThêm một chi tiết đời thường để khách thấy gần gũi trước khi gặp.',
          image: image('nhiep-anh'),
        },
        {
          heading: 'Phong cách',
          body: 'Nội dung mẫu. Mô tả ảnh của bạn trông thế nào: màu, ánh sáng, tạo dáng hay bắt khoảnh khắc.\n\nKhách hợp với bạn là ai, và một buổi chụp với bạn diễn ra ra sao.',
          image: image('ky-uc'),
        },
      ],
      photoTagline: 'giữ lại những ngày chỉ có một lần',
      courseIntro: 'Lớp nhỏ, thực hành trên việc bạn đang làm.',
      photoStrip: [image('cuoi-xe-dap'), image('cap-doi-bong-bay'), image('ky-yeu-tung-mu'), image('gia-dinh-picnic')],
    },
  });

  await store.set({ key: 'seeded', value: true });
  strapi.log.info('Sample content added.');
}

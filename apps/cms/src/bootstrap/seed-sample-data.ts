import { stat } from 'node:fs/promises';
import path from 'node:path';

import type { Core } from '@strapi/strapi';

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
  const image = await uploadSampleImages(strapi);

  const createCategory = (order: number, name: string, slug: string, summary: string, cover: number, isMain = false) =>
    strapi
      .documents('api::photo-category.photo-category')
      .create({ data: { name, slug, summary, cover, isMain, order } });
  const wedding = await createCategory(1, 'Ảnh cưới', 'cuoi', 'Ngoại cảnh, studio, ngày cưới', image('hoang-hon-doc'), true);
  const yearbook = await createCategory(2, 'Kỷ yếu', 'ky-yeu', 'Lớp, nhóm, cá nhân', image('doi-xanh-doc'), true);
  const couple = await createCategory(3, 'Cặp đôi', 'cap-doi', 'Hẹn hò, kỷ niệm, cầu hôn', image('hong-dat-doc'), true);
  const family = await createCategory(4, 'Gia đình', 'gia-dinh', 'Tại nhà hoặc ngoài trời', image('cat-vang-doc'), true);
  await createCategory(5, 'Mẹ bầu và bé', 'me-bau-va-be', '', image('hong-dat-ngang'));
  await createCategory(6, 'Chân dung, hồ sơ', 'chan-dung', '', image('chieu-tim-ngang'));
  await createCategory(7, 'Sự kiện', 'su-kien', '', image('xanh-reu-ngang'));
  await createCategory(8, 'Sản phẩm, thương hiệu', 'san-pham', '', image('cat-vang-ngang'));

  const albums = [
    { name: 'Bộ ảnh cưới mẫu 1', slug: 'bo-anh-cuoi-mau-1', category: wedding, cover: 'hoang-hon-doc', featured: true },
    { name: 'Lớp mẫu, trường mẫu', slug: 'ky-yeu-mau-1', category: yearbook, cover: 'doi-xanh-ngang' },
    { name: 'Gia đình mẫu', slug: 'gia-dinh-mau-1', category: family, cover: 'cat-vang-ngang' },
    { name: 'Bộ ảnh cặp đôi mẫu', slug: 'cap-doi-mau-1', category: couple, cover: 'hong-dat-doc' },
    { name: 'Nhóm bạn mẫu', slug: 'ky-yeu-mau-2', category: yearbook, cover: 'chieu-tim-doc' },
    { name: 'Bộ ảnh cưới mẫu 2', slug: 'bo-anh-cuoi-mau-2', category: wedding, cover: 'xanh-reu-ngang' },
  ];
  for (const [index, { category, cover, ...album }] of albums.entries()) {
    await strapi.documents('api::album.album').create({
      status: 'published',
      data: {
        ...album,
        category: category.documentId,
        cover: image(cover),
        photos: ['hoang-hon-ngang', 'hong-dat-doc', 'cat-vang-doc', 'doi-xanh-doc', 'chieu-tim-ngang', 'xanh-reu-ngang'].map(image),
        location: 'Địa điểm mẫu',
        shotAt: inDays(-30 * (index + 1)),
        story: 'Nội dung mẫu. Viết hai, ba câu kể về khách và buổi chụp.',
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

  const projects = [
    { name: 'Dự án mẫu nổi bật', service: management, cover: 'xanh-reu-ngang', featured: true, duration: '6 tuần (mẫu)' },
    { name: 'Dự án mẫu 2', service: website, cover: 'chieu-tim-ngang' },
    { name: 'Chatbot của website này', service: chatbot, cover: 'doi-xanh-ngang' },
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
          image: image('hoang-hon-ngang'),
          title: 'Chụp ảnh cưới, kỷ yếu.\nDạy AI. Làm phần mềm.',
          text: 'Xem ảnh đã chụp, lịch khai giảng và các dự án đã làm, rồi chọn cách liên hệ tiện nhất.',
          primaryLabel: 'Đặt lịch chụp',
          primaryUrl: '/lien-he',
          secondaryLabel: 'Xem bộ ảnh',
          secondaryUrl: '/chup-anh',
        },
        {
          image: image('doi-xanh-ngang'),
          title: 'Kỷ yếu của lớp bạn',
          text: 'Chụp tại trường, ngoại cảnh hoặc theo chủ đề lớp chọn.',
          primaryLabel: 'Xem ảnh kỷ yếu',
          primaryUrl: '/chup-anh?loai=ky-yeu',
        },
        {
          image: image('chieu-tim-ngang'),
          title: 'Học dùng AI vào việc thật',
          text: 'Khóa cho người mới, dân văn phòng và người muốn lập trình.',
          primaryLabel: 'Xem lịch khai giảng',
          primaryUrl: '/khoa-hoc-ai#lich',
        },
        {
          image: image('xanh-reu-ngang'),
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
          image: image('cat-vang-doc'),
        },
        {
          heading: 'Phong cách',
          body: 'Nội dung mẫu. Mô tả ảnh của bạn trông thế nào: màu, ánh sáng, tạo dáng hay bắt khoảnh khắc.\n\nKhách hợp với bạn là ai, và một buổi chụp với bạn diễn ra ra sao.',
          image: image('doi-xanh-doc'),
        },
      ],
      photoTagline: 'giữ lại những ngày chỉ có một lần',
      courseIntro: 'Lớp nhỏ, thực hành trên việc bạn đang làm.',
      photoStrip: ['hoang-hon-ngang', 'doi-xanh-ngang', 'hong-dat-ngang', 'cat-vang-ngang'].map(image),
    },
  });

  await store.set({ key: 'seeded', value: true });
  strapi.log.info('Sample content added.');
}

/** Uploads the bundled placeholders and returns a lookup from file name to media id. */
async function uploadSampleImages(strapi: Core.Strapi) {
  const folder = path.join(strapi.dirs.app.root, 'src/bootstrap/sample-images');
  const names = ['hoang-hon', 'doi-xanh', 'chieu-tim', 'cat-vang', 'hong-dat', 'xanh-reu'].flatMap((scene) => [
    `${scene}-ngang`,
    `${scene}-doc`,
  ]);

  const ids = new Map<string, number>();
  for (const name of names) {
    const filepath = path.join(folder, `${name}.jpg`);
    const { size } = await stat(filepath);
    const [file] = await strapi
      .plugin('upload')
      .service('upload')
      .upload({
        data: { fileInfo: { name: `mau-${name}.jpg`, alternativeText: 'Ảnh mẫu' } },
        files: { filepath, originalFilename: `mau-${name}.jpg`, mimetype: 'image/jpeg', size },
      });
    ids.set(name, file.id);
  }

  return (name: string) => {
    const id = ids.get(name);
    if (id === undefined) throw new Error(`Unknown sample image "${name}"`);
    return id;
  };
}

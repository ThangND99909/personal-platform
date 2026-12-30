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
      .update({ documentId: settings.documentId, data: SAMPLE_PHOTO_NOTICE });
  }

  const image = await uploadSampleImages(strapi);

  const createCategory = (data: {
    order: number;
    name: string;
    nameEn: string;
    slug: string;
    cover: number;
    summary?: string;
    summaryEn?: string;
    intro?: string;
    introEn?: string;
    isMain?: boolean;
  }) => strapi.documents('api::photo-category.photo-category').create({ data });
  const wedding = await createCategory({
    order: 1,
    name: 'Ảnh cưới',
    nameEn: 'Weddings',
    slug: 'cuoi',
    cover: image('cuoi-rung-thong'),
    summary: 'Ngoại cảnh, studio, ngày cưới',
    summaryEn: 'Outdoors, studio, wedding day',
    intro:
      'Chụp ngoại cảnh, trong studio hoặc ngay trong ngày cưới. Chưa quen đứng trước ống kính cũng không sao, HDMI gợi ý dáng để hai bạn thấy thoải mái.',
    introEn: 'Outdoors, in the studio or on the wedding day itself. Not used to a camera? HDMI suggests poses, so you both feel at ease.',
    isMain: true,
  });
  const yearbook = await createCategory({
    order: 2,
    name: 'Kỷ yếu',
    nameEn: 'Yearbooks',
    slug: 'ky-yeu',
    cover: image('ky-yeu-ba-ban'),
    summary: 'Lớp, nhóm, cá nhân',
    summaryEn: 'Classes, groups, individuals',
    intro:
      'Chụp cho cả lớp, nhóm bạn thân hoặc từng người. Lớp cứ kể ý tưởng, trang phục và nơi muốn chụp, HDMI cùng lên kịch bản cho buổi chụp thật vui.',
    introEn: 'For a whole class, a group of friends or one person. Tell HDMI your idea, outfits and favourite place, and plan a fun shoot together.',
    isMain: true,
  });
  const couple = await createCategory({
    order: 3,
    name: 'Cặp đôi',
    nameEn: 'Couples',
    slug: 'cap-doi',
    cover: image('cap-doi-pho-co'),
    summary: 'Hẹn hò, kỷ niệm, cầu hôn',
    summaryEn: 'Dates, anniversaries, proposals',
    intro:
      'Một buổi hẹn hò, một ngày kỷ niệm hay lời cầu hôn bất ngờ. Hai bạn cứ dạo chơi, trò chuyện như mọi ngày, HDMI ghi lại những khoảnh khắc tự nhiên.',
    introEn: 'A date, an anniversary or a surprise proposal. Walk and talk as you always do, and HDMI captures the natural moments.',
    isMain: true,
  });
  const family = await createCategory({
    order: 4,
    name: 'Gia đình',
    nameEn: 'Families',
    slug: 'gia-dinh',
    cover: image('gia-dinh-dao-choi'),
    summary: 'Tại nhà hoặc ngoài trời',
    summaryEn: 'At home or outdoors',
    intro:
      'Chụp tại nhà hoặc ngoài trời, từ gia đình nhỏ đến đông đủ ông bà, con cháu. Các bé cứ chơi thoải mái, HDMI đợi đúng lúc cả nhà cùng cười.',
    introEn: 'At home or outdoors, from a small family to all the generations. Children can simply play while HDMI waits for the moment everyone laughs.',
    isMain: true,
  });
  await createCategory({ order: 5, name: 'Mẹ bầu và bé', nameEn: 'Maternity and babies', slug: 'me-bau-va-be', cover: image('me-bau-va-be') });
  await createCategory({ order: 6, name: 'Chân dung, hồ sơ', nameEn: 'Portraits, profiles', slug: 'chan-dung', cover: image('chan-dung') });
  await createCategory({ order: 7, name: 'Sự kiện', nameEn: 'Events', slug: 'su-kien', cover: image('su-kien') });
  await createCategory({ order: 8, name: 'Sản phẩm, thương hiệu', nameEn: 'Products, brands', slug: 'san-pham', cover: image('san-pham') });

  const albums: { name: string; nameEn: string; slug: string; category: { documentId: string }; photos: SampleImage[]; featured?: boolean }[] = [
    {
      name: 'Bộ ảnh cưới mẫu 1',
      nameEn: 'Sample wedding 1',
      slug: 'bo-anh-cuoi-mau-1',
      category: wedding,
      photos: ['cuoi-khieu-vu', 'cuoi-binh-minh', 'cuoi-cong-hoa', 'cuoi-rung-thong', 'cuoi-xe-dap'],
      featured: true,
    },
    {
      name: 'Lớp mẫu, trường mẫu',
      nameEn: 'Sample class, sample school',
      slug: 'ky-yeu-mau-1',
      category: yearbook,
      photos: ['ky-yeu-san-truong', 'ky-yeu-lop-hoc', 'ky-yeu-ba-ban'],
    },
    {
      name: 'Gia đình mẫu',
      nameEn: 'Sample family',
      slug: 'gia-dinh-mau-1',
      category: family,
      photos: ['gia-dinh-picnic', 'gia-dinh-dao-choi', 'gia-dinh-o-nha'],
    },
    {
      name: 'Bộ ảnh cặp đôi mẫu',
      nameEn: 'Sample couple',
      slug: 'cap-doi-mau-1',
      category: couple,
      photos: ['cap-doi-mua', 'cap-doi-bong-bay', 'cap-doi-pho-co'],
    },
    {
      name: 'Nhóm bạn mẫu',
      nameEn: 'Sample group of friends',
      slug: 'ky-yeu-mau-2',
      category: yearbook,
      photos: ['ky-yeu-tung-mu', 'ky-yeu-ba-ban', 'ky-yeu-san-truong'],
    },
    {
      name: 'Bộ ảnh cưới mẫu 2',
      nameEn: 'Sample wedding 2',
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
        locationEn: 'Illustration',
        story: 'Nội dung mẫu. Khi có ảnh của bạn, viết hai, ba câu kể về khách và buổi chụp.',
        storyEn: 'Sample content. When you have your own photos, write two or three sentences about the clients and the shoot.',
      },
    });
  }

  const packages = [
    {
      name: 'Gói mẫu cơ bản',
      nameEn: 'Basic package',
      price: 3_000_000,
      benefits: 'Thời gian chụp\nSố ảnh chỉnh sửa\nSố địa điểm',
      benefitsEn: 'Length of the shoot\nNumber of edited photos\nNumber of places',
    },
    {
      name: 'Gói mẫu đầy đủ',
      nameEn: 'Full package',
      price: 7_000_000,
      isStartingPrice: true,
      highlighted: true,
      benefits: 'Thời gian chụp\nSố ảnh chỉnh sửa\nSố địa điểm\nTrang phục, trang điểm',
      benefitsEn: 'Length of the shoot\nNumber of edited photos\nNumber of places\nOutfits, make-up',
    },
    {
      name: 'Theo yêu cầu',
      nameEn: 'On request',
      benefits: 'Lớp đông, chụp xa\nQuay phim kèm chụp ảnh\nIn album, ảnh khổ lớn',
      benefitsEn: 'Large classes, distant places\nVideo as well as photos\nPrinted albums, large prints',
    },
  ];
  for (const [order, data] of packages.entries()) {
    await strapi.documents('api::photo-package.photo-package').create({ data: { ...data, order } });
  }

  const courses = [
    {
      name: 'AI cho người mới',
      nameEn: 'AI for beginners',
      slug: 'ai-cho-nguoi-moi',
      audience: 'Chưa từng dùng AI',
      audienceEn: 'People who have never used AI',
      summary: 'Dùng trợ lý AI để viết, tìm hiểu và sắp xếp công việc hằng ngày.',
      summaryEn: 'Use an AI assistant to write, find things out and organise everyday work.',
      outcome: 'Tự viết được yêu cầu rõ ràng, kiểm tra lại câu trả lời và dùng AI cho việc hằng ngày.',
      outcomeEn: 'You can write clear requests, check the answers and use AI in your everyday work.',
      sessions: 'Làm quen và đặt câu hỏi\nViết, tóm tắt, dịch\nKiểm tra thông tin, bảo mật dữ liệu\nBài tập trên việc của bạn',
      sessionsEn: 'First steps and asking questions\nWriting, summarising, translating\nChecking facts, protecting data\nAn exercise on your own work',
      fee: 1_000_000,
      intakes: [{ startDate: inDays(21), schedule: 'Tối thứ 3, 5', scheduleEn: 'Tue and Thu evenings', format: 'Trực tuyến' as const }],
    },
    {
      name: 'AI cho công việc văn phòng',
      nameEn: 'AI for office work',
      slug: 'ai-van-phong',
      audience: 'Nhân viên, chủ cửa hàng',
      audienceEn: 'Office staff, shop owners',
      summary: 'Báo cáo, bảng tính, thuyết trình và tự động hóa việc lặp lại.',
      summaryEn: 'Reports, spreadsheets, presentations and automating repeated tasks.',
      fee: 2_000_000,
      intakes: [{ startDate: inDays(35), schedule: 'Sáng thứ 7', scheduleEn: 'Saturday mornings', format: 'Trực tiếp' as const }],
    },
    {
      name: 'Lập trình cùng AI',
      nameEn: 'Coding with AI',
      slug: 'lap-trinh-cung-ai',
      audience: 'Sinh viên, người chuyển nghề',
      audienceEn: 'Students, career changers',
      summary: 'Tự làm một website hoặc công cụ nhỏ, có người kèm.',
      summaryEn: 'Build a website or a small tool yourself, with someone to guide you.',
      intakes: [],
    },
  ];
  for (const [order, data] of courses.entries()) {
    await strapi.documents('api::course.course').create({ status: 'published', data: { ...data, order } });
  }

  const createService = (data: { order: number; name: string; nameEn: string; summary: string; summaryEn: string }) =>
    strapi.documents('api::software-service.software-service').create({ data });
  const website = await createService({
    order: 1,
    name: 'Website, landing page',
    nameEn: 'Websites, landing pages',
    summary: 'Giới thiệu dịch vụ, nhận đặt lịch, tự sửa nội dung.',
    summaryEn: 'Present your services, take bookings, edit the content yourself.',
  });
  const management = await createService({
    order: 2,
    name: 'Phần mềm quản lý',
    nameEn: 'Management software',
    summary: 'Đơn hàng, lịch hẹn, khách hàng, báo cáo.',
    summaryEn: 'Orders, appointments, customers, reports.',
  });
  const chatbot = await createService({
    order: 3,
    name: 'Chatbot, tích hợp AI',
    nameEn: 'Chatbots, AI integration',
    summary: 'Trả lời khách trên website bằng dữ liệu của bạn.',
    summaryEn: 'Answers visitors on your website from your own data.',
  });

  const projects: {
    name: string;
    nameEn: string;
    service: { documentId: string };
    cover: SampleImage;
    featured?: boolean;
    duration?: string;
    durationEn?: string;
  }[] = [
    {
      name: 'Dự án mẫu nổi bật',
      nameEn: 'Featured sample project',
      service: management,
      cover: 'man-hinh-quan-ly',
      featured: true,
      duration: '6 tuần (mẫu)',
      durationEn: '6 weeks (sample)',
    },
    { name: 'Dự án mẫu 2', nameEn: 'Sample project 2', service: website, cover: 'man-hinh-website' },
    { name: 'Chatbot của website này', nameEn: 'The chatbot of this website', service: chatbot, cover: 'man-hinh-chatbot' },
  ];
  for (const [order, { service, cover, ...data }] of projects.entries()) {
    await strapi.documents('api::project.project').create({
      status: 'published',
      data: {
        ...data,
        service: service.documentId,
        cover: image(cover),
        problem: 'Nội dung mẫu: khách gặp vấn đề gì.',
        problemEn: 'Sample content: the problem the client had.',
        solution: 'Nội dung mẫu: đã làm gì.',
        solutionEn: 'Sample content: what was built.',
        result: 'Nội dung mẫu: kết quả đo được sau khi dùng.',
        resultEn: 'Sample content: the measured result.',
        order,
      },
    });
  }

  const testimonials = [
    { customerName: 'Khách mẫu 1', customerDetail: 'chụp ảnh cưới', customerDetailEn: 'wedding photos', service: 'Chụp ảnh' as const },
    { customerName: 'Học viên mẫu', customerDetail: 'khóa AI cho người mới', customerDetailEn: 'AI for beginners', service: 'Khóa học AI' as const },
    { customerName: 'Khách mẫu 2', customerDetail: 'phần mềm quản lý', customerDetailEn: 'management software', service: 'Phần mềm' as const },
  ];
  for (const [order, data] of testimonials.entries()) {
    await strapi.documents('api::testimonial.testimonial').create({
      data: {
        ...data,
        quote: 'Nhận xét mẫu. Thay bằng lời thật của khách, hai đến ba câu.',
        quoteEn: 'Sample review. Replace it with the real words of a client, two or three sentences.',
        consentGiven: true,
        order,
      },
    });
  }

  const faqs = [
    ['Trời mưa thì sao?', 'What if it rains?', 'Chụp ảnh'],
    ['Bao lâu thì nhận được ảnh?', 'How long until I get the photos?', 'Chụp ảnh'],
    ['Có nhận chụp ở tỉnh khác không?', 'Do you take photos in other provinces?', 'Chụp ảnh'],
    ['Không biết lập trình có học được không?', 'Can I join if I cannot program?', 'Khóa học AI'],
    ['Sau khi bàn giao có được hỗ trợ không?', 'Is there support after the handover?', 'Phần mềm'],
  ] as const;
  for (const [order, [question, questionEn, service]] of faqs.entries()) {
    await strapi.documents('api::faq.faq').create({
      data: {
        question,
        questionEn,
        service,
        answer: 'Câu trả lời mẫu, cần bạn viết lại.',
        answerEn: 'Sample answer. Please write your own.',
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
          titleEn: 'Weddings and yearbooks.\nAI courses. Software.',
          text: 'Xem bộ ảnh, lịch khai giảng và các dự án, rồi chọn cách liên hệ tiện nhất.',
          textEn: 'See the albums, course dates and projects, then get in touch the way you prefer.',
          primaryLabel: 'Đặt lịch chụp',
          primaryLabelEn: 'Book a shoot',
          primaryUrl: '/lien-he',
          secondaryLabel: 'Xem bộ ảnh',
          secondaryLabelEn: 'See the albums',
          secondaryUrl: '/chup-anh',
        },
        {
          image: image('ky-yeu-san-truong'),
          title: 'Kỷ yếu của lớp bạn',
          titleEn: 'The yearbook of your class',
          text: 'Chụp tại trường, ngoại cảnh hoặc theo chủ đề lớp chọn.',
          textEn: 'At school, outdoors or on a theme your class chooses.',
          primaryLabel: 'Xem ảnh kỷ yếu',
          primaryLabelEn: 'See yearbook photos',
          primaryUrl: '/chup-anh?loai=ky-yeu',
        },
        {
          image: image('hoc-ai'),
          title: 'Học dùng AI vào việc thật',
          titleEn: 'Learn to use AI for real work',
          text: 'Khóa cho người mới, dân văn phòng và người muốn lập trình.',
          textEn: 'Courses for beginners, office staff and people who want to code.',
          primaryLabel: 'Xem lịch khai giảng',
          primaryLabelEn: 'See course dates',
          primaryUrl: '/khoa-hoc-ai#lich',
        },
        {
          image: image('phan-mem'),
          title: 'Phần mềm theo cách bạn làm việc',
          titleEn: 'Software that fits the way you work',
          text: 'Website, phần mềm quản lý và chatbot cho cửa hàng, công ty nhỏ.',
          textEn: 'Websites, management software and chatbots for shops and small companies.',
          primaryLabel: 'Xem dự án',
          primaryLabelEn: 'See projects',
          primaryUrl: '/phan-mem',
        },
      ],
      greeting: 'Xin chào!',
      greetingEn: 'Hello!',
      stories: [
        {
          heading: 'Mình là [Tên bạn]',
          headingEn: 'I am [Your name]',
          body: 'Nội dung mẫu. Viết hai, ba câu giới thiệu: bạn làm nghề này từ khi nào, vì sao vừa cầm máy ảnh vừa viết phần mềm.\n\nThêm một chi tiết đời thường để khách thấy gần gũi trước khi gặp.',
          bodyEn: 'Sample content. Introduce yourself in two or three sentences: when you started, and why you both take photos and write software.\n\nAdd one everyday detail, so clients feel they know you before you meet.',
          image: image('nhiep-anh'),
        },
        {
          heading: 'Phong cách',
          headingEn: 'Style',
          body: 'Nội dung mẫu. Mô tả ảnh của bạn trông thế nào: màu, ánh sáng, tạo dáng hay bắt khoảnh khắc.\n\nKhách hợp với bạn là ai, và một buổi chụp với bạn diễn ra ra sao.',
          bodyEn: 'Sample content. Describe how your photos look: colours, light, posed or natural moments.\n\nSay who your photos are for, and what a shoot with you is like.',
          image: image('ky-uc'),
        },
      ],
      photoTagline: 'giữ lại những ngày chỉ có một lần',
      photoTaglineEn: 'keeping the days that only happen once',
      courseIntro: 'Lớp nhỏ, thực hành trên việc bạn đang làm.',
      courseIntroEn: 'Small classes. You practise on your own work.',
      photoStrip: [image('cuoi-xe-dap'), image('cap-doi-bong-bay'), image('ky-yeu-tung-mu'), image('gia-dinh-picnic')],
    },
  });

  await store.set({ key: 'seeded', value: true });
  strapi.log.info('Sample content added.');
}

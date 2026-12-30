import type { Core } from '@strapi/strapi';

/** Creates the site settings on first run so the website has data right away. */
export async function seedSiteSetting(strapi: Core.Strapi) {
  const settings = strapi.documents('api::site-setting.site-setting');
  if (await settings.findFirst()) return;

  await settings.create({
    data: {
      theme: 'Nền sáng, xanh đêm',
      brandName: 'HDMI',
      tagline: 'Chụp ảnh cưới, kỷ yếu, gia đình. Khóa học AI. Thiết kế phần mềm.',
      taglineEn: 'Wedding, yearbook and family photography. AI courses. Software design.',
      seoTitle: 'HDMI: chụp ảnh, khóa học AI và thiết kế phần mềm',
      seoTitleEn: 'HDMI: photography, AI courses and software design',
      seoDescription:
        'Chụp ảnh cưới, kỷ yếu, gia đình. Khóa học AI. Thiết kế website và phần mềm.',
      seoDescriptionEn:
        'Wedding, yearbook and family photography. AI courses. Website and software design.',
    },
  });

  // Photos straight from a camera or phone store their rotation separately, so apply it on upload.
  const upload = strapi.plugin('upload').service('upload');
  await upload.setSettings({ ...(await upload.getSettings()), autoOrientation: true });
}

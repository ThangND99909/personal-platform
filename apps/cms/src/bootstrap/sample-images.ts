import { stat } from 'node:fs/promises';
import path from 'node:path';

import type { Core } from '@strapi/strapi';

/** Shown on the website until the owner clears the Vietnamese one in the site settings. */
export const SAMPLE_PHOTO_NOTICE = {
  photoNotice: 'Hình trên website hiện là tranh minh họa, sẽ được thay bằng ảnh HDMI chụp.',
  photoNoticeEn: 'The pictures on this website are illustrations. Photos taken by HDMI will replace them.',
};

/** File name in `sample-images/` and its description for screen readers. Drawn for this project. */
export const SAMPLE_IMAGES = {
  'cuoi-binh-minh': 'Tranh cô dâu chú rể trên đồi hoa lúc mặt trời mọc',
  'cuoi-rung-thong': 'Tranh cô dâu chú rể trong rừng thông',
  'cuoi-cong-hoa': 'Tranh cô dâu chú rể dưới cổng hoa',
  'cuoi-ao-dai': 'Tranh cô dâu chú rể mặc áo dài trước ngôi nhà tường vàng treo đèn lồng',
  'cuoi-bien': 'Tranh cô dâu chú rể trên bãi biển lúc hoàng hôn',
  'cuoi-khieu-vu': 'Tranh cô dâu chú rể khiêu vũ dưới trăng và dây đèn',
  'cuoi-xe-dap': 'Tranh chú rể đạp xe chở cô dâu qua công viên',
  'ky-yeu-san-truong': 'Tranh năm bạn mặc lễ phục tốt nghiệp trước sân trường có cây phượng',
  'ky-yeu-ba-ban': 'Tranh ba bạn đội mũ tốt nghiệp, ôm hoa và cầm bằng',
  'ky-yeu-tung-mu': 'Tranh năm bạn cùng tung mũ tốt nghiệp',
  'ky-yeu-lop-hoc': 'Tranh bốn bạn mặc áo dài và áo sơ mi trắng trước bảng lớp học',
  'cap-doi-pho-co': 'Tranh cặp đôi nắm tay trên phố cổ treo đèn lồng',
  'cap-doi-bong-bay': 'Tranh cặp đôi cầm bóng bay trên đồng cỏ',
  'cap-doi-mua': 'Tranh cặp đôi che chung chiếc ô vàng dưới mưa',
  'gia-dinh-dao-choi': 'Tranh bố mẹ dắt con gái đi dạo công viên',
  'gia-dinh-picnic': 'Tranh gia đình bốn người ngồi dã ngoại',
  'gia-dinh-o-nha': 'Tranh gia đình ba người ngồi trên ghế sofa',
  'me-bau-va-be': 'Tranh mẹ bầu và bé gái giữa đồng hoa',
  'chan-dung': 'Tranh chân dung một bạn mặc vest trong studio',
  'su-kien': 'Tranh người dẫn chương trình trên sân khấu trước khán giả',
  'san-pham': 'Tranh ba lọ mỹ phẩm trên khay tròn',
  'hoc-ai': 'Tranh ba học viên dùng máy tính xách tay cùng một chú robot',
  'phan-mem': 'Tranh lập trình viên ngồi trước màn hình hiện mã nguồn và biểu đồ',
  'man-hinh-quan-ly': 'Tranh màn hình phần mềm quản lý với biểu đồ và danh sách khách',
  'man-hinh-website': 'Tranh giao diện một website dịch vụ',
  'man-hinh-chatbot': 'Tranh chú robot bên cạnh khung chat',
  'nhiep-anh': 'Tranh người chụp ảnh đội mũ nồi, cầm máy ảnh',
  'ky-uc': 'Tranh ba tấm ảnh lấy liền và máy ảnh trên bàn gỗ',
} as const;

export type SampleImage = keyof typeof SAMPLE_IMAGES;

/** How far down the faces are, in percent, so a cropped drawing still shows them. */
const FACE_HEIGHT: Partial<Record<SampleImage, number>> = {
  'cuoi-rung-thong': 66,
  'ky-yeu-ba-ban': 66,
  'cap-doi-pho-co': 66,
  'gia-dinh-dao-choi': 70,
};

/** Uploads the bundled drawings and returns a lookup from file name to media id. */
export async function uploadSampleImages(strapi: Core.Strapi) {
  const folder = path.join(strapi.dirs.app.root, 'src/bootstrap/sample-images');

  const ids = new Map<SampleImage, number>();
  for (const [name, alternativeText] of Object.entries(SAMPLE_IMAGES) as [SampleImage, string][]) {
    const filepath = path.join(folder, `${name}.jpg`);
    const { size } = await stat(filepath);
    const focalPoint = { x: 50, y: FACE_HEIGHT[name] ?? 50 };
    const [file] = await strapi
      .plugin('upload')
      .service('upload')
      .upload({
        data: { fileInfo: { name: `mau-${name}.jpg`, alternativeText, focalPoint } },
        files: { filepath, originalFilename: `mau-${name}.jpg`, mimetype: 'image/jpeg', size },
      });
    ids.set(name, file.id);
  }

  return (name: SampleImage) => {
    const id = ids.get(name);
    if (id === undefined) throw new Error(`Sample image "${name}" was not uploaded`);
    return id;
  };
}

import type { Core } from '@strapi/strapi';

/** Content shown on the website. Leads hold personal data and must never be listed here. */
const PUBLIC_TYPES = [
  'site-setting',
  'homepage',
  'photo-category',
  'album',
  'photo-package',
  'course',
  'software-service',
  'project',
  'testimonial',
  'faq',
];

/** Lets anonymous visitors read the website content, including the relations between types. */
export async function grantPublicRead(strapi: Core.Strapi) {
  const role = await strapi.db
    .query('plugin::users-permissions.role')
    .findOne({ where: { type: 'public' }, populate: ['permissions'] });
  if (!role) throw new Error('The public role is missing.');

  const granted = new Set(role.permissions.map(({ action }: { action: string }) => action));
  const missing = PUBLIC_TYPES.map((name) => `api::${name}.${name}.find`).filter((action) => !granted.has(action));

  for (const action of missing) {
    await strapi.db.query('plugin::users-permissions.permission').create({ data: { action, role: role.id } });
  }
}

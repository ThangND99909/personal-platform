import { factories } from '@strapi/strapi';

// Read only. Public access is granted in src/bootstrap/grant-public-read.ts.
export default factories.createCoreRouter('api::site-setting.site-setting', { only: ['find'] });

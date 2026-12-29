import { factories } from '@strapi/strapi';

// Read only. Public access is granted in src/bootstrap/grant-public-read.ts.
export default factories.createCoreRouter('api::photo-category.photo-category', { only: ['find'] });

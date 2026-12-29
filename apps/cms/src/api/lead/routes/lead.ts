import { factories } from '@strapi/strapi';

// Holds names and phone numbers: there is no read route, and only the website's server may create.
export default factories.createCoreRouter('api::lead.lead', {
  only: ['create'],
  config: { create: { auth: false, policies: ['from-website'] } },
});

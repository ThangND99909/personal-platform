import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::testimonial.testimonial', () => ({
  /** Never exposes a testimonial the customer has not agreed to publish. */
  async find(ctx) {
    const filters = ctx.query.filters;
    ctx.query.filters = { $and: [...(filters ? [filters] : []), { consentGiven: true }] };
    return super.find(ctx);
  },
}));

import type { Core } from '@strapi/strapi';

/** Without this, anyone can read unpublished drafts by adding ?status=draft to a public API call. */
export default (): Core.MiddlewareHandler => async (ctx, next) => {
  if (ctx.path.startsWith('/api/') && ctx.query.status !== undefined) {
    const { status: _status, ...query } = ctx.query;
    ctx.query = query;
  }
  await next();
};

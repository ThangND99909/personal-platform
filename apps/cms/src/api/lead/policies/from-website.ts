import { timingSafeEqual } from 'node:crypto';

/** Accepts a request only when it carries the secret shared with the website's server. */
export default (policyContext: { request: { headers: Record<string, unknown> } }) => {
  const expected = process.env.LEAD_SECRET;
  const received = policyContext.request.headers['x-lead-secret'];
  if (!expected || typeof received !== 'string') return false;

  const a = Buffer.from(expected);
  const b = Buffer.from(received);
  return a.length === b.length && timingSafeEqual(a, b);
};

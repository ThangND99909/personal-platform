import type { Core } from '@strapi/strapi';

const EVENTS = [
  'entry.create',
  'entry.update',
  'entry.delete',
  'entry.publish',
  'entry.unpublish',
  'media.update',
  'media.delete',
];

/** One save can emit several events, so wait briefly and send a single call. */
const QUIET_MS = 300;

/** Tells the website to refresh its content. Strapi emits these events after the commit. */
export function notifyWebOnChange(strapi: Core.Strapi) {
  const webUrl = process.env.WEB_URL;
  const secret = process.env.REVALIDATE_SECRET;

  if (!webUrl || !secret) {
    strapi.log.warn('WEB_URL or REVALIDATE_SECRET is missing: the website will be slow to show new content.');
    return;
  }

  const notify = async () => {
    try {
      const response = await fetch(new URL('/api/revalidate', webUrl), {
        method: 'POST',
        headers: { 'x-revalidate-secret': secret },
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) strapi.log.warn(`Website refused to refresh: HTTP ${response.status}`);
    } catch (error) {
      strapi.log.warn(`Could not tell the website to refresh: ${(error as Error).message}`);
    }
  };

  let timer: NodeJS.Timeout | undefined;
  for (const event of EVENTS) {
    strapi.eventHub.on(event, async ({ uid }: { uid?: string }) => {
      const isWebsiteContent = event.startsWith('media.') || (uid?.startsWith('api::') && uid !== 'api::lead.lead');
      if (!isWebsiteContent) return;
      clearTimeout(timer);
      timer = setTimeout(notify, QUIET_MS);
    });
  }
}

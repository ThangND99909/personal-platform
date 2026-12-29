import type { Core } from '@strapi/strapi';

type Lead = { name: string; phone: string; service: string; details?: string | null; channel: string };

/** Sends a Telegram message for every new lead. Off until both Telegram variables are set. */
export function notifyOwnerOnLead(strapi: Core.Strapi) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    strapi.log.info('Telegram is not configured: new leads only appear in the admin.');
    return;
  }

  strapi.eventHub.on('entry.create', async ({ uid, entry }: { uid: string; entry: Lead }) => {
    if (uid !== 'api::lead.lead') return;

    const text = [
      `Khách mới: ${entry.service}`,
      `${entry.name}, ${entry.phone}`,
      entry.details,
      `Gửi từ: ${entry.channel}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text }),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) strapi.log.error(`Telegram refused the lead alert: HTTP ${response.status}`);
    } catch (error) {
      // The message of a fetch error can include the URL, which holds the bot token.
      strapi.log.error(`Could not send the lead alert to Telegram (${(error as Error).name}).`);
    }
  });
}

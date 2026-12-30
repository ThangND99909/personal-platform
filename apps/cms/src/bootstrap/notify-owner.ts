import type { Core } from '@strapi/strapi';

type Lead = {
  name: string;
  phone: string;
  service: string;
  details?: string | null;
  message?: string | null;
  page?: string | null;
  channel: string;
};

type Alert = { title: string; text: string };
type Channel = {
  name: string;
  send: (alert: Alert) => Promise<unknown>;
  /** Tries the login at startup, so a wrong password shows up before the first lead does. */
  check?: () => Promise<unknown>;
};

/**
 * Alerts the owner of every new lead by email and Telegram, whichever is set in .env. Leads are
 * saved in Strapi before this, so a failed alert loses nothing.
 */
export function notifyOwnerOnLead(strapi: Core.Strapi) {
  const channels = [email(strapi), telegram()].filter((channel) => channel !== null);
  if (channels.length === 0) {
    strapi.log.info('No email or Telegram is configured: new leads only appear in the admin.');
    return;
  }
  strapi.log.info(`New leads are announced by ${channels.map(({ name }) => name).join(' and ')}.`);
  const logFailure = (name: string, problem: string) => (error: Error & { code?: string }) => {
    // Error messages can hold the bot token or an address, so only their code is logged.
    strapi.log.error(`${problem} by ${name} (${error.code ?? error.name}).`);
  };
  for (const { name, check } of channels) check?.().catch(logFailure(name, 'New leads cannot be announced'));

  strapi.eventHub.on('entry.create', async ({ uid, entry }: { uid: string; entry: Lead }) => {
    if (uid !== 'api::lead.lead') return;

    const alert = describe(entry);
    for (const { name, send } of channels) {
      // Not awaited, so the visitor gets an answer right away.
      send(alert).catch(logFailure(name, 'A new lead was not announced'));
    }
  });
}

function describe({ name, phone, service, details, message, page, channel }: Lead): Alert {
  return {
    title: `Khách mới: ${service}, ${name}`,
    text: [
      `Tên: ${name}`,
      `Điện thoại: ${phone}`,
      `Dịch vụ: ${service}`,
      details,
      message && `Lời nhắn: ${message}`,
      `Gửi từ: ${channel}${page ? `, trang ${page}` : ''}`,
    ]
      .filter(Boolean)
      .join('\n'),
  };
}

/** The mail server itself is set in config/plugins.ts. */
function email(strapi: Core.Strapi): Channel | null {
  const { LEAD_EMAIL_TO: to, SMTP_USER, SMTP_PASSWORD } = process.env;
  if (!to || !SMTP_USER || !SMTP_PASSWORD) return null;

  return {
    name: 'email',
    // Without its own HTML, Strapi would send the text as HTML, with whatever a visitor typed in it.
    send: ({ title, text }) =>
      strapi.plugin('email').service('email').send({ to, subject: title, text, html: toHtml(text) }),
    check: () => strapi.plugin('email').provider.verify(),
  };
}

const toHtml = (text: string) =>
  text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`).replaceAll('\n', '<br>');

function telegram(): Channel | null {
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chatId } = process.env;
  if (!token || !chatId) return null;

  return {
    name: 'Telegram',
    async send({ title, text }) {
      const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: `${title}\n${text}` }),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw Object.assign(new Error('Refused'), { code: `HTTP ${response.status}` });
    },
  };
}

import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';

import type { Core } from '@strapi/strapi';

import { notifyOwnerOnLead } from '../src/bootstrap/notify-owner.ts';

const LEAD = {
  name: 'Lan',
  phone: '0901234567',
  service: 'Chụp ảnh',
  details: 'Địa điểm: Studio',
  message: 'Chụp nhanh\n<a href="https://spam.example">bấm vào đây</a>',
  page: '/lien-he',
  channel: 'Form',
};
const VARIABLES = ['LEAD_EMAIL_TO', 'SMTP_USER', 'SMTP_PASSWORD', 'TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID'];

type Email = { to: string; subject: string; text: string; html: string };
type Listener = (event: { uid: string; entry: typeof LEAD }) => Promise<void>;

/** The parts of Strapi this code touches. Nothing here sends a real message. */
function start({
  sendEmail = async () => undefined,
  verify = async () => undefined,
}: { sendEmail?: (email: Email) => Promise<void>; verify?: () => Promise<void> } = {}) {
  const emails: Email[] = [];
  const errors: string[] = [];
  let listener: Listener | undefined;
  notifyOwnerOnLead({
    log: { info: () => undefined, error: (text: string) => errors.push(text) },
    eventHub: { on: (_event: string, added: Listener) => (listener = added) },
    plugin: () => ({
      provider: { verify },
      service: () => ({
        send: async (email: Email) => {
          emails.push(email);
          await sendEmail(email);
        },
      }),
    }),
  } as unknown as Core.Strapi);
  return { emails, errors, isListening: listener !== undefined, create: async (uid: string) => listener?.({ uid, entry: LEAD }) };
}

const original = Object.fromEntries(VARIABLES.map((name) => [name, process.env[name]]));
beforeEach(() => {
  for (const name of VARIABLES) delete process.env[name];
  process.env.LEAD_EMAIL_TO = 'owner@example.com';
  process.env.SMTP_USER = 'sender@example.com';
  process.env.SMTP_PASSWORD = 'test';
});
afterEach(() => {
  for (const [name, value] of Object.entries(original)) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

test('emails the owner everything needed to call back', async () => {
  const { emails, create } = start();
  await create('api::lead.lead');
  assert.equal(emails.length, 1);
  const [{ to, subject, text }] = emails;
  assert.equal(to, 'owner@example.com');
  assert.equal(subject, 'Khách mới: Chụp ảnh, Lan');
  for (const part of [LEAD.phone, LEAD.details, LEAD.message, LEAD.page]) assert.ok(text.includes(part), part);
});

test('shows what a visitor typed as text, never as a link or picture', async () => {
  const { emails, create } = start();
  await create('api::lead.lead');
  assert.ok(!emails[0].html.includes('<a'));
  assert.ok(emails[0].html.includes('Chụp nhanh<br>&#60;a href='));
});

test('stays quiet for everything that is not a lead', async () => {
  const { emails, create } = start();
  await create('api::album.album');
  assert.equal(emails.length, 0);
});

test('is off until the address and the password are set', () => {
  delete process.env.SMTP_PASSWORD;
  assert.equal(start().isListening, false);
});

test('a refused email is logged without personal details and does not fail the request', async () => {
  const sendEmail = async ({ to }: Email) => {
    throw Object.assign(new Error(`Refused ${to}`), { code: 'EENVELOPE' });
  };
  const { errors, create } = start({ sendEmail });
  await create('api::lead.lead');
  await new Promise(setImmediate);
  assert.deepEqual(errors, ['A new lead was not announced by email (EENVELOPE).']);
});

test('a wrong password is reported at startup', async () => {
  const verify = async () => {
    throw Object.assign(new Error('Invalid login: owner@example.com'), { code: 'EAUTH' });
  };
  const { errors } = start({ verify });
  await new Promise(setImmediate);
  assert.deepEqual(errors, ['New leads cannot be announced by email (EAUTH).']);
});

import type { Core } from '@strapi/strapi';

const allowedMediaTypes = [
  'image/*',
  'video/*',
  'audio/*',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.*',
  'text/plain',
  'text/csv',
];

const deniedTypes = [
  'image/svg+xml',
  'application/vnd.microsoft.portable-executable',
  'application/x-msdownload',
  'application/x-msdos-program',
  'application/x-executable',
  'application/x-dosexec',
  'application/x-sh',
  'text/x-shellscript',
  'application/x-mach-binary',
];

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Plugin => ({
  email: {
    config: {
      provider: 'nodemailer',
      providerOptions: {
        host: env('SMTP_HOST', 'smtp.gmail.com'),
        port: env.int('SMTP_PORT', 465),
        // Port 465 is encrypted from the start; the others switch to encryption first.
        secure: env.int('SMTP_PORT', 465) === 465,
        requireTLS: true,
        auth: { user: env('SMTP_USER'), pass: env('SMTP_PASSWORD') },
        connectionTimeout: 10_000,
      },
      settings: { defaultFrom: env('SMTP_USER'), defaultReplyTo: env('SMTP_USER') },
    },
  },
  'users-permissions': {
    config: {
      jwtManagement: 'refresh',
      sessions: {
        httpOnly: true,
      },
    },
  },
  upload: {
    config: {
      // The website loads "large" and resizes it further, so originals never reach visitors.
      breakpoints: { large: 2400, medium: 1200, small: 600 },
      security: {
        allowedTypes: allowedMediaTypes,
        deniedTypes,
      },
    },
  },
});

export default config;

# Personal Platform

Website for HDMI: wedding and yearbook photography, AI courses and software design. Next.js serves the website, Strapi manages the content, PostgreSQL stores it.

## Getting started

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/) and Node.js 22. Node is only used once, to generate the secrets.

```bash
node scripts/create-env.mjs
docker compose up --build --watch
```

| URL | What it is |
|---|---|
| http://localhost:3000 | Website |
| http://localhost:1337/admin | Strapi admin. The first visit asks you to create an account. |

Code changes in `apps/web` and `apps/cms` reload automatically.

The first start in development fills Strapi with sample content, marked as such, so there is something to look at. Production starts empty. A section of the website stays hidden until it has content.

After pulling changes, run `node scripts/create-env.mjs` again. It adds new variables to an existing `.env` and leaves the rest alone.

## Settings in `.env`

| Variable | Purpose |
|---|---|
| `SITE_URL` | Public address, used for share links, the sitemap and search engines |
| `OPENAI_API_KEY` | Turns on the AI chat. Without it the chat window shows a contact form. |
| `OPENAI_MODEL` | OpenAI model for the chat |
| `CHAT_DAILY_LIMIT` | Questions answered per day for all visitors together |
| `LEAD_EMAIL_TO`, `SMTP_USER`, `SMTP_PASSWORD` | Optional email for every new contact request, see below |
| `SMTP_HOST`, `SMTP_PORT` | Mail server, Gmail by default |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Optional Telegram alert for every new contact request |

The other variables are database settings and generated secrets. Run `docker compose up -d` after changing `.env`.

## Email for new contact requests

Every request from a form or the chat window is saved in Strapi first, then announced to the owner. To get an email through Gmail:

1. Turn on [2-Step Verification](https://myaccount.google.com/signinoptions/twosv) for the Google account that sends the emails.
2. Create an [app password](https://myaccount.google.com/apppasswords). The normal password does not work.
3. In `.env`, set `LEAD_EMAIL_TO` to the address that receives the emails, `SMTP_USER` to the Gmail address and `SMTP_PASSWORD` to the app password without spaces.
4. Run `docker compose up -d`, then `docker compose logs cms`. It says `New leads are announced by email.`, followed by an error if Gmail refuses the login. `EAUTH` means the address or the app password is wrong.

For another mail provider, also change `SMTP_HOST` and `SMTP_PORT`.

## Two languages

Vietnamese pages are at `/chup-anh`, English ones at `/en/chup-anh`. The switch in the header opens the same page in the other language.

- **Content** is in Strapi. Each form has the English fields at the end, labelled **Tiếng Anh: …**. An empty one shows the Vietnamese text instead, and clearing a Vietnamese text removes it in both languages. Prices, dates and photos are shared by both languages.
- **Buttons, labels and fixed texts** are in [src/i18n](apps/web/src/i18n), one folder per language. TypeScript reports a text that is missing in English.
- **Links** use `SiteLink` instead of `next/link`, so visitors stay in their language. ESLint checks this.

## AI chat

Answers come from the introduction, packages, courses, services and settings in Strapi, plus the FAQs that have **Cho chatbot dùng để trả lời** switched on. How to sign up, book and ask for a quote, and the working steps on the service pages, come from the code: [src/i18n](apps/web/src/i18n) feeds both the pages and the assistant. Phone numbers and email addresses are removed from questions before they are sent to OpenAI, and contact requests never go through the AI. The rules the assistant follows are in [prompt.ts](apps/web/src/lib/chat/prompt.ts).

Two things limit spending: 20 questions per visitor in 10 minutes (60 per day), and `CHAT_DAILY_LIMIT`. The counters live in memory and restart with the container, so also set a monthly spend limit in the [OpenAI settings](https://platform.openai.com/settings/organization/limits).

To test the answers, start the website with an API key and run:

```bash
node apps/web/evals/chat.mjs http://localhost:3000 http://localhost:1337 chat-report.md
```

It asks the questions in [chat-questions.json](apps/web/evals/chat-questions.json), fails on any price that is not in Strapi and on "I do not know" when the website has the answer, and writes a report to read. Every run costs money because it calls the real model. To compare models, change `OPENAI_MODEL`, run `docker compose up -d web`, and repeat with another report name.

## Tests

```bash
docker compose exec web npm test
docker compose exec cms npm test
```

They cover what must not break unnoticed: the contact form, phone numbers, the email alert, both languages, the chat limits, hiding phone numbers from the AI, keeping drafts and contact requests private, and keeping public sign-up closed. They use no API key and change no data. GitHub runs them on every pull request.

## Changing the logo and login text in the admin

Replace the files in [apps/cms/src/admin/logos](apps/cms/src/admin/logos) (login page and menu) and [favicon.png](apps/cms/favicon.png) (browser tab). The login greeting is in [app.tsx](apps/cms/src/admin/app.tsx). Then run `docker compose up -d --build cms`.

## Changing the colour theme

In the Strapi admin, open **Content Manager → Cài đặt chung → Bảng màu website**, pick a theme and save. The website switches on the next page load.

| Option in Strapi | Theme |
|---|---|
| Nền sáng, xanh đêm | Light background, night blue, amber accent (default) |
| Xanh rừng, vàng mù tạt | Forest green, mustard accent |
| Mận chín, hồng đào | Plum, peach accent |
| Xanh trời, cam san hô | Sky blue, coral accent |
| Xanh lam, vàng chanh | Cobalt blue, lemon accent |

The colours themselves are defined in [globals.css](apps/web/src/app/globals.css).

## Common commands

| Command | Purpose |
|---|---|
| `docker compose up --build --watch` | Start everything with hot reload |
| `docker compose down` | Stop everything and keep the data |
| `docker compose logs -f cms` | Follow the Strapi logs |
| `docker compose exec web npm run lint` | Lint the website |
| `docker compose exec db pg_dump -U strapi strapi > backup.sql` | Back up the database |

`docker compose down -v` also deletes the database.

## Production

```bash
docker compose -f compose.yaml -f compose.prod.yaml up -d --build
```

Both apps listen on localhost only, so put a reverse proxy with HTTPS in front of them. Use a separate `.env` with its own secrets and the real `SITE_URL` on the server.

## Project layout

```
apps/web      Next.js website
apps/cms      Strapi content types and admin
docs          Roadmap, architecture, wireframes and logo (in Vietnamese)
scripts       Setup helpers
compose*.yaml Shared, development and production services
```

- [Roadmap](docs/ke-hoach.md)
- [Architecture and content model](docs/kien-truc.md)
- Wireframes: open [docs/wireframe/index.html](docs/wireframe/index.html) in a browser
- Logo: open [docs/logo/index.html](docs/logo/index.html) in a browser

## Conventions

- README files, code comments and log messages are in English.
- Text shown to visitors is in Vietnamese and English. Text for editors and everything in `docs` is in Vietnamese.

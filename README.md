# studio-website

Website of Kibnet, an IT consulting and solutions studio: software engineering, design, video and photography, in English and Serbian.

[![ci](https://github.com/bok1c4/studio-website/actions/workflows/ci.yml/badge.svg)](https://github.com/bok1c4/studio-website/actions/workflows/ci.yml)
[![licence: MIT](https://img.shields.io/github/license/bok1c4/studio-website?label=licence)](./LICENSE)
[![version](https://img.shields.io/github/v/tag/bok1c4/studio-website?sort=semver&label=version)](./CHANGELOG.md)
[![kibnet.rs](https://img.shields.io/website?url=https%3A%2F%2Fkibnet.rs&label=kibnet.rs&up_message=live&down_message=down)](https://kibnet.rs)

`web` · `Astro` `TypeScript` `Node` `Discord API` · status: live at <https://kibnet.rs>

> **Language** · [English](./README.md) · [Srpski](./README.sr.md)
>
> **Working on this?** Start with [STATUS.md](./STATUS.md): what is done, what waits on whom, the timeline, releases and deploy.

## What it is

A presentation site for a studio whose specialists work as consultants under contract. Visitors read about four service areas, see who does the work, try AI demos, ask the assistant, describe their project with its guided questions, attach documents and book a free call. Everything they send reaches the team as a post in a private Discord channel. Every price is on request, so the site shows no amounts.

Not on yet: payment links are built but their settings are not filled in, and the times offered for design, video and photography are examples until that calendar is connected.

## How it works

```mermaid
flowchart LR
  V(["Visitor"])
  subgraph S["Node server (Astro)"]
    P["Static pages<br/>EN and SR"]
    A["/api/assistant<br/>answers from the knowledge base"]
    D["/api/demo, /api/lab<br/>AI demos, private lab"]
    F["/api/files<br/>reads documents in memory"]
    K["/api/slots<br/>free times for a call"]
    B["/api/brief<br/>booking and contact"]
    U["/api/upload, /files/id<br/>large files, signed links"]
  end
  AI[("AI model<br/>Claude or OpenAI-compatible")]
  GC[("Google Calendar")]
  R2[("Cloudflare R2")]
  DC[("Discord<br/>private channel")]
  V --> P & A & D & F & K & B
  A & D --> AI
  K --> GC
  B --> DC
  V -. "file over 10 MB" .-> U
  U --> R2
  DC -. "team opens" .-> U
```

- **Pages** are built ahead of time, in English and Serbian, with a light and a dark theme.
- **The assistant** answers from a knowledge base the build writes to `/<lang>/knowledge.json`, so most answers need no AI model. Only when it is not sure does the server ask a model, and the model may answer only from the knowledge-base passages the server sends it. It never states a price. Limits per visitor and per day are in [docs/ASSISTANT-AI.md](./docs/ASSISTANT-AI.md).
- **Demos and the private lab** can call an AI model on the server. Without a key, or with `DEMO_AI=off`, they show prepared examples and say so; that is how the public demos run on the live site. The private lab opens only through a signed link with an expiry date and a quota.
- **Booking** offers workdays at 10:00, 13:00 and 17:00 Belgrade time, two days ahead at the earliest. With a Google calendar connected, busy times are left out. Without one the page says the times are examples ([docs/CALENDAR.md](./docs/CALENDAR.md)).
- **Files** are checked by their content, not their extension. Macros, HTML and programs are refused, and text from a file is never treated as an instruction. Images lose EXIF and GPS data and are shrunk before they go to Discord. A file over 10 MB goes from the browser straight to Cloudflare R2, where it is kept for 14 days, and the Discord post carries a private link ([docs/FILES.md](./docs/FILES.md)). Without R2, a file too large for Discord is kept on the server for 30 days behind a signed link.
- **A human check** (Cloudflare Turnstile) guards the forms and the AI endpoints when its two keys are set.
- **Payments**: a payment link opens a page with the invoice number, the amount and how to pay, by bank transfer or in crypto through BTCPay Server. The site never holds money or keys ([docs/PAYMENTS.md](./docs/PAYMENTS.md)).
- **Limits** per visitor and for the whole site, per hour, kept in memory:

| Endpoint | Per visitor | Whole site |
| --- | --- | --- |
| `/api/assistant/` | 40 | 800 |
| `/api/demo/` | 20 | 300 |
| `/api/files/` | 10 | 200 |
| `/api/upload/` | 6 | 60 |
| `/api/brief/` | 5 | 60 |
| `/api/slots/`, `/api/sources/` | 60 | 2000 |

Limits per visitor key on the visitor's address. Behind a proxy, the proxy must overwrite `X-Forwarded-For` with the real address and pass the host; on Railway `server.mjs` takes the address from the platform's own header.

## Run it

Node 22 or later.

```bash
npm install
cp .env.example .env     # fill in what you need; nothing is required to browse
npm run dev              # http://localhost:4321
npm run check            # types
npm test                 # build, then nine test scripts against fake APIs, no network
npm run build && node scripts/test-pay.mjs   # one test script; they run against dist/
npm start                # the built site as it runs on the server (server.mjs)
```

Without keys everything runs in a display mode: demos show prepared examples, the assistant answers from the knowledge base only, and the forms say that sending is not set up.

Scripts for the team:

```bash
npm run lab-link -- --label "Client, call date"   # a private lab link
npm run pay-link -- --list                         # payment links; the script's first lines show how to make one
npm run sync-sources                               # refresh the assistant's copy of approved public documents
npm run discord-commands                           # register the team's slash commands
npm run indexnow                                   # tell search engines the pages changed
```

## Where things are

| What | File |
| --- | --- |
| Services and packages (EN + SR), no amounts | `src/data/services.ts` |
| Team and consultants, who they worked for | `src/data/people.ts`, `src/data/experience.ts` |
| Work items and AI demos | `src/data/work.ts`, `src/demos/`, `src/pages/api/demo.ts` |
| Assistant knowledge and search words | `src/data/knowledge.ts`, `src/data/searchWords.ts` |
| Assistant: matching, AI step, limits per visitor | `src/lib/assistant-match.mjs`, `src/lib/assistant-ai.mjs`, `src/lib/visitor-limits.mjs` |
| Assistant in the browser and the guided description | `src/scripts/site.ts`, `src/scripts/assistant-brief.ts` |
| Booking times and the calendar | `src/lib/slot-grid.ts`, `src/lib/calendar.ts`, `src/pages/api/slots.ts` |
| Contact channels | `src/data/channels.ts` |
| Tools and logos ("What we build with") | `src/data/tech.ts` |
| Interface copy (EN + SR) | `src/i18n/ui.ts` |
| Colours, type, layout, themes | `src/styles/global.css` |
| Company name, contact, draft switches | `src/data/site.ts` |
| Discord posts, compression, stored files, R2 | `src/lib/discord.ts`, `src/lib/compress.ts`, `src/lib/stored-files.mjs`, `src/lib/r2.ts` |
| Payment links and invoices | `src/lib/payments.ts`, `src/lib/invoices.mjs`, `src/pages/pay/` |
| Data for search engines | `src/lib/schema.ts`, `src/pages/robots.txt.ts` |
| Server settings, names only | `.env.example` |

## Docs

- [STATUS.md](./STATUS.md): status, owner tasks, timeline, releases, deploy, adding a consultant
- [CHANGELOG.md](./CHANGELOG.md): what changed in each version
- [CLAUDE.md](./CLAUDE.md): rules for working on this repository
- [docs/VOICE.md](./docs/VOICE.md): how the site sounds, and the same word for the same thing in both languages
- [docs/DISCORD.md](./docs/DISCORD.md): the bot, channels, roles and settings (Serbian)
- [docs/ONCALL.md](./docs/ONCALL.md): urgent requests, the on-call role and the push to the phone (Serbian)
- [docs/AI-DEMOS.md](./docs/AI-DEMOS.md): AI demos, the private lab and model choice (Serbian)
- [docs/ASSISTANT-AI.md](./docs/ASSISTANT-AI.md): the AI model in the assistant (Serbian)
- [docs/CALENDAR.md](./docs/CALENDAR.md): free times from Google Calendar (Serbian)
- [docs/FILES.md](./docs/FILES.md): large files through Cloudflare R2 (Serbian)
- [docs/PAYMENTS.md](./docs/PAYMENTS.md): payment links and job statuses (Serbian)

## CI and deploy

- Every change goes through a branch and a pull request. main needs the owner's review and a passing `ci`.
- `ci` runs on every pull request and every push to main: types, build, the nine test scripts and a key scan of the history.
- `scan` scans every branch and tag for keys once a week.
- The site runs on Railway and is deployed from main. Versions are tags `vX.Y.Z` on main with an entry in [CHANGELOG.md](./CHANGELOG.md). The `deploy` workflow, which sends a version tag to a server of our own, is off; setup is in [STATUS.md](./STATUS.md#deploy).

## Licence

The code in this repository is under the [MIT licence](./LICENSE): you may use it, change it and build on it.

The licence covers the code, not what the site says and shows. These stay with Kibnet, all rights reserved:

- the name Kibnet, its logo and icons, and the preview images (`public/favicon.svg`, the icon files and `public/og-*.png`);
- the texts of the site, which are the strings in `src/data/`, `src/i18n/` and `src/demos/`;
- the photos of people in `public/images/team/` and the videos in `public/video/`.

Names and logos of other companies shown on the site come from Simple Icons and remain trademarks of their owners. The fonts come from Fontsource packages under their own licences.

# studio-website

Website of Kibnet, an IT consulting and solutions studio: software engineering, design, video and photography, in English and Serbian.

`web` · `Astro` `TypeScript` `Node` `Discord API` · status: draft, not deployed

> **Language** · [English](./README.md) · [Srpski](./README.sr.md)
>
> **Working on this?** Start with [STATUS.md](./STATUS.md): what is done, what waits on whom, the timeline, releases and deploy.

## What it is

A presentation site for a studio that works with consultants under contract and does AI and software work itself. Visitors read about five service areas, see who does the work, try AI demos, describe their project with a guided assistant, attach documents and book a free call. Everything they send reaches the team as a post in a private Discord channel. Until launch, everything unconfirmed (prices, people, company details) carries a yellow "to be confirmed" tag on the page.

## How it works

```mermaid
flowchart LR
  V(["Visitor"])
  subgraph S["Node server (Astro)"]
    P["Static pages<br/>EN and SR"]
    D["/api/demo<br/>AI demos, private lab"]
    F["/api/files<br/>reads documents in memory"]
    B["/api/brief<br/>booking and contact"]
    L["/files/id<br/>signed links to large files"]
  end
  AI[("AI provider<br/>Claude or OpenAI-compatible")]
  DC[("Discord<br/>private channel")]
  V --> P & D & F & B
  D --> AI
  B --> DC
  B -. "file over the limit" .-> L
  DC -. "team opens" .-> L
```

- **Pages** are built ahead of time. The assistant answers from a knowledge base the build writes to `/<lang>/knowledge.json`, so it needs no AI model and costs nothing to run.
- **Demos and the private lab** call an AI model on the server. Without a key they show fixed examples and say so.
- **Files** are checked by their content, not their extension. Macros, HTML, archives and programs are refused, and text from a file is never treated as an instruction. Images lose EXIF and GPS data and are shrunk before they go to Discord. A file still too large for Discord is kept on the server for 30 days behind a signed link.
- **Limits** per visitor and for the whole site, per hour:

| Endpoint | Per visitor | Whole site |
| --- | --- | --- |
| `/api/demo/` | 20 | 300 |
| `/api/files/` | 10 | 200 |
| `/api/brief/` | 5 | 60 |

## Run it

Node 22 or later. Node 20 still runs the site but is past its end of life.

```bash
npm install
cp .env.example .env     # fill in what you need; nothing is required to browse
npm run dev              # http://localhost:4321
npm run check            # types
npm test                 # build, then the Discord tests against a fake Discord API
npm run build && node --env-file=.env dist/server/entry.mjs   # the built site with its API
npm run lab-link -- --label "Client, call date"              # a private lab link
```

## Where things are

| What | File |
| --- | --- |
| Services, prices and packages (EN + SR) | `src/data/services.ts` |
| Team and consultants | `src/data/people.ts`, `src/data/experience.ts` |
| Work items and AI demos | `src/data/work.ts`, `src/demos/`, `src/pages/api/demo.ts` |
| Assistant knowledge and search words | `src/data/knowledge.ts`, `src/data/searchWords.ts` |
| Assistant and guided project description | `src/scripts/site.ts`, `src/scripts/assistant-brief.ts` |
| Contact channels | `src/data/channels.ts` |
| Tools and logos | `src/data/tech.ts` |
| Interface copy (EN + SR) | `src/i18n/ui.ts` |
| Colours, type, layout, themes | `src/styles/global.css` |
| Company name, contact, draft switches | `src/data/site.ts` |
| Discord posts, compression, stored files | `src/lib/discord.ts`, `src/lib/compress.ts`, `src/lib/stored-files.mjs` |
| Server settings | `.env.example` |

## Docs

- [STATUS.md](./STATUS.md): status, owner tasks, timeline, releases, deploy, adding a consultant
- [CHANGELOG.md](./CHANGELOG.md): what changed in each version
- [docs/DISCORD.md](./docs/DISCORD.md): the bot, channels, roles and settings (Serbian)
- [docs/AI-DEMOS.md](./docs/AI-DEMOS.md): AI demos, the private lab and model choice (Serbian)
- [CLAUDE.md](./CLAUDE.md): rules for working on this repository

## CI and deploy

- `ci` runs on every pull request and every push to main: types, build, the Discord tests and a key scan of the history. It is the check to require on main.
- `scan` scans every branch and tag for keys once a week.
- `deploy` sends a version tag `vX.Y.Z` on main to the server. It is off until the server exists; setup is in [STATUS.md](./STATUS.md#deploy).

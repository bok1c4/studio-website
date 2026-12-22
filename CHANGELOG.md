# Changelog

Newest first. Each version is a tag `vX.Y.Z` on main (STATUS.md, "Releases and tags").

## Unreleased

- Assistant: answers questions about our public projects by quoting their documentation, with a link to the exact lines at the exact commit. The documents are kept in a local SQLite file, refreshed every 6 hours from an approved list and searched on our server without an AI model. The privacy page says what happens to the question. New dependency: `better-sqlite3`.

- Booking remembers what the visitor was looking at (`?topic=` from a service, a demo, a learning topic, team, about or work). It names the topic, shows a matching example instead of the bakery, offers short lines to tap into the description and opens straight at the description. The minimum for a description on the booking form is now 60 characters. The topic appears in the Discord post as "Tema"; unknown keys are ignored.

- IT consulting: who it is for now groups privacy (GrapheneOS, Proton, Mullvad, Tor, own node) in one line and adds automation, businesses that need private AI, and anyone with a question or an idea about these systems, even a rough one. What you get is shorter: a free first call, hardware and software help, privacy setup with guidance, an automation plan, and a review or private AI for businesses. Home network and backups were removed.

- Privacy and anonymity: every topic is clickable and opens its own page (`/learn/<topic>/`) with key facts, how it is used, good practices, what to keep in mind and sources (facts paraphrased from Wikipedia, December 2026). New OPSEC section with expandable items (separating identities, digital footprint, a separate phone, first activation, SIM and payment). Mullvad's April 2023 search warrant is described. The GrapheneOS note says installation erases the phone because the bootloader is unlocked.
- Assistant: answers every learning topic and OPSEC with a link to its page; "what is X" prefers the learning page, "how long" no longer triggers the price answer, and an exact word beats a shared prefix.

- The free first call is now up to an hour (was 20–30 minutes), everywhere on the site, and the copy says it is fine to book just to get to know us.
- Privacy and anonymity page: new topics on kill switches, isolated virtual machines, Whonix, an offline wallet machine and Qubes OS; Mullvad named with Proton; an overview of our own research lab (four VMs inside a Mullvad tunnel with a kill switch, Tor-only node with no keys, offline vault). IT consulting lists Mullvad, kill switch, VMs and Qubes OS.

- New page "Privacy and anonymity" (`/learn/`, footer link): GrapheneOS, Tor, Monero, your own node, hardware wallets and VPNs explained, marked for educational purposes only. The same educational note appears on IT consulting, Privacy and home server, and Digital safety; the assistant links to it.

- IT consulting: now general help with anything around computers (hardware, software, Linux or Windows, networks, backups), privacy (GrapheneOS, Proton, Tor) and your own Monero or Bitcoin node over Tor, for people and businesses. The first call is free. Tool row and assistant answers to match; Keycloak and Vault no longer named in Security.

- Contact: SimpleX and XMPP removed. We talk by email, calls are on Google Meet (booking, assistant and contact page say so), and the Discord community is shown as "Community and forum".

## v0.2.0 (2026-12-20): Kibnet, payments, guided requests

- Requests go to the right specialist: the assistant, booking block and Discord post name the developer, designer, video editor or photographer for the area ("specialist" when no area is chosen). Optional `DISCORD_AREA_ROLE_IDS` pings each area's own Discord role.
- Demo video: now covers all four areas (software and AI, design, video, photography), about 2 minutes 20 seconds in each language.
- Design and photo briefs: question labels no longer end in "?:" in the text sent to booking.
- Cloudflare Turnstile on booking, contact, file reading and AI demos: each request carries a one-time token checked with Cloudflare on the server. Off until `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` are set; tests in `scripts/test-turnstile.mjs`.
- Online payments demo: a guide of seven short questions (what you sell, where, to whom, how customers want to pay, what you already use such as a fiscal register, what gets in the way, how many payments) that writes the description for the engineer. The demo now links to the Online payments service.
- Demos: a description written by a guide from the visitor's answers needs 60 characters instead of 200, on the page and on the server. Hand-written descriptions still need 200.
- Home: a two-minute demo video of the assistant in "How it works", one in Serbian and one in English, matching the page language.
- Home: the team as equal cards, one per consultant; the four area cards are the same size.
- Alignment: tool chips, draft tags next to headings and logo rows line up.
- Booking: a description sent from the assistant arrives with its area chosen and opens on the description step.
- Crypto: no separate area any more. A new "Online payments" service under Software and web covers cards, IPS QR, PayPal and crypto (BTCPay or a processor), with payment and cost reports for the accountant. Wallet setup, own node and crypto lessons are gone, and so are the crypto questions and the crypto private-contact block. The site now has four areas.
- Team: the home page shows the team at a glance (one column per area, equal heights) instead of nine full cards. Team page cards show role, systems, focus and, at the bottom, billing and experience; cards in a row share one height. What is the same for everyone (contract, names to come) is one note at the top instead of on every card. Area, service and work pages no longer repeat the team.
- Pre-launch check: logos are drawn once in `/logos.svg` and referenced from pages (home page HTML 941 KB to 230 KB; phone Lighthouse 60 to 75). Share images per language (`og-sr.png`, `og-en.png`) with `og:url`, `og:image` and `twitter:card`; meta descriptions cut to about 160 characters at a sentence; darker cyan and readable pending channels for contrast; the draft bar is a labelled landmark. Accessibility check: no violations on 16 pages, both themes, phone and desktop. nginx serves gzip (STATUS.md).
- Payments: a payment link per invoice (`/pay/<id>/`) with IPS QR in dinars, transfer from abroad, crypto through BTCPay, and PayPal in euros. No cash. Discord commands `/status`, `/naplata`, `/placeno` keep each job's status on its thread; the BTCPay webhook marks crypto payments paid. See docs/PAYMENTS.md.
- Booking: the first time offered is a week from the day the visitor opens the site (was 1 to 3 working days).
- Assistant: visitors can resize the panel (drag the top-left corner, arrow keys, or the bigger/smaller button); the size is remembered.
- Booking blocks: before the call, the visitor describes what they need. Software, crypto and video open the assistant with questions for that area, and the description says which page it started from; design and photo open their planners. Questions are in `src/data/intake.ts`.
- Content: no more "a concept in a minute". The site says a description is needed for anything to be proposed on the first call, and that a developer drafts the concept with AI and presents it on the call.
- Name: the studio and its assistant are Kibnet. Site name, page titles, assistant label, brand mark (a small network of pixels) and favicon.
- CI: `ci` (types, build, Discord tests, key scan) on every pull request and push to main; weekly `scan` of every branch and tag; `deploy` for version tags, off until a server exists.
- Docs: README in English with `README.sr.md`, `STATUS.md` with status, owner tasks, timeline, releases and deploy steps (replaces `docs/ROADMAP.md`), `CLAUDE.md`.
- Content: private AI lists rented GPUs paid per use, with a monthly spending limit the client sets; the assistant's GPU answer says the same.

## v0.1.0 (2026-12-19): first full draft

- Site in English and Serbian, light and dark synthwave themes, five service areas (software engineering with web, AI and infrastructure tabs, crypto, design, video, photography), team with role badges, about, contact.
- Studio assistant: answers from the site's knowledge base and guides a visitor to a project description for a developer, with document upload.
- Our work: AI demos, problem discovery, design brief and photo shoot planners, private lab with signed links and a per-link quota.
- Booking with preparation time before the first slot; booking and contact posted to a private Discord channel; images compressed without EXIF and GPS; files over Discord's limit behind signed links for 30 days.
- Request limits per visitor and for the whole site, origin check, safe document reading.

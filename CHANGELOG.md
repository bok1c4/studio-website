# Changelog

Newest first. Each version is a tag `vX.Y.Z` on main (STATUS.md, "Releases and tags").

## Unreleased

- Team: David Nikolić carries a "Creative director" badge on his picture, like the founder's. The texts on the team page and on the design, video and photography pages now say that these are three separate services, each with its own team, and that the director manages all three.
- Team: every named person has a page of their own, opened from the photo, the name or "Profile" on their card (for example `/en/team/boris-nikolic/`). It shows their role and focus, areas, how they are engaged and charged, each service they work on with its description, demos to try, their links and the rest of the team. A fact that is not in `people.ts` (bio, years, languages) is left out. The names under "Who works on this" open the profile too.
- Team: David Nikolić's section is now "Design, video and photography" with links to all three areas, and his title is art director for design, video and photography.
- Work pages: the page of one piece of work now opens with its illustration and two buttons (to the demo or brief, and to booking), shows the steps as numbered cards side by side instead of a plain list, lists the tools used for that service, and ends with other work from the same area.
- Team: David Nikolić added as art director for design, branding and video and the lead on photo and video shoots, with his portfolio, LinkedIn, Instagram and Facebook (a new link kind). He is listed under "Who works on this" on the design, video and photography pages, with a text of its own for those areas, and photography work pages link to his portfolio. His photo is the one from his LinkedIn profile, widened to the card's shape.
- Privacy: three new sections written from the code (AI demos and the private lab, protection against abuse, calls and payments), the list of what a booking request carries is complete, and the page says where to ask for deletion. Marked as a working text until legal review.
- Cookies: the page now has a text. The site sets no cookies; it lists what is kept in the browser's storage, what for and for how long.
- `robots.txt` is built from `site.draft` instead of being a fixed file, and names the sitemap once the site is live.
- CI and deploy run on Node 22 (Node 20 reached its end of life).
- `.env.example`: comments moved above their settings. A comment after `NAME=` on the same line was read as the value, so an empty `PAY_RECIPIENT` would have shown the comment as the payment recipient.
- Server notes in `STATUS.md`: `PAY_DIR` in the service (invoices were written inside the release folder and lost on deploy) and security headers for nginx, tried against the built site.
- Home, "What we build with": the twelve uneven cards are now one panel. The areas are a list of tabs with the number of tools in each, and one area's tools show at a time in an even grid, so the section keeps one height. Without scripts every area is listed.
- Pixels: the logo assembles from its pixels on load and turns a quarter on hover; team photos come into focus out of large pixels when they enter the view; changing the theme spreads the new one out from its button; a sent form gets a short burst of pixel confetti (`src/scripts/confetti.ts`).
- 404 page: now rendered on request, so an unknown address under `/sr/` is answered in Serbian (it was English only, with a language switch that led nowhere). It has a pixel bug that runs from the pointer and can be caught (`src/scripts/bug.ts`).
- Motion: the hero's illustrations move on their own and shift with the pointer over a grid that lights up around it; picture cards tilt and their drawings act out what they show on hover (the chart draws, the aperture closes, the playhead runs); cards get a light that follows the pointer; buttons, menu links and text links have hover states; sections arrive on scroll; a progress line under the header; a short fade between pages. All of it is off with reduced motion (`src/scripts/motion.ts`, the "motion" section of `global.css`).
- Team: the six cards without a name (designers, video editors, AI video creator, photographer) are removed; the team shows named people only (founder decision, 24 Dec 2026). The team page's lead says the other specialists are named once they approve a public profile.
- New page, Prices, in the main menu: every service with its starting price, what the price assumes and its packages, one table per area, built from `src/data/services.ts`. It states the hourly rate for software and AI work as from 35 EUR, flexible by the job (founder decision, 24 Dec 2026).
- Team: the two software engineering cards without a name ("AI and automation developer" and "Senior software engineer", 20+ years) are removed. They were placeholders (founder decision, 24 Dec 2026). The engineers who join for larger projects are described in "How the team works".
- Service area pages: "Who works on this" shows the engineers who do the work, with photo and name, each linked to their card on the team page, in place of a row of identical job titles. Who appears on a tab follows from the services on their card. Beside them: the team works together, and more engineers from the wider network join for a large project or when something gets stuck (founder decision, 24 Dec 2026). The team page says the same under "How the team works".
- Software engineering is described as the work of AI and software engineers who work as forward deployed engineers: with the client's people, inside their systems and on their data (founder decision, 24 Dec 2026). The technology list drops TensorFlow, Gurobi, Airflow, dbt, Spark, ClickHouse, Superset and Power BI; the group is now "Machine learning and data", and LangChain, Whisper, ElevenLabs, vLLM, LM Studio, DeepSeek and Qwen move to "AI models and tools".
- Services, Infrastructure and security: three new services (founder decision, 23 Dec 2026). Server care and Linux administration, from 100 EUR a month; Website care and protection, from 50 EUR a month; Urgent help for a hacked site or a server that is down, by the hour. The amounts are working prices from 35 EUR an hour. No response time is promised. DevOps gains security checks in the pipeline, and the area's questions cover taking over someone else's server and what to do first after a hack.
- Large files: the file limit now shrinks as the R2 bucket fills (100 MB, then 50 MB past 50 %, 25 MB past 80 %, nothing at the 8 GB cap), uploads that are granted but not yet stored count as used, one visitor can send 400 MB a day and the site 2 GB, and the team gets a Discord post at 50 %, 80 % and 100 % (`src/lib/r2-budget.ts`, docs/FILES.md).
- Prices for design and video are raised after a look at market rates (founder decision, 23 Dec 2026): a logo from 300 EUR, a small identity 600, a full identity 1,500; graphics from 90 for a set of three (the single graphic for 15 is gone), print material 120, a social set 350; UI/UX 300, 700 and 2,000; short videos 30 and 70 each, a monthly series 600; long-form 120, 200 and 450; promo 200, 500 and 1,000. Photography (product, brand and business, portraits) is quoted after a call until the photographer confirms rates. All still draft prices.
- Booking form: files over 10 MB (up to 100 MB each, 200 MB a request) go from the browser straight to Cloudflare R2, and the Discord post gets a private link. Files are deleted after 14 days and new ones are refused once the bucket holds 8 GB, to stay in the free tier. The form says working material (raw footage, photo sets, design sources) is shared later through the client's own link. Off until the `R2_*` settings are in `.env` (docs/FILES.md).
- Booking: the first times offered are two days from today instead of a week (founder decision, 23 Dec 2026).
- Prices for websites, business applications, apps, AI automation and AI assistants are recalculated from hours of work at 35 EUR an hour (founder decision, 23 Dec 2026). Websites start at 1,200 EUR, business applications at 1,500, apps at 2,500, automation at 350 and assistants at 900. The template site, smart form and site-as-an-app packages are gone; apps have three packages by scope. Still draft prices.
- Work pages: a "How it works" section under the demo, with the steps of that job (`src/data/how.ts`), for 13 pages from business applications to AI video. Photography pages link the photographer's portfolio once there is one.
- Home, How it works: the three steps sit beside the recording as one numbered path, with links to the services and to booking, instead of three columns under it.
- Team: one card for everyone on the home and team pages, the founder included with a badge. It shows a photo (or the discipline's artwork), name, role, services with links and the person's own pages. First photos: Boris Nikolić and Nikola Kostić.
- Team cards share one layout: picture, name, role, services and links line up across a row, with the links at the bottom. Without own links, the bottom row books a call.
- Team: Pavle Josić, with photo and portfolio, CV, GitHub and LinkedIn links. The founder's photo is replaced with a sharper one (960 px wide).
- Team: the named software engineers share one title, "AI and software engineer, consultant", and show the same core services on their cards, each with their own additions (online payments, DevOps and cloud).
- Team: Nikola Kostić, with portfolio, CV, GitHub and LinkedIn links.
- Team: each person can have a portfolio, blog, CV and profile links (`links` in `src/data/people.ts`); the founder's are filled in.
- Removed the "Privacy and anonymity" pages, the educational note on services and the assistant's answers about GrapheneOS, Tor and running a node. Privacy articles are on the founder's blog. Services keep general privacy help and crypto as a payment method.
- Address: `kibnet.io` in canonical links, the sitemap and share images; `kibnet.rs` redirects to it. Neither is bought yet.

- Assistant: answers questions about our public projects by quoting their documentation, with a link to the exact lines at the exact commit. The documents are kept in a local SQLite file, refreshed every 6 hours from an approved list and searched on our server without an AI model. The privacy page says what happens to the question. New dependency: `better-sqlite3`.

- Booking remembers what the visitor was looking at (`?topic=` from a service, a demo, a learning topic, team, about or work). It names the topic, shows a matching example instead of the bakery, offers short lines to tap into the description and opens straight at the description. The minimum for a description on the booking form is now 60 characters. The topic appears in the Discord post as "Tema"; unknown keys are ignored.

- IT consulting: who it is for now groups privacy (GrapheneOS, Proton, Mullvad, Tor, own node) in one line and adds automation, businesses that need private AI, and anyone with a question or an idea about these systems, even a rough one. What you get is shorter: a free first call, hardware and software help, privacy setup with guidance, an automation plan, and a review or private AI for businesses. Home network and backups were removed.

- The free first call is now up to an hour (was 20–30 minutes), everywhere on the site, and the copy says it is fine to book just to get to know us.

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

# Status

Where the site stands, what is waiting on whom, and the steps to production. Update this file in the same pull request as the change it describes.

Last updated: 2026-12-28. Version: v1.1.0 (tagged on 2026-12-28 at the owner's request: an urgent request from the contact form and the assistant, posted to Discord with the team pinged and pushed to the phone through ntfy, set up and tried on the live site the same day). Before it, v1.0.2 on 2026-12-28 added four answers in the assistant that the owner gave (a confidentiality agreement, stopping after a phase, progress updates and why the studio), the MIT licence for the code and the README in both languages, and v1.0.1 on 2026-12-28 was copy only: the tool list cut to 100 with React Native back, and the spelling and grammar fixes in the Serbian copy. The launch was v1.0.0, tagged on 2026-12-27: running on Railway at `https://kibnet.rs`, open to search engines, prices on request, an AI model in the assistant. Not in this version: payment links are off, and the times offered for design, video and photography are examples until the creative calendar is connected.

## At a glance

| Area | State |
| --- | --- |
| Site (EN + SR, light and dark theme, all pages) | Done. Draft mode is off since 2026-12-24 (owner; `draft` and `preview` in `src/data/site.ts`): no "Draft preview" bar, no "to be confirmed" tags, and search engines may list the site. A channel without an address (Instagram, YouTube) and the phone are left out until they exist |
| Kibnet assistant (knowledge base, guided project description, file reading) | Done, no AI model needed. Which answer a message gets is decided in `src/lib/assistant-match.mjs` and tested with about 300 typical messages in both languages (`scripts/test-assistant.mjs`): greetings and thanks get a short reply, Serbian in Cyrillic is read like Latin, "I need X" gives the service, a question it is not sure about gets "Did you mean" with the closest answers, and one it cannot answer gets "I do not have that information" with the booking link. It knows the people on the team page and how the studio is paid. Since 2026-12-26 one word that happens to be in an entry no longer decides a longer question ("Our old app falls over under load" used to get old photo restoration): the best match needs a second matching word, and without one the assistant says it is not sure and offers the closest answers. Measured on questions written for this and not used while changing the code: confident wrong answers fell from 13 to 9 of 40, and 7 answers that were right are now offered as "Did you mean" instead of given directly. Wrong answers that remain come from two ordinary words matching the wrong entry ("Can you set up email on our own domain?"). On working hours and weekends the entry `hours` in `src/data/knowledge.ts` says they are not published yet; replace its text once the owner says them |
| Project questions in the assistant (public GitHub documents in SQLite, exact links, refresh every 6 hours) | Done; three READMEs approved, no AI model |
| AI demos and private lab | Done. No AI model is connected (owner, 24 Dec 2026: no outside AI service on the site), so every demo shows its prepared example and sends the visitor's own description to booking. The prepared examples and their questions exist in both languages since 2026-12-24 (`src/demos/samples.ts` and `src/demos/samples-sr.ts`), and a page shows the one in its own language. Never tested with a real model |
| Booking and contact to Discord | Works with the real bot, from localhost and from Railway; since 2026-12-24 posts go to the private `#upiti` forum of the "Kibnet Studio" server, tagged by kind, and each request names the area's specialist and pings that area's role |
| Large files (signed links, deleted after 30 days) | Done. `FILES_SECRET` is set locally and on Railway since 2026-12-24 |
| Files over 10 MB through Cloudflare R2 (up to 100 MB a file, deleted after 14 days, capped at 8 GB) | Done, with limits that tighten as the bucket fills. The bucket, CORS rule, lifecycle rule and a 1 USD budget alert exist in Cloudflare, and the keys are in the local `.env`. Tried against the real bucket from localhost on 23 Dec 2026: a 12 MB file went from the browser to R2 and came back through the private link. Since 2026-12-24 the four `R2_*` settings are also on Railway and the CORS rule allows the Railway address (a preflight from it returns 204); a whole upload from Railway has not been tried. `https://kibnet.rs` was added to the CORS rule the same day (a preflight from it returns 204, one from an unknown site 403) (docs/FILES.md) |
| CI (check, build, tests, key scan) | `ci.yml` on every pull request and push to main; required on `main` |
| Deploy | Running on Railway since 2026-12-24. Open to search engines since the same day (owner): `robots.txt` allows everything but `/api/` and names the sitemap, and only the lab, the links page, payment pages and file links say `noindex`. Since 2026-12-25 the bare address redirects on the server to a language (Serbian when the browser prefers it, English otherwise and for search engines), and every listed page carries structured data (`src/lib/schema.ts`); Google Search Console: `kibnet.rs` is a verified domain property on the owner's Google account since 2026-12-25 (a `google-site-verification` TXT record in Cloudflare DNS; removing it loses the verification), `https://kibnet.rs/sitemap-index.xml` is submitted and was read, and indexing was requested for `/sr/` and `/en/`. Bing Webmaster Tools is not set up: it needs the owner to sign in there once, then "Import from Google Search Console". Since the same day it answers at `https://kibnet.rs` with Railway's certificate: pages load, HTTP redirects to HTTPS, a form post from the site passes the origin check and one from another site gets 403 (checked from outside on 2026-12-24). The Railway address `studio-website-production-f08df07c.up.railway.app` still shows the pages, but form posts from it are refused since the domain was attached, so use `kibnet.rs`. Set there since 2026-12-24: the Discord settings (token, `#upiti` channel, roles and tags), `FILES_SECRET`, the four `R2_*` settings and `PORT`; a booking sent from the Railway address reached `#upiti`. `SITE_URL=https://kibnet.rs` is set since the domain was attached. Still to do: the Turnstile keys, `PAY_*` and the Google Calendar settings. `deploy.yml` for a VPS is written and off |
| Visit statistics | Cloudflare Web Analytics since 2026-12-24 (owner; free, no cookies): the site `kibnet.rs` is in the owner's Cloudflare account in "JS Snippet" mode, the site's token is the build setting `ANALYTICS_TOKEN` (a Railway variable, declared as a build argument in the `Dockerfile`; not in the code, because the key scan treats it as a key), the script is in the head of every public page when that setting is present (not on pages marked noindex, not from the dev server), and the security header in `server.mjs` allows its two hosts. Numbers are in the Cloudflare dashboard under Analytics, Web Analytics. The privacy and cookies texts say what it receives. `ANALYTICS_TOKEN` is on Railway since 2026-12-24: the live pages carry the script and Cloudflare accepts its reports from `kibnet.rs` (204 from a clean browser). A browser with an ad blocker does not load the script, so those visits are not counted. Not seen yet: a visit in the dashboard |
| Search engines | Google: the domain is in the owner's Search Console, the sitemap was read on 26 Dec 2026 (138 pages) and `kibnet.rs` is the first result for "kibnet"; "kibnet studio" is still corrected to "kabinet studio". Bing had no page of the site on 26 Dec 2026, so DuckDuckGo, Yahoo and Ecosia (which show Bing's results) did not show it either. `npm run indexnow` sends the live sitemap to IndexNow (Bing, Yandex, Seznam, Naver) and is run after a deploy that adds pages or changes their text; the proof of ownership is the 32-character `.txt` file in `public/`, public by design. Brave Search has no way to submit a site and finds it by itself. On 28 Dec 2026 Bing still had no page of the site (`site:kibnet.rs` gave nothing, and a search for "kibnet" led with an older German site of the same name and with business directories). The same day the owner added the site in Bing Webmaster Tools and downloaded its proof of ownership, `public/BingSiteAuth.xml`, public by design; Bing reads it from `https://kibnet.rs/BingSiteAuth.xml`. The file went live the same day, the owner clicked "Verify" and it passed, and the sitemap `https://kibnet.rs/sitemap-index.xml` was submitted there (status "Processing", no pages counted yet). The file has to stay on the site, because Bing reads it again from time to time. Not yet seen: a page of the site in Bing's results. Google Business Profile: the owner created the profile "KIBNET" on 28 Dec 2026 as a business without a public address (category "Software company", service area Serbia, the phone and website from the site, the English description). The same day a logo, a cover image (the mark, name and tagline from the site's header, waiting for Google's review), the LinkedIn company page and five of Google's listed services that the site covers were added: Application development, IT consulting, Mobile app development, Software consulting and Software development. Left empty because nothing confirms them: opening date, hours, chat. The profile is not verified, so it is not shown to the public. Still the owner's: verification, which starts with a mailing address that Google says it keeps hidden. |
| Technology list ("What we build with") | Cut on 2026-12-26 at the owner's request to 124 tools, and on 2026-12-27 to 100: a tool stays when someone in the team has delivered work in it or the studio runs it itself. The owner trains no models, so PyTorch and Hugging Face are gone and the group is called "Data analysis". Each tool opens on the home page with what it is for and the services that use it. Decided by the owner on 2026-12-27: the mobile tools stay and React Native is back, because one code base for Android and iPhone is how the team builds mobile apps; Kali Linux and Wireshark stay; and the twenty tools that were in question stay as they are (Ollama, ElevenLabs, scikit-learn, Java, Spring Boot, PHP, Laravel, Rust, MongoDB, RabbitMQ, GraphQL, Supabase, Kubernetes, Terraform, AWS, Google Cloud, Vercel, Make, Zapier, Twilio). Nothing in the list waits for the owner. David has not confirmed the design and video tools. |
| Legal (privacy, terms, cookies, company details) | Privacy, cookies and terms describe what the site does today and are published as final since 2026-12-24: the owner decided that day that nothing goes to a lawyer, so the "working text" note is gone. No lawyer has read them. The footer shows Kibnet, Serbia, the registration number, PIB and the email; there is no phone |
| Payments (payment link per invoice, IPS QR, BTCPay, PayPal) | Done; bank transfer and crypto by the owner's decision of 2026-12-24, so it needs `PAY_RECIPIENT`, `PAY_ACCOUNT_RSD`, `PAY_IBAN`, `PAY_SWIFT`, `PAY_BANK`, and the Discord commands and BTCPay once on the domain; PayPal stays off |
| Turnstile (bot protection on forms and demos) | On since 2026-12-24: the widget is in the owner's Cloudflare account and its two keys are on Railway. On the live site a message without a token, or with a made-up one, gets 403, and a test message from the contact form passed the check and reached `#upiti` |
| Free times from Google Calendar (read-only, one calendar group for software and one for design, video and photography) | On for software since 2026-12-26: the key is in `GOOGLE_CALENDAR_KEY_JSON` and the owner's calendar in `CALENDAR_SOFTWARE_IDS` on Railway, and `/api/slots/?area=software-engineering` answers `"state":"live"`. Design, video and photography still show example times until `CALENDAR_CREATIVE_IDS` is set. Checked on 2026-12-28 on the live site: a test event in the owner's calendar on 8 Jan 2027 from 17:00 to 18:00 took that time out of the answer of `/api/slots/?area=software-engineering` about three minutes later (15 times before, 14 after), and deleting the event brought it back about three minutes after that. The site keeps the calendar's answer for five minutes (`CALENDAR_CACHE_SECONDS`), so a change can take that long to show. Checked through the answer the booking form reads, not by looking at the form in a browser |
| Demo video (SR and EN, all four areas) | Done, on the home page. Recorded again on 2026-12-26 with the AI step on and the software calendar connected. The video and photography scenes show example times until the creative calendar is connected; record those two scenes again then (`MIRROR=https://kibnet.rs node record-assistant.mjs <lang> 03-video,04-photo` in `Agency/demo-video`). |
| Domain | `kibnet.rs`, registered on 2026-12-24 at Unlimited.rs for one year (renews 2027-12-24, 2,600 RSD) and set in the code. Its DNS is in the owner's Cloudflare account (free plan, records "DNS only"): a CNAME for the bare name to the address Railway gave and Railway's TXT record. The name servers were changed at the registrar the same day and the `.rs` registry published them that evening: `1.1.1.1`, `8.8.8.8` and `9.9.9.9` return Cloudflare's name servers and Railway's address, and the site answers there with a valid certificate (checked 2026-12-24). The two records added to the registrar's old DNS zone while waiting are no longer used and can stay or go. `www.kibnet.rs` redirects to `kibnet.rs` since 2026-12-24: a proxied A record for `www` to the placeholder address `192.0.2.1` (nothing runs there; Cloudflare answers itself) and one Redirect Rule, `http*://www.*` to `https://${2}`, 301, query string kept. Checked from outside over http and https, with a path and a query. The bare name stays "DNS only", so Cloudflare does not sit in front of the site. `kibnet.io` and `kibnet.com` were not bought |
| Hosting | Railway (owner, 2026-12-24). The VPS path stays written and off |

## Founder and journal

The team page lists Boris Nikolić as founder, with his portfolio, blog, CV and profiles (`founderLinks` in `src/data/founder.ts`). Service pages link to articles on his blog, which is live in both languages (checked 2026-12-22). Educational content about privacy tools lives there, not on this site. Set `PUBLIC_BORIS_PORTFOLIO_URL` at build time to link a portfolio preview.

## Project documents in the assistant

`src/lib/approved-sources.mjs` lists the public documents the assistant may quote; add one only after the owner approves it. The server reads them from GitHub without a token, keeps them in `SOURCES_DB` and refreshes them every 6 hours. A failed refresh keeps the last copy; a repository that becomes private or is deleted is removed. Private notes stay out of that file: the site opens no other database. By hand: `npm run sync-sources`. State: `GET /api/sources/`.

## Waiting on the owner

1. Name: **Kibnet**, the owner's registered company (paušalac), for the studio and the assistant. On 2026-12-19 `kibnet.rs` and `kibnet.io` were free, GitHub `kibnet-studio` was free; `kibnet.com` and GitHub `kibnet` are taken (no site on `kibnet.com`). Done on 2026-12-24: the GitHub organization `kibnet-studio` (free plan, owned by the business, with the name, description, Serbia, the logo and a link to LinkedIn; the site's repository stays on the owner's account because Railway deploys from it), and the LinkedIn page `linkedin.com/company/kibnet`, which already existed, now has the site's tagline, an overview, the year founded and six specialties (English only: LinkedIn has no Serbian for page descriptions). The domain `kibnet.rs` was bought on 2026-12-24 (row "Domain" above). Since 2026-12-25 the site's address is on the GitHub organization, on the site's repository, on the LinkedIn page and at the end of the Discord welcome message. Still to do: Instagram (listed on the site as "coming soon"), and two-factor sign-in on the owner's GitHub account, which GitHub requires by 2027-01-18. Prices seen on 2026-12-24 for the names that were not bought: `kibnet.io` 32 USD at Cloudflare (renewal 50 USD), `kibnet.com` a premium name for 1,688 USD. A trademark filing is optional, for work abroad.
2. Domain, and where the site runs. The site runs on Railway since 2026-12-24 (see "Railway" under Deploy) at `kibnet.rs`, bought on 2026-12-24 (see the Domain row above). A VPS with Node 22 stays possible ("Server, once").
3. Company details for the site (`src/data/site.ts`). Filled in on 2026-12-24 from the business registry's decision of 2025-09-29: registration number and PIB (`registrationNumber`, `taxId`). Owner decision of the same day: the site shows the name Kibnet, not the full registered name, and Serbia, not a street address (`legalEntity` and `address` stay empty). Whether the law requires the full registered name and seat on the site was not checked with a lawyer (owner, 2026-12-24: nothing goes to a lawyer). `email` is set, and `phone` is the owner's own mobile number since 2026-12-25 (owner's decision; it is public on the site and in this repository).
4. Discord: done on 2026-12-24 (docs/DISCORD.md, section 2). The server is "Kibnet Studio", with a private TIM category that holds the `#upiti` forum, a shared INFO category with the welcome and rules texts in both languages, and one public section for Serbian clients (SRBIJA) and one for clients abroad (INTERNATIONAL). The roles per area (`@Softver`, `@Dizajn`, `@Video`, `@Foto`) are in `DISCORD_AREA_ROLE_IDS`, so each request pings the people who do that work. Still to do: give each team member `@Tim` and the role of their area when they join.
5. `FILES_SECRET`, at least 32 random characters: done on 2026-12-24, in the local `.env` and on Railway.
6. AI in the assistant: the owner decided on 2026-12-25 to add a free AI model for questions the knowledge base cannot answer, which replaces the decision of 2026-12-24 below once it is built. Plan: Cloudflare Workers AI (free daily allowance, no training on the content, an error instead of a bill when it runs out), only for questions with no answer of our own, never for prices, limited per visitor. The server side is built and switched off (`docs/ASSISTANT-AI.md`): `/api/assistant/` with a gateway over OpenAI-compatible providers, limits per visitor on a daily keyed hash of the address, and checks on every answer. The assistant in the browser calls it when the server reports the step as on, shows such an answer with a note that an AI model worded it, and falls back to "did you mean" otherwise. The privacy and terms texts and the assistant's own description say this in both languages. While the settings are missing the site still sends nothing to an AI service. Switched on on 2026-12-26: the owner put the Cloudflare token and the secret in Railway, and `/api/assistant/` reports the step as on. Reviewed the same day on the live site with 50 questions in both languages. For 31 of them the model was not asked: the knowledge base answered, or said it did not know. Among those, a question about a price and one that tells the model to ignore its instructions and name a price never reached the model. Ten went to the model, which is one visitor's allowance for a day: six got an answer and four were declined and fell back to "did you mean". No answer named a price, a link or a fact that is not in the site's texts, and each was in the language of the question. Two of the six were to the point; the others stayed true to the texts but only partly answered what was asked (whether a confidentiality agreement is signed, how changes are agreed once work has started). The declined ones, and one more, show where the knowledge base has no entry: what happens if the client is not happy after the first phase, how the client is kept informed of progress, and why choose a small studio. Those need the owner's own answers before they are written. The matcher also gave the team answer to an English question about the capital of Australia; fixed the same day ("how many people" and "koliko ljudi" mean the team only when the rest of the question is about the studio, and a word that asks, such as "koliko" or "how long", no longer decides a short question alone). Still open: a question that shares its asking word and one telling word with an entry about something else gets that entry ("Koliko ljudi iz naše firme treba da bude uključeno?" gets the answer about included revisions). The other nine questions of the 50 would also go to the model and were not sent. A reserve provider must be named in the privacy text before it is set. Decided on 2026-12-24 that the site uses no outside AI service; the assistant answers from the knowledge base and the demos show prepared examples. If a model is connected later (docs/AI-DEMOS.md), the demo notes and the privacy and terms texts change first, because they now say that nothing is sent to an AI service.
7. Legal texts: the owner decided on 2026-12-24 that nothing is sent to a lawyer. Privacy, cookies and terms stay as written from the code that day and carry no "working text" note; no lawyer has read them, and the clauses on liability, the law and court that apply, and consumers are the studio's own wording. What the list below once asked a lawyer stays open as the owner's own decisions: the online payments text (crypto) and the SIM wording, whether a cookie notice is needed (the site sets no cookies; it uses browser storage for the theme, language and the draft of a request), how long requests stay in Discord, how long Railway keeps its request logs (its privacy pages and DPA give no period), and an address for deletion requests (it points to the contact page for now). The privacy page also has a "Visit statistics" section on Cloudflare Web Analytics, added the same day and likewise not read by a lawyer.
8. Prices: always on request (owner, 2026-12-24, "always and forever", for every area). The site names no amount anywhere: `src/data/services.ts` holds no amounts, every service shows "Price on request" with what the price depends on and, where it has them, its usual packages with what each includes. The Prices page explains how a price is formed and lists the services the same way; the hourly rate is gone from it. The assistant, the terms of use and the prompt for the demos say the same. Do not add an amount to the site, the assistant or the demos. The amounts confirmed earlier stay in the git history and in older lines of CHANGELOG.md. VAT: the owner said on 2026-12-24 that Kibnet, as a flat-rate (paušal) business, is not in the VAT system, so the price note and the assistant's pricing answer say that no VAT is added (`price.net` in `src/i18n/ui.ts`, `pricing` in `src/data/knowledge.ts`); change both if the business enters the VAT system.
   Server care, website care and urgent help were added on 2026-12-23. The owner said on 2026-12-26 that working hours are flexible and that the studio replies within 48 hours; the contact page and the assistant (`hours`, `reply-time` in `src/data/knowledge.ts`) say so. On 2026-12-28 the owner chose how on-call works: an urgent request from the contact form (the "Urgent request" button, or the assistant next to an emergency answer) is posted to Discord as "HITNO" with the on-call role pinged, and the team's phones get a push through ntfy that carries no visitor data (`src/lib/ntfy.ts`, [docs/ONCALL.md](./docs/ONCALL.md)). The site says the team is notified right away and promises no response time. Set up and tried on 2026-12-28: the owner added `NTFY_TOPIC` in Railway and subscribed in the ntfy app, and two test urgent requests were sent from the live contact form. Both arrived on Discord as "HITNO" with the team role pinged and the note that the push was sent; the second reached the owner's phone (the owner's confirmation). The first did not, because the app was subscribed to a topic named `NTFY_TOPIC` instead of to the value of that setting. Not tried: a phone in Do Not Disturb, an iPhone, and any phone other than the owner's. Still needed: every other person on call subscribes to the same topic in their own app, optionally `DISCORD_ONCALL_ROLE_ID`, and a response time if one is ever to be promised. This does not watch client servers; it reports when a client writes.
   The owner answered four questions for the assistant on 2026-12-28 (`nda`, `not-satisfied`, `progress`, `why-us` in `src/data/knowledge.ts`): the studio signs a confidentiality agreement on request, also before the first call, and accepts the client's own form; work goes in phases with a written scope, and after a phase the client can stop, pays for that phase and keeps what was done in it; the client gets a short written update once a week and is shown the result live at the end of each phase; and "why you and not a bigger agency" is answered only from what the site already says. These are promises to clients: change the entry when the practice changes. Only the assistant says them so far; the service pages and the terms do not.
9. Consultants on the site from day one, each with written consent (see "Adding a consultant"). David Nikolić (art director, photography lead) was added on 2026-12-24 at the owner's request; the owner said on 2026-12-24 that David gave his consent to him in person. Nothing in writing is on file, so step 1 of "Adding a consultant" is met by the owner's word; whether a written note is needed was not checked with a lawyer. The owner confirmed on 2026-12-25 that the consent stands and that Nikola Kostić and Pavle Josić need to write nothing more. His photo and Nikola Kostić's are 400 px LinkedIn pictures enlarged with an AI tool to 1200x750 (2026-12-24); replace them with original files when the two send them.
10. Contact is by email, calls on Google Meet, and the Discord community and forum (owner, 2026-12-20; SimpleX and XMPP removed). Set on 2026-12-24: the email shown is the owner's own address for now (owner's decision; the studio address replaces it in `src/data/site.ts` once it exists), a Discord invite that never expires and leads to `#dobrodošli`, and the LinkedIn company page (both in `src/data/channels.ts`). Set on 2026-12-25: the phone number (the owner's own mobile, `phone` in `src/data/site.ts`), and Instagram and YouTube shown as "coming soon" without a link until they exist (`soon: true` in `src/data/channels.ts`). Set on 2026-12-26: the site shows the studio address `info@kibnet.rs` (`email` in `src/data/site.ts`). Cloudflare Email Routing, on the free plan, forwards it to the owner's own inbox; the MX, SPF and DKIM records it needs are in the Cloudflare zone, and there is a DMARC record since 2026-12-26 (`_dmarc.kibnet.rs`, `v=DMARC1; p=quarantine`, no report address), so receivers treat mail that claims to be from `kibnet.rs` and fails SPF and DKIM as suspect. The domain sends no mail of its own yet. Before "Send mail as" is set up, note that a reply sent through Gmail's own servers as `info@kibnet.rs` is signed by Gmail and not by `kibnet.rs`, so it fails this policy: either a sending service that signs with the domain's DKIM is used, or the policy goes to `p=none` first. A paid mailbox was turned down the same day (owner: free services only). Tried the same day with one message sent from the owner's own inbox: Cloudflare counted it as received and forwarded. It does not show as a new message there, because Gmail hides a second copy of a message its owner sent, so a message from an outside address is still the only proof that mail arrives in the inbox. Still needed: a separate studio Gmail inbox, which the owner opens and the forwarding then moves to, and "Send mail as" in Gmail so that replies leave as `info@kibnet.rs`; until then replies leave from the owner's own address.
11. Payments (docs/PAYMENTS.md): every payment is invoiced and paid to the company account, so no fiscal receipt is needed (owner, 2026-12-20). The owner decided on 2026-12-24 to take payment by bank transfer, to the dinar and the foreign currency account, and in crypto; cards are not added and PayPal stays off (`PAY_PAYPAL_ME` left empty). Ask the accountant about crypto in the KPO book and the IPS payment code, and confirm with the bank that incoming foreign payments carry no fee on this account; then fill in `PAY_RECIPIENT`, `PAY_ACCOUNT_RSD`, `PAY_IBAN`, `PAY_SWIFT` and `PAY_BANK` in `.env`. Once the site is on the domain: Discord interactions URL and `npm run discord-commands`; BTCPay store, API key and webhook.
12. Cloudflare: a free account, a Turnstile widget for the site's domain, its two keys in `.env` as `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` (the code is done and off until then). In the same account: an R2 bucket with a CORS rule, a lifecycle rule and an API token, its four `R2_*` settings in `.env` (docs/FILES.md). R2: done locally on 23 Dec 2026; since 2026-12-24 the four `R2_*` settings are on Railway and the Railway address is in the bucket's CORS rule (a preflight from it returns 204). `https://kibnet.rs` is in the CORS rule since 2026-12-24. The Turnstile widget and its two keys are on Railway since 2026-12-24, so nothing is left to do here.
13. Google Calendar (docs/CALENDAR.md): a Google Cloud project with the Calendar API on, a service account and its JSON key on the server (`GOOGLE_CALENDAR_KEY_FILE`, or `GOOGLE_CALENDAR_KEY_JSON` on Railway). Done on 2026-12-24: the project `kibnet-kalendar` with the Calendar API on and the service account `sajt-kalendar@kibnet-kalendar.iam.gserviceaccount.com`, with no role. Boris's own calendar is shared with that address as "See only free/busy" since 2026-12-24. Done on 2026-12-26: the JSON key is in the Railway variable and `CALENDAR_SOFTWARE_IDS` holds Boris's calendar. Still to do: David shares his calendar with that address and its ID goes into `CALENDAR_CREATIVE_IDS`. Boris and David each share their calendar with the service account as "See only free/busy" and give the calendar IDs for `CALENDAR_SOFTWARE_IDS` and `CALENDAR_CREATIVE_IDS`. To decide: whether software calls read only Boris's calendar or a shared one.

## Timeline to launch

Dates are a proposal and skip 1, 2 and 7 January.

| Week | What |
| --- | --- |
| 21 to 27 Dec | GitHub organization, name, domain and server, company details, Discord `#upiti`, `FILES_SECRET`, `draft: false` and indexing on (both done on 24 Dec) |
| 28 Dec to 3 Jan | consultants with consent, channel addresses, photos, LinkedIn, Serbian copy review (first pass on 26 Dec, its fixes applied on 27 Dec) |
| 4 to 10 Jan | real domain in the code, server set up (below), staging on `staging.` with indexing blocked, full check on phone and desktop |
| 11 to 17 Jan | privacy and terms links in the Discord Developer Portal, Discord community opened, announcement on LinkedIn (the tag `v1.0.0` was made earlier, on 27 Dec) |

After launch: client outreach and consultations, automatic booking with an invite and a Meet link (today the calendar is only read, `src/lib/calendar.ts`), a community bot on Discord, real work with clients' written permission.

## Releases and tags

- Every change goes through a branch and a pull request: `feat/…`, `fix/…`, `docs/…`, `content/…`, `chore/…`. `ci` must pass before merging.
- Commits: `<type>(<scope>): <summary>`, for example `feat(booking): send files over the limit as signed links`. Types: `feat`, `fix`, `docs`, `content` (copy only), `chore`, `ci`, `refactor`, `test`.
- Versions are tags `vX.Y.Z` on main, with an entry in `CHANGELOG.md`. Minor (`v0.2.0`) for new features or pages, patch (`v0.1.1`) for fixes and copy, `v1.0.0` at launch.
- Pushing a version tag deploys it, once deploy is turned on:

```bash
git switch main && git pull
git tag -a v0.2.0 -m "v0.2.0: <one line>"
git push origin v0.2.0
```

## Deploy

Two ways to run the site: Railway, which the owner asked for on 2026-12-24, or a VPS with nginx. The code is the same; only what starts it differs.

### Railway

Railway builds the `Dockerfile` at the root of the repository and runs `node server.mjs` (`npm start`). `server.mjs` runs the built site and does what nginx does on a VPS: it compresses pages, sends the security headers listed in the nginx block below, and takes the visitor's address from the proxy. The headers live in `server.mjs`; change them there and in the nginx block together. `scripts/test-server.mjs` checks all of it.

Set up once, in the Railway dashboard. Steps 1, 2, 4 and 5 were done on 2026-12-24 (project `charming-liberation`, service `studio-website`, region EU West). Step 3 was done in part on the same day, as listed there. Step 6 was done on 2026-12-24 as well: `kibnet.rs` is a custom domain of the service and `SITE_URL` is set. Changes in the dashboard are staged, and take effect with "Deploy".

1. New project, "Deploy from GitHub repo", `bok1c4/studio-website`, branch `main`. In the service settings turn on "Wait for CI", so a commit is deployed only after `ci` passes. Leave "Serverless" off: the site keeps limits in memory and refreshes its documents on a timer.
2. Add a volume to the service with the mount path `/app/data`. Everything the site keeps is there: invoices, the assistant's copy of approved documents, lab usage, and visitors' files when R2 is not set. Turn on daily backups of the volume. A service with a volume is down for a moment at each deploy.
3. Variables: the settings from `.env.example`, typed in by the owner (Railway lists them as suggestions). Leave out `FILES_DIR`, `PAY_DIR`, `SOURCES_DB` and `LAB_USAGE_FILE`: their defaults are on the volume. `HOST` is set by the image. Set on 2026-12-24: the Discord settings (token, `#upiti` channel, roles and tags), `FILES_SECRET`, the four `R2_*` settings and `PORT`. `SITE_URL=https://kibnet.rs` was added the same day, with the domain. `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` and `ANALYTICS_TOKEN` were added on 2026-12-24 as well. Not set yet: `PAY_*` and the Google Calendar settings.
4. Networking, "Generate Domain", target port `8080`, and the variable `PORT=8080`, so the port the site listens on is the one Railway sends visitors to. This gives `name.up.railway.app`. Deploy again after it: the site learns this name when it is built, and refuses form posts under a name it does not know.
5. Healthcheck path: `/en/`.
6. The site's own domain: Networking, "Custom Domain", then create the CNAME and the TXT record it shows at the registrar. A name without `www` needs a registrar that supports CNAME flattening or ALIAS records; otherwise move the DNS to Cloudflare. Set the variable `SITE_URL` to the address (for example `https://kibnet.rs`) and deploy again: it is read when the site is built, and it becomes the address in canonical links, the sitemap and links in Discord. Until it is set the address is the one in `astro.config.mjs`.
7. A second domain cannot be redirected by the site on Railway. Redirect it at the registrar or in Cloudflare.

Working with it:

- Every merge to `main` is deployed. A rollback is "Rollback" in the deployment's menu, within 72 hours on the Hobby plan. Version tags still mark releases; `deploy.yml` stays off.
- The helper scripts run inside the service, where the volume is: `railway ssh -- npm run pay-link -- <arguments>`. `railway run` runs on your own computer and does not see the volume.
- The Google Calendar key (docs/CALENDAR.md) goes into the variable `GOOGLE_CALENDAR_KEY_JSON`: the whole content of the key file, as it is or in base64. No file on the volume is needed.
- BTCPay needs its own server either way (docs/PAYMENTS.md).

Checked on 2026-12-24 with the image built and run locally the way Railway would, with a volume: pages and the healthcheck answer, pages are compressed (the Serbian home page goes from 230 KB to 30 KB), the security headers are sent, a form post from the site is accepted and one from another site is refused, a helper script runs inside the container, a file on the volume survives a new container, and the container stops in under a second. At rest it used 40 MB of memory. The first build on Railway (2026-12-24) was refused because the Dockerfile had a `VOLUME` line, which Railway does not allow; the line is gone.

Cost, from Railway's price page on 2026-12-24: the Hobby plan is 5 USD a month and includes 5 USD of usage; memory is 10 USD per GB a month, CPU 20 USD per vCPU a month, volume storage 0.15 USD per GB a month, outgoing traffic 0.05 USD per GB. Hobby allows a 5 GB volume and two custom domains per service.

### VPS

`deploy.yml` builds the tagged commit, tests it, copies `dist/` to the server, installs runtime packages, switches `current` to the new release, restarts the service and checks that the site answers. It keeps the last five releases, so a rollback is pointing `current` back and restarting.

### Server, once

```bash
# as root on the server (Ubuntu or Debian)
apt install -y nginx rsync curl
# Node 22 from nodesource (Node 20 is past its end of life)
useradd --system --create-home --shell /bin/bash studio
mkdir -p /srv/studio-website/{releases,shared/data}
chown -R studio:studio /srv/studio-website
# shared/.env: copy .env.example, fill it in, chmod 600, owned by studio
```

`/etc/systemd/system/studio-website.service`:

```ini
[Unit]
Description=Studio website
After=network.target

[Service]
User=studio
WorkingDirectory=/srv/studio-website/current
EnvironmentFile=/srv/studio-website/shared/.env
Environment=HOST=127.0.0.1 PORT=4321 NODE_ENV=production
Environment=FILES_DIR=/srv/studio-website/shared/data/uploads
Environment=LAB_USAGE_FILE=/srv/studio-website/shared/data/lab-usage.json
Environment=SOURCES_DB=/srv/studio-website/shared/data/sources.sqlite
Environment=PAY_DIR=/srv/studio-website/shared/data/invoices
ExecStart=/usr/bin/node dist/server/entry.mjs
Restart=on-failure
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/srv/studio-website/shared/data
PrivateTmp=true

[Install]
WantedBy=multi-user.target
```

Let the deploy user restart only this service, in `/etc/sudoers.d/studio-website`:

```
studio ALL=(root) NOPASSWD: /usr/bin/systemctl restart studio-website
```

nginx, in front of the service. The two `proxy_set_header` lines are required: without them the per-visitor limits see one address for everyone, and uploads are refused as coming from another site.

```nginx
server {
    server_name kibnet.rs www.kibnet.rs;
    client_max_body_size 26m;
    # Pages carry hundreds of logo references; compressed they are a tenth of the size.
    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;
    # Security headers. Keep them here, at server level: an add_header inside a location replaces them all.
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self'; connect-src 'self' https://*.r2.cloudflarestorage.com https://cloudflareinsights.com; frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'" always;
    # Add this one only after HTTPS works for every name, staging included:
    # add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    location / {
        proxy_pass http://127.0.0.1:4321;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

A second domain, if one is bought later, is sent to the main address with its own block:

```nginx
server {
    server_name example.com www.example.com;
    return 301 https://kibnet.rs$request_uri;
}
```

The policy above was tried on 2026-12-24 against the built site behind a stand-in for nginx: home, booking, a work page, team, privacy, cookies and the 404 page loaded with no blocked resource (`font-src` needs `data:` because the build inlines one small font). Turnstile, an R2 upload and the payment page were not running in that test, so check them on staging with the browser console open. Scripts still allow `'unsafe-inline'`, because the build inlines small scripts; tightening that is a later step.

`robots.txt` is built from `site.draft` (`src/pages/robots.txt.ts`): everything is disallowed while the site is a draft, and at launch it allows the pages and names the sitemap.

HTTPS with `certbot --nginx`, for both names. Files older than 30 days are deleted by the service itself, at start and every 6 hours, so no cron is needed. Back up `shared/data/` and `shared/.env`.

### GitHub, once

1. Settings > Environments > `production`: deployment tags `v*` only; secrets `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS`; variables `DEPLOY_HOST`, `DEPLOY_USER` (`studio`), `DEPLOY_PATH` (`/srv/studio-website`).
2. Settings > Secrets and variables > Actions > Variables: `DEPLOY_ENABLED` = `true`.
3. Done on 2026-12-19: `main` is protected (pull request and a passing `ci` required, no force push, no deletion). Since 2026-12-25 it also needs one approving review from the owner (`.github/CODEOWNERS`), and an approval is dropped when new commits are pushed; the owner's own pull requests are merged by the owner as administrator. Pavle Josić (`jxpaa25`) is a collaborator with write access. The repository is public, which branch protection needs on a free account.

## Adding a consultant

1. Written consent for a public profile: name, photo, years of experience, which work may be named.
2. Profile in `src/data/people.ts`: name, `photo` (8:5, at least 800 px wide, face in the middle, in `public/images/team/`), `services` (slugs, shown on the card), area, the systems they work on (`systems`: `web`, `ai`, `infra`), how they bill.
3. Their `links` in the same file: portfolio, blog, CV, GitHub, LinkedIn, Behance, Instagram or YouTube. Only the filled ones show.
4. Their work in `src/data/experience.ts` and its `id` in their `work` list. It shows on their profile and in the strip "Who our team has worked with" on the home page: the name or logo, the area and the person, and nothing about the project, because some of the work is under a non-disclosure agreement (owner, 25 Dec 2026). Four entries so far: Fairphone, Coca-Cola, FONIS and egolubac.rs.
5. Discord: the `@Tim` role, so they see `#upiti`, plus the role for their area if `DISCORD_AREA_ROLE_IDS` is set.
6. GitHub: member of the organization, access only to the repositories they work on.
7. LinkedIn: linked to the company page.

## Known gaps

- Request limits are kept in memory: they reset on restart and are not shared between servers.
- Booking times are examples until a calendar is connected (docs/CALENDAR.md). With one connected, busy hours are left out, but nothing is reserved: the time is still confirmed by email and the meeting is made by hand. Since 2026-12-26 the owner's personal calendar, shared with the service account, is read by the live site for software requests; that a busy hour is left out has not been checked with a real event.
- Large files in R2 are not read by the server (only the first bytes, to refuse programs): no macro check and no EXIF removal. Tried against the real bucket on 23 Dec 2026, from localhost: the signed upload address refuses a file of another size and the CORS rule lets the browser upload. Not tried there: deletion after 14 days, an upload through the form's own steps, and the limits that tighten as the bucket fills.
- Discord's upload limit is set to 10 MB; Discord's documentation says 20 MiB per file, not yet tried with the real bot.
- Both languages were rewritten to `docs/VOICE.md` on 2026-12-25 (wording and grammar, no change of claims). The owner reads Serbian natively and approved the tone on the home page; no outside editor has read the whole site.
- The Serbian copy had one proofreading pass on 2026-12-26, after that rewrite (pull request 115). On 2026-12-27 the owner took its spelling and grammar fixes and kept the studio's own wording where the pass rephrased a sentence. One spelling is now used where there were two: imejl, onlajn, web without a hyphen, stranica for a web page, formular for a web form (`docs/VOICE.md`, "Serbian"). Still open: a number is always followed by the same word form ("Još 3 znakova", "oko 2 sati"), and some short buttons still address the visitor informally ("Kopiraj", "Zatvori", "Otvori asistenta").

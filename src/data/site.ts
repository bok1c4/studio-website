import type { Loc } from '../i18n';

/**
 * Single place for facts that are still unconfirmed.
 * Everything marked TODO must be confirmed by the founders before launch.
 */
export const site = {
  // Brand name of the studio and its assistant, chosen 2026-12-19 (replaces Krugbit). The registered company name may differ (legalEntity).
  name: 'Kibnet',
  descriptor: { en: 'IT consulting & solutions', sr: 'IT konsalting i rešenja' } as Loc,
  // What people type into a search engine. Google reads "kibnet studio" as a misspelling of another name, so the home title, the description,
  // the line above the home headline and the footer say it in full (owner, 28 Dec 2026). The logo and the header keep the name alone.
  searchName: 'Kibnet studio',
  // Other names people search for: the name of the Discord server and the domain. Given to search engines only (src/lib/schema.ts).
  alternateNames: ['Kibnet Studio', 'kibnet.rs'],
  // Set in astro.config.mjs (SITE).
  url: import.meta.env.SITE,
  // Confirmed: the company is physically based in Serbia. City / address not confirmed.
  country: { en: 'Serbia', sr: 'Srbija' } as Loc,
  // Email: the studio address since 26 Dec 2026. Cloudflare Email Routing forwards it to the owner's inbox (STATUS.md).
  // Phone: owner decision 2026-12-29: no phone number on the site. null = the contact page, the footer and the data for search engines leave it out.
  email: 'info@kibnet.rs' as string | null,
  phone: null as string | null,
  // Owner decision 2026-12-24: no street address on the site, only the country. null = the footer shows `country`.
  address: null as string | null,
  // Owner decision 2026-12-24: the site shows the name Kibnet only. null = the footer shows `name`.
  legalEntity: null as string | null,
  // Company registration number (matični broj) and tax number (PIB). Owner decision 2026-12-29: not on the site, so both stay null
  // and the numbers are kept outside this repository. Once set, they show in the footer, and the tax number in the data for search engines.
  registrationNumber: null as string | null,
  taxId: null as string | null,

  /** Shows what is still unconfirmed, with a "to be confirmed" tag. Off since 24 Dec 2026 (owner): a channel without an address and a description nobody checked are left out. */
  draft: false,
  /** A closed preview: shows the "draft preview" bar and keeps search engines out. Off since 24 Dec 2026 (owner). */
  preview: false,
  // Prices: always on request (owner, 24 Dec 2026). The site names no amount, so there is no price switch here.

  /** Integrations. None are connected yet — the UI says so instead of pretending. */
  integrations: {
    booking: false, // TODO: calendar / booking provider
    forms: false, // TODO: form backend or CRM
    assistant: false, // TODO: AI model + knowledge base (RAG)
    geo: false, // TODO: country-level IP lookup for language suggestion
  },
};

import type { Loc } from '../i18n';

/**
 * Single place for facts that are still unconfirmed.
 * Everything marked TODO must be confirmed by the founders before launch.
 */
export const site = {
  // Brand name of the studio and its assistant, chosen 2026-12-19 (replaces Krugbit). The registered company name may differ (legalEntity).
  name: 'Kibnet',
  descriptor: { en: 'IT consulting & solutions', sr: 'IT konsalting i rešenja' } as Loc,
  // Set in astro.config.mjs (SITE).
  url: import.meta.env.SITE,
  // Confirmed: the company is physically based in Serbia. City / address not confirmed.
  country: { en: 'Serbia', sr: 'Srbija' } as Loc,
  // TODO: email and phone. null = shown as "to be confirmed".
  email: null as string | null,
  phone: null as string | null,
  // Owner decision 2026-12-24: no street address on the site, only the country. null = the footer shows `country`.
  address: null as string | null,
  // Owner decision 2026-12-24: the site shows the name Kibnet only. null = the footer shows `name`.
  legalEntity: null as string | null,
  // Company registration number (matični broj) and tax number (PIB). Shown in the footer once set.
  registrationNumber: '68248175' as string | null,
  taxId: '115289215' as string | null,

  /** Shows the "draft preview" bar and placeholder tags. Set to false only at launch. */
  draft: true,
  /**
   * For prices with `approved: false` in services.ts. The confirmed ones always show.
   * true  = show them with a "draft" tag (internal review).
   * false = show "Quote on request" everywhere.
   */
  showDraftPrices: true,

  /** Integrations. None are connected yet — the UI says so instead of pretending. */
  integrations: {
    booking: false, // TODO: calendar / booking provider
    forms: false, // TODO: form backend or CRM
    assistant: false, // TODO: AI model + knowledge base (RAG)
    geo: false, // TODO: country-level IP lookup for language suggestion
  },
};

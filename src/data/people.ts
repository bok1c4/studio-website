import type { Loc } from '../i18n';
import type { PlateKind } from './services';

/**
 * Team profiles. Every specialist works as a consultant under contract,
 * paid by the hour or per project (founder decision, 19 Dec 2026).
 *
 * A profile without a name is a PLACEHOLDER for a role that exists at launch.
 * Fill in only verified facts, with the person's permission.
 */
export type Contract = 'hourly' | 'project' | 'hourly-or-project';
/** How the client is charged for this person's work. */
export type Billing = 'hour' | 'project' | 'product' | 'session';

/** A person's own pages, in the order they are shown. A plain address is the same in both languages. */
export const linkKinds = ['portfolio', 'blog', 'cv', 'github', 'linkedin', 'behance', 'instagram', 'youtube'] as const;
export type PersonLinks = Partial<Record<(typeof linkKinds)[number], string | Loc>>;

export interface Person {
  id: string;
  /** null until the person approves a public profile. */
  name: string | null;
  role: Loc;
  discipline: PlateKind;
  family: string; // family slug
  focus: Loc;
  contract: Contract;
  billing: Billing[];
  /** Years of professional experience; null until confirmed. */
  experienceYears: number | null;
  /** Show the years as "20+". */
  experiencePlus?: boolean;
  /** Which tabs of their area they work on (group ids, e.g. 'web', 'ai', 'infra'); shown as badges. */
  systems?: string[];
  /** Other areas this person also works in (family slugs). */
  also?: string[];
  /** Past work this person did, ids from data/experience.ts. */
  work?: string[];
  bio: Loc | null;
  languages: string[] | null;
  /** Path under public/, e.g. /images/team/photographer.jpg */
  photo: string | null;
  /** Portfolio, CV and profiles, with the person's permission; null until then. */
  links: PersonLinks | null;
}

const blank = { name: null, experienceYears: null, bio: null, languages: null, photo: null, links: null };

export const people: Person[] = [
  {
    ...blank,
    id: 'software-developer-1',
    // Consent to a public profile confirmed by the owner, 2026-12-22.
    name: 'Nikola Kostić',
    languages: ['sr', 'en'],
    links: {
      portfolio: { en: 'https://madebykole.dev/en', sr: 'https://madebykole.dev/sr' },
      cv: 'https://madebykole.dev/cv/nikola-kostic-cv.pdf',
      github: 'https://github.com/kole284',
      linkedin: 'https://www.linkedin.com/in/nikolakostic-dev',
    },
    role: { en: 'Software consultant and developer', sr: 'Softverski konsultant i programer' },
    discipline: 'tech',
    family: 'software-engineering',
    systems: ['web'],
    focus: { en: 'Websites, custom business applications and online payments', sr: 'Veb-sajtovi, poslovne aplikacije po meri i online plaćanje' },
    contract: 'hourly-or-project',
    billing: ['project', 'hour'],
  },
  {
    ...blank,
    id: 'software-developer-2',
    role: { en: 'AI and automation developer', sr: 'Programer za AI i automatizaciju' },
    discipline: 'ai',
    family: 'software-engineering',
    systems: ['ai'],
    focus: {
      en: 'Custom Odoo modules, AI that prepares data and imports, automation, AI assistants and system integration',
      sr: 'Posebni Odoo moduli, AI koji priprema podatke i uvoze, automatizacija, AI asistenti i povezivanje sistema',
    },
    contract: 'hourly-or-project',
    billing: ['project', 'hour'],
  },
  {
    ...blank,
    id: 'senior-engineer',
    role: { en: 'Senior software engineer', sr: 'Senior softverski inženjer' },
    discipline: 'tech',
    family: 'software-engineering',
    systems: ['infra', 'web', 'ai'],
    focus: {
      en: 'Business infrastructure, system architecture and technical lead on larger projects; mentor to the team',
      sr: 'Poslovna infrastruktura, arhitektura sistema i tehničko vođstvo na većim projektima; mentor timu',
    },
    contract: 'hourly-or-project',
    billing: ['project', 'hour'],
    experienceYears: 20,
    experiencePlus: true,
  },
  {
    ...blank,
    id: 'ui-ux-designer',
    role: { en: 'UI/UX designer', sr: 'UI/UX dizajner' },
    discipline: 'design',
    family: 'design-branding',
    focus: { en: 'Interfaces for websites and digital products', sr: 'Interfejsi za sajtove i digitalne proizvode' },
    contract: 'hourly-or-project',
    billing: ['project', 'hour'],
  },
  {
    ...blank,
    id: 'graphic-designer',
    role: { en: 'Graphic designer', sr: 'Grafički dizajner' },
    discipline: 'design',
    family: 'design-branding',
    focus: { en: 'Brand identity, print and social media design', sr: 'Vizuelni identitet, štampa i dizajn za društvene mreže' },
    contract: 'hourly-or-project',
    billing: ['project'],
  },
  {
    ...blank,
    id: 'video-editor',
    role: { en: 'Video editor', sr: 'Video montažer' },
    discipline: 'video',
    family: 'video-editing',
    focus: { en: 'Short-form series, reels and promotional edits', sr: 'Serije kratkih videa, rilsovi i promo video' },
    contract: 'hourly-or-project',
    billing: ['project', 'hour'],
  },
  {
    ...blank,
    id: 'video-editor-long',
    role: { en: 'Long-form video editor', sr: 'Video montažer za duže formate' },
    discipline: 'video',
    family: 'video-editing',
    focus: { en: 'YouTube videos, podcasts, interviews and multi-camera edits', sr: 'YouTube video, podkasti, intervjui i montaža sa više kamera' },
    contract: 'hourly-or-project',
    billing: ['project', 'hour'],
  },
  {
    ...blank,
    id: 'ai-video-creator',
    role: { en: 'AI video creator', sr: 'Kreator AI videa' },
    discipline: 'video',
    family: 'video-editing',
    focus: { en: 'AI-generated scenes, AI voice-over, translation and dubbing', sr: 'Scene generisane uz AI, AI naracija, prevod i sinhronizacija' },
    contract: 'hourly-or-project',
    billing: ['project'],
  },
  {
    ...blank,
    id: 'photographer',
    role: { en: 'Photographer', sr: 'Fotograf' },
    discipline: 'photo',
    family: 'photography',
    focus: { en: 'Product, brand, portrait and event photography', sr: 'Fotografija proizvoda, brenda, portreta i događaja' },
    contract: 'hourly-or-project',
    billing: ['hour', 'product', 'session'],
  },
];

/** Everyone who works in an area: their main area, or one they also cover. */
export const teamFor = (family: string) => people.filter((p) => p.family === family || p.also?.includes(family));

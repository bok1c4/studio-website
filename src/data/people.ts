import type { Loc } from '../i18n';
import type { AreaPlate, PlateKind } from './services';
import { founder, founderLinks } from './founder';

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
  /** Artwork shown until there is a photo, when it differs from the discipline's. */
  plate?: AreaPlate;
  /** Shows the founder badge. */
  founder?: boolean;
  /** What they do: service slugs from data/services.ts, most important first. */
  services: string[];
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
  /** Picture under public/, 8:5 with the face in the middle, e.g. /images/team/photographer.webp */
  photo: string | null;
  /** Portfolio, CV and profiles, with the person's permission; null until then. */
  links: PersonLinks | null;
}

const blank = { name: null, experienceYears: null, bio: null, languages: null, photo: null, links: null };

/** Shorter labels for the team cards, where a service's full name is too long. */
export const shortNames: Record<string, Loc> = {
  'business-applications': { en: 'Business applications', sr: 'Poslovne aplikacije' },
  'ai-automation': { en: 'AI automation', sr: 'AI automatizacija' },
  chatbots: { en: 'AI assistants', sr: 'AI asistenti' },
  'document-ai': { en: 'Document processing', sr: 'Obrada dokumenata' },
  'knowledge-assistant': { en: 'Knowledge assistant', sr: 'Asistent za znanje firme' },
  'personal-ai': { en: 'Personal AI and training', sr: 'Lični AI i obuka' },
  'ai-infrastructure': { en: 'Private AI and integration', sr: 'Privatni AI i povezivanje' },
  'devops-cloud': { en: 'DevOps and cloud', sr: 'DevOps i cloud' },
  'server-care': { en: 'Server care', sr: 'Održavanje servera' },
  'website-care': { en: 'Website care', sr: 'Održavanje sajta' },
  'incident-help': { en: 'Urgent help', sr: 'Hitna pomoć' },
  security: { en: 'Security', sr: 'Bezbednost' },
  'digital-safety': { en: 'Digital safety', sr: 'Digitalna bezbednost' },
  'personal-brand': { en: 'Personal brand', sr: 'Lični brend' },
  'long-form': { en: 'YouTube and podcast', sr: 'YouTube i podkast' },
  'creator-launch': { en: 'Channel launch', sr: 'Pokretanje kanala' },
};

/**
 * What every named software engineer on the team does (founder decision, 23 Dec 2026).
 * A person's own additions follow it in their entry.
 */
const engineering = ['it-consulting', 'websites', 'apps', 'business-applications', 'ai-automation', 'chatbots', 'document-ai', 'knowledge-assistant', 'ai-infrastructure'];

export const people: Person[] = [
  {
    ...blank,
    id: 'founder',
    services: [...engineering, 'online-payments', 'devops-cloud'],
    founder: true,
    name: founder.name,
    photo: founder.photo,
    links: founderLinks,
    role: founder.role,
    discipline: 'tech',
    family: 'software-engineering',
    systems: ['web', 'ai'],
    focus: { en: 'Business software, private AI and system integration', sr: 'Poslovni softver, privatni AI i povezivanje sistema' },
    contract: 'hourly-or-project',
    billing: ['project', 'hour'],
  },
  {
    ...blank,
    id: 'software-developer-1',
    services: [...engineering, 'online-payments'],
    // Consent to a public profile confirmed by the owner, 2026-12-22.
    name: 'Nikola Kostić',
    photo: '/images/team/nikola-kostic.webp',
    languages: ['sr', 'en'],
    links: {
      portfolio: { en: 'https://madebykole.dev/en', sr: 'https://madebykole.dev/sr' },
      cv: 'https://madebykole.dev/cv/nikola-kostic-cv.pdf',
      github: 'https://github.com/kole284',
      linkedin: 'https://www.linkedin.com/in/nikolakostic-dev',
    },
    role: { en: 'AI and software engineer, consultant', sr: 'AI i softverski inženjer, konsultant' },
    discipline: 'tech',
    family: 'software-engineering',
    systems: ['web'],
    focus: { en: 'Websites, custom business applications and online payments', sr: 'Veb-sajtovi, poslovne aplikacije po meri i online plaćanje' },
    contract: 'hourly-or-project',
    billing: ['project', 'hour'],
  },
  {
    ...blank,
    id: 'ai-engineer-1',
    services: [...engineering, 'devops-cloud'],
    // Added at the owner's request, 2026-12-23. Facts are from the person's own portfolio and CV.
    name: 'Pavle Josić',
    photo: '/images/team/pavle-josic.webp',
    languages: ['sr', 'en'],
    links: {
      portfolio: 'https://pavlejosic.vercel.app/',
      cv: 'https://pavlejosic.vercel.app/Pavle-Josic-CV.pdf',
      github: 'https://github.com/jxpaa25',
      linkedin: 'https://www.linkedin.com/in/pavlejosic',
    },
    role: { en: 'AI and software engineer, consultant', sr: 'AI i softverski inženjer, konsultant' },
    discipline: 'ai',
    family: 'software-engineering',
    systems: ['ai', 'web'],
    focus: { en: 'AI assistants that cite their sources, LLM tools and production web systems', sr: 'AI asistenti koji navode izvore, LLM alati i veb-sistemi u produkciji' },
    contract: 'hourly-or-project',
    billing: ['project', 'hour'],
  },
  {
    ...blank,
    id: 'software-developer-2',
    services: ['ai-automation', 'chatbots', 'document-ai', 'knowledge-assistant', 'personal-ai', 'ai-infrastructure', 'websites', 'apps'],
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
    plate: 'infra',
    services: ['it-consulting', 'business-applications', 'apps', 'ai-automation', 'ai-infrastructure', 'devops-cloud', 'security', 'privacy-setup', 'digital-safety'],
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
    services: ['ui-ux-design', 'websites', 'apps'],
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
    services: ['graphic-design', 'brand-identity', 'personal-brand'],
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
    services: ['short-form', 'promo-edits', 'creator-launch'],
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
    services: ['long-form', 'creator-launch', 'memory-film'],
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
    plate: 'ai',
    services: ['ai-video', 'promo-edits', 'short-form'],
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
    services: ['product', 'brand-business', 'portraits', 'events-weddings', 'photo-restoration'],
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

/** The id of a person's card on the team page. */
export function teamAnchor(person: Person) {
  return `t-${person.family}-${people.filter((p) => p.family === person.family).indexOf(person)}`;
}

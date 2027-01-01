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
export const linkKinds = ['portfolio', 'blog', 'cv', 'github', 'linkedin', 'behance', 'instagram', 'facebook', 'youtube'] as const;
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
  /** A position in the studio, shown as a badge like the founder's. */
  title?: Loc;
  /** Works with the studio as a consultant: shown in the consultants' row, which starts closed, on the home and team pages (owner, 1 Jan 2027). */
  consultant?: boolean;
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
    work: ['fairphone', 'micro1'],
  },
  {
    id: 'art-director',
    work: ['coca-cola'],
    // Added at the owner's request, 2026-12-24: art director for design, branding and video, and the lead
    // on photo and video shoots. Links are from the person's own site and LinkedIn profile.
    name: 'David Nikolić',
    // Owner, 2026-12-24: he manages design, video and photography, with a team behind him in each.
    // Consent to a public profile: given to the owner in person, as the owner said on 2026-12-24.
    title: { en: 'Creative director', sr: 'Kreativni direktor' },
    role: { en: 'Photographer and graphic designer', sr: 'Fotograf i grafički dizajner' },
    discipline: 'photo',
    services: ['brand-identity', 'graphic-design', 'short-form', 'long-form', 'product', 'brand-business', 'portraits', 'events-weddings'],
    family: 'design-branding',
    also: ['video-editing', 'photography'],
    focus: {
      en: 'Manages design and branding, video editing and photography. These are three separate services, and David has a team behind him for each.',
      sr: 'Vodi dizajn i brending, video montažu i fotografiju. To su tri zasebne usluge, a iza Davida je tim za svaku od njih.',
    },
    contract: 'hourly-or-project',
    billing: ['project', 'session'],
    experienceYears: null,
    bio: null,
    languages: null,
    // From his LinkedIn profile (400 px, widened to 8:5); replace with a larger original when he sends one.
    photo: '/images/team/david-nikolic.webp',
    links: {
      portfolio: 'https://www.davidnikolic.rs/',
      linkedin: 'https://www.linkedin.com/in/david-nikoli%C4%87-25016b286/',
      instagram: 'https://www.instagram.com/davidnikolic_fotograf/',
      facebook: 'https://www.facebook.com/david.nikolic.547727',
    },
  },
  {
    ...blank,
    id: 'software-developer-1',
    work: ['fonis'],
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
    title: { en: 'Consultant', sr: 'Konsultant' },
    consultant: true,
    role: { en: 'AI and software engineer, consultant', sr: 'AI i softverski inženjer, konsultant' },
    discipline: 'tech',
    family: 'software-engineering',
    systems: ['web'],
    focus: { en: 'Websites, custom business applications and online payments', sr: 'Web sajtovi, poslovne aplikacije po meri i onlajn plaćanje' },
    contract: 'hourly-or-project',
    billing: ['project', 'hour'],
  },
  {
    ...blank,
    id: 'ai-engineer-1',
    work: ['egolubac'],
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
    title: { en: 'Consultant', sr: 'Konsultant' },
    consultant: true,
    role: { en: 'AI and software engineer, consultant', sr: 'AI i softverski inženjer, konsultant' },
    discipline: 'ai',
    family: 'software-engineering',
    systems: ['ai', 'web'],
    focus: { en: 'AI assistants that cite their sources, LLM tools and production web systems', sr: 'AI asistenti koji navode izvore, LLM alati i web sistemi u produkciji' },
    contract: 'hourly-or-project',
    billing: ['project', 'hour'],
  },
];

/** The people a visitor sees first on the home and team pages. */
export const leads = people.filter((p) => !p.consultant);
/** The consultants, in their own row under them. */
export const consultants = people.filter((p) => p.consultant);

/** Everyone who works in an area: their main area, or one they also cover. */
export const teamFor = (family: string) => people.filter((p) => p.family === family || p.also?.includes(family));

/** The badge on a person's picture: founder, or their position in the studio. */
export const badgeOf = (person: Person, founderLabel: string, lang: 'en' | 'sr') => (person.founder ? founderLabel : (person.title?.[lang] ?? null));

/** Every area a person works in, their main one first. */
export const areasOf = (person: Person) => [person.family, ...(person.also ?? [])];

/** The last part of a person's own page address, from their name: "Boris Nikolić" gives "boris-nikolic". */
export function personSlug(person: Person) {
  if (!person.name) return null;
  const plain = person.name.replace(/đ/g, 'dj').replace(/Đ/g, 'Dj').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return plain.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
/** The path of a person's own page (for href), or null while they have no name. */
export function profilePath(person: Person) {
  const slug = personSlug(person);
  return slug ? `team/${slug}` : null;
}

/** The id of a person's card on the team page. */
export function teamAnchor(person: Person) {
  return `t-${person.family}-${people.filter((p) => p.family === person.family).indexOf(person)}`;
}

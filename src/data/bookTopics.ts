import type { Lang } from '../i18n';
import { families } from './services';
import { work } from './work';

/**
 * What a visitor was looking at when they clicked "Book a call", passed to
 * the booking page as `?topic=<key>`. The page names the topic, shows an
 * example that fits it and offers lines to tap instead of typing from memory.
 * The server only accepts keys listed here.
 */
export interface BookTopic {
  label: string;
  example: string;
  /** Lines the visitor can tap to add to the description. */
  picks: string[];
}

const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);

/** A deliverable as a short topic the visitor can pick: "Privacy setup", not "we set it up with you". */
function pickOf(line: string): string | null {
  if (/first call|prvi razgovor/i.test(line)) return null;
  const [head, ...rest] = line.split(':');
  if (!rest.length) return line.replace(/\.$/, '');
  const tail = rest.join(':').trim();
  if (/^(for businesses|za firme)$/i.test(head.trim())) return `${head.trim()}: ${tail}`;
  return head.trim();
}

/** Hand-written picks where a service's deliverables are too general. */
const OWN: Record<string, { example: Record<Lang, string>; picks: Record<Lang, string[]> }> = {
  'it-consulting': {
    example: {
      en: 'For example: I want Proton and a VPN set up, and I use a Windows laptop. I would also like to know what I need to run AI locally.',
      sr: 'Na primer: želim da podesim Proton i VPN, a koristim Windows laptop. Zanima me i šta mi treba da pokrećem AI lokalno.',
    },
    picks: {
      en: ['Privacy: Proton, a VPN, encrypted messages', 'Hardware for running AI locally', 'My computer, phone or network is slow', 'Automating work I repeat every day', 'Private AI for our company', 'A question before I buy something'],
      sr: ['Privatnost: Proton, VPN, šifrovane poruke', 'Hardver za lokalni AI', 'Računar, telefon ili mreža rade sporo', 'Automatizacija posla koji svakog dana ponavljam', 'Privatni AI za našu firmu', 'Pitanje pre nego što nešto kupim'],
    },
  },
};

export function bookTopics(lang: Lang): Record<string, BookTopic> {
  const sr = lang === 'sr';
  const out: Record<string, BookTopic> = {};

  for (const f of families) {
    for (const s of f.services) {
      const picks = s.deliverables[lang].map(pickOf).filter((x): x is string => !!x);
      const own = OWN[s.slug];
      out[`service:${s.slug}`] = {
        label: s.name[lang],
        example:
          own?.example[lang] ??
          (sr
            ? `Na primer: čime se bavim, šta mi treba od usluge „${s.name.sr}“ i do kada.`
            : `For example: what I do, what I need from ${lower(s.name.en)} and by when.`),
        picks: own?.picks[lang] ?? picks,
      };
    }
  }
  for (const w of work) {
    out[`work:${w.slug}`] = {
      label: w.title[lang],
      example: sr
        ? `Na primer: video sam „${w.title.sr}“ i zanima me nešto slično. Čime se bavim i šta bi trebalo da bude drugačije.`
        : `For example: I saw "${w.title.en}" and want something similar. What I do and what should be different.`,
      picks: w.ideas.map((i) => i[lang]),
    };
  }
  const general = (key: string, labelEn: string, labelSr: string) => {
    out[key] = {
      label: sr ? labelSr : labelEn,
      example: sr
        ? 'Na primer: zanima nas saradnja na projektu. Ukratko šta radimo i šta nam treba.'
        : 'For example: we would like to work together on a project. In short, what we do and what we need.',
      picks: [],
    };
  };
  general('team', 'Our team', 'Naš tim');
  general('about', 'About us', 'O nama');
  general('work', 'Our work', 'Radovi');
  return out;
}

/** Which service area the booking form should preselect for a topic. */
export function topicFamily(key: string): string | undefined {
  if (key.startsWith('service:')) {
    const slug = key.slice(8);
    return families.find((f) => f.services.some((s) => s.slug === slug))?.slug;
  }
  if (key.startsWith('work:')) {
    return work.find((x) => x.slug === key.slice(5))?.family;
  }
  return undefined;
}

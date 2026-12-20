import type { Lang } from '../i18n';
import { families } from './services';
import { work } from './work';
import { topics as learnTopics } from './learn';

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
      en: 'For example: I want a GrapheneOS phone and Mullvad VPN, and I use a Windows laptop. I would also like to know what I need to run AI locally.',
      sr: 'Na primer: želim GrapheneOS telefon i Mullvad VPN, a koristim Windows laptop. Zanima me i šta mi treba da pokrećem AI lokalno.',
    },
    picks: {
      en: ['Privacy: GrapheneOS, Proton, Mullvad, Tor', 'My own Monero node over Tor', 'Hardware for running AI locally', 'My computer, phone or network is slow', 'Automating work I repeat every day', 'Private AI for our company', 'A question before I buy something'],
      sr: ['Privatnost: GrapheneOS, Proton, Mullvad, Tor', 'Sopstveni Monero čvor preko Tor-a', 'Hardver za lokalni AI', 'Računar, telefon ili mreža rade sporo', 'Automatizacija posla koji svakog dana ponavljam', 'Privatni AI za našu firmu', 'Pitanje pre nego što nešto kupim'],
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
  for (const x of learnTopics) {
    out[`learn:${x.id}`] = {
      label: x.name[lang],
      example: sr
        ? `Na primer: pročitao sam o temi „${x.name.sr}“ i želim to da podesim kod sebe. Šta trenutno koristim i šta mi treba.`
        : `For example: I read about "${x.name.en}" and want to set it up myself. What I use today and what I need.`,
      picks: sr
        ? [`Želim da podesim: ${x.name.sr}`, 'Imam pitanje pre nego što počnem', 'Treba mi pomoć sa hardverom']
        : [`I want to set up: ${x.name.en}`, 'I have a question before I start', 'I need help with the hardware'],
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
  general('learn', 'Privacy and anonymity', 'Privatnost i anonimnost');
  return out;
}

/** Which service area the booking form should preselect for a topic. */
export function topicFamily(key: string): string | undefined {
  if (key.startsWith('service:')) {
    const slug = key.slice(8);
    return families.find((f) => f.services.some((s) => s.slug === slug))?.slug;
  }
  if (key.startsWith('learn')) return 'software-engineering';
  if (key.startsWith('work:')) {
    return work.find((x) => x.slug === key.slice(5))?.family;
  }
  return undefined;
}

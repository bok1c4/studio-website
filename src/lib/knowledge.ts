/**
 * The site's knowledge base for one language, built from the data files. The
 * page /<lang>/knowledge.json serves it to the assistant in the browser, and
 * the assistant's API (/api/assistant/) reads the same entries on the server.
 */
import { href, type Lang } from '../i18n';
import { ui } from '../i18n/ui';
import { families } from '../data/services';
import { badgeOf, people, profilePath, teamFor } from '../data/people';
import { work } from '../data/work';
import { experience } from '../data/experience';
import { knowledge } from '../data/knowledge';
import { portfolioUrl } from '../data/founder';
import { searchWords } from '../data/searchWords';
import { areaWords, sitePages } from '../data/pages';
import { approvedSources } from './approved-sources.mjs';

export interface KEntry {
  id: string;
  /** A "page" is a page of the site a visitor can ask to open; it is never the answer to a question. */
  kind: 'answer' | 'service' | 'faq' | 'demo' | 'team' | 'source' | 'page';
  q: string;
  a: string;
  words: string;
  url?: string;
  price?: string;
  /** A public repository the server can quote from (/api/sources/). */
  repository?: string;
  /** An emergency: the assistant offers the urgent request next to the answer. */
  urgent?: true;
}

const built = new Map<Lang, KEntry[]>();

export function knowledgeFor(lang: Lang): KEntry[] {
  const ready = built.get(lang);
  if (ready) return ready;
  const t = ui[lang];
  // Every price is on request: the assistant names no amount, only what the price depends on and the usual packages.
  const price = (p: { basis: { en: string; sr: string }; tiers?: { name: { en: string; sr: string } }[] }) => {
    const packages = p.tiers ? ` ${t.price.packages}: ${p.tiers.map((tier) => tier.name[lang]).join('; ')}.` : '';
    return `${t.assistant.quote}. ${p.basis[lang]}${/[.!?]$/.test(p.basis[lang]) ? '' : '.'}${packages}`;
  };

  const entries: KEntry[] = [
    ...knowledge.map((k) => ({
      id: k.id,
      kind: 'answer' as const,
      q: k.q[lang],
      a: k.a[lang],
      words: k.words,
      url: k.blog ? portfolioUrl(lang, k.blog).href : k.link ? href(lang, k.link) : undefined,
    })),
    // "Did you work with Fairphone?": what the home page shows under "Who our team has worked with", the names and
    // the note under them. Names only: some of that work is under a non-disclosure agreement (data/experience.ts).
    ...(() => {
      const names = experience.filter((e) => e.named && e.confirmed).map((e) => e.client[lang]);
      if (!names.length) return [];
      return [
        {
          id: 'worked-with',
          kind: 'answer' as const,
          q: t.experience.homeH,
          a: `${names.join(', ')}. ${t.experience.note}`,
          words: `${experience.filter((e) => e.named && e.confirmed).map((e) => `${e.client.en} ${e.id}`).join(' ')} worked with radili sa kim saradjivali saradnja`,
          url: href(lang, 'team'),
        },
      ];
    })(),
    ...families.flatMap((f) =>
      f.services.map((s) => ({
        id: `service:${s.slug}`,
        kind: 'service' as const,
        q: s.name[lang],
        a: `${s.summary[lang]} ${t.assistant.forWho}: ${s.forWho[lang].join('; ')}.`,
        words: `${s.name.en} ${s.name.sr} ${f.name.en} ${f.name.sr} ${searchWords[s.slug] ?? ''}`,
        url: href(lang, `services/${f.slug}/${s.slug}`),
        price: price(s.price),
        ...(s.urgent ? { urgent: true as const } : {}),
      })),
    ),
    ...families.flatMap((f) =>
      f.faqs.map((faq, i) => ({
        id: `faq:${f.slug}:${i}`,
        kind: 'faq' as const,
        q: faq.q[lang],
        a: faq.a[lang],
        words: `${faq.q.en} ${faq.q.sr}`,
        url: href(lang, `services/${f.slug}`),
        ...(faq.urgent ? { urgent: true as const } : {}),
      })),
    ),
    ...work.map((w) => ({
      id: `demo:${w.slug}`,
      kind: 'demo' as const,
      q: w.title[lang],
      a: w.intro[lang],
      words: `${w.title.en} ${w.title.sr} demo primer ${w.words}`,
      url: href(lang, `work/${w.slug}`),
    })),
    ...families.map((f) => {
      const named = [...new Set(teamFor(f.slug).map((p) => p.role[lang]))];
      const roles = named.length > 0 ? named : [f.deliveredBy[lang]];
      return {
        id: `team:${f.slug}`,
        kind: 'team' as const,
        q: `${t.assistant.whoDoes} ${f.name[lang]}`,
        a: `${roles.join(', ')}. ${t.assistant.teamModel}`,
        words: `who ko team tim people ljudi specialist specijalista ${f.name.en} ${f.name.sr} ${roles.join(' ')}`,
        url: href(lang, 'team'),
      };
    }),
    // "Who is on the team?" and "Who is David?": only people with a public profile, as the team page shows them.
    ...(() => {
      const named = people.filter((p) => p.name);
      // "Founder" and the role; a badge the role already says ("Consultant") is not repeated.
      const lower = (x: string) => (x[1] && x[1] !== x[1].toUpperCase() ? x[0].toLowerCase() + x.slice(1) : x);
      const badge = (p: (typeof people)[number]) => {
        const b = badgeOf(p, t.team.founder, lang);
        return b && !p.role[lang].toLowerCase().includes(b.toLowerCase()) ? b : null;
      };
      const line = (p: (typeof people)[number]) => [badge(p), p.role[lang]].filter((x): x is string => Boolean(x)).map(lower).join(', ');
      if (!named.length) return [];
      return [
        {
          id: 'team',
          kind: 'team' as const,
          q: t.assistant.teamQ,
          a: `${named.map((p) => `${p.name} (${line(p)})`).join('; ')}. ${t.assistant.teamPublic} ${t.assistant.teamModel}`,
          words: 'team tim members clanovi people ljudi staff zaposleni',
          url: href(lang, 'team'),
        },
        ...named.map((p) => ({
          id: `person:${p.id}`,
          kind: 'team' as const,
          q: p.name!,
          a: `${badge(p) ? `${badge(p)}. ` : ''}${p.role[lang]}. ${p.focus[lang]}${/[.!?]$/.test(p.focus[lang]) ? '' : '.'}`,
          words: `${p.name} who ko ${p.role.en} ${p.role.sr} ${p.title ? `${p.title.en} ${p.title.sr}` : ''} ${p.founder ? 'founder osnivac owner vlasnik' : ''}`,
          url: href(lang, profilePath(p) ?? 'team'),
        })),
      ];
    })(),
    // The pages a visitor can ask for by name, each with the title and description the page itself has.
    ...(() => {
      const text: Record<string, [string, string]> = {
        home: [t.assistant.homePage, t.meta.description],
        services: [t.nav.services, t.services.lede],
        work: [t.nav.work, t.work.lede],
        prices: [t.nav.prices, t.prices.lede],
        team: [t.nav.team, t.team.lede],
        about: [t.nav.about, t.about.lede],
        contact: [t.nav.contact, t.contact.lede2],
        book: [t.nav.book, t.book.lede],
        privacy: [t.footer.privacy, t.legal.privacyDesc],
        terms: [t.footer.terms, t.legal.termsDesc],
        cookies: [t.footer.cookies, t.legal.cookiesDesc],
      };
      return [
        ...sitePages.map((p) => ({
          id: `page:${p.id}`,
          kind: 'page' as const,
          q: text[p.id][0],
          a: text[p.id][1],
          words: p.words,
          url: href(lang, p.path),
        })),
        ...families.map((f) => ({
          id: `page:services/${f.slug}`,
          kind: 'page' as const,
          q: f.name[lang],
          a: f.short[lang],
          words: `${f.name.en} ${f.name.sr} ${areaWords[f.slug] ?? ''}`,
          url: href(lang, `services/${f.slug}`),
        })),
      ];
    })(),
    ...approvedSources.map((s) => ({
      id: `source:${s.name}`,
      kind: 'source' as const,
      q: s.name,
      a: s.about[lang],
      words: s.words,
      url: `https://github.com/${s.repository}`,
      repository: s.repository,
    })),
  ];
  built.set(lang, entries);
  return entries;
}

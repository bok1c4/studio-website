/**
 * The site's knowledge base as one JSON file per language (/en/knowledge.json,
 * /sr/knowledge.json), built at build time from the data files. The site
 * assistant searches it in the browser; a future AI assistant can use the same
 * file as its source.
 */
import type { APIRoute } from 'astro';
import { href, langs, type Lang } from '../../i18n';
import { ui } from '../../i18n/ui';
import { families } from '../../data/services';
import { badgeOf, people, profilePath, teamFor } from '../../data/people';
import { work } from '../../data/work';
import { knowledge } from '../../data/knowledge';
import { portfolioUrl } from '../../data/founder';
import { searchWords } from '../../data/searchWords';
import { site } from '../../data/site';
import { approvedSources } from '../../lib/approved-sources.mjs';

export function getStaticPaths() {
  return langs.map((lang) => ({ params: { lang } }));
}

export interface KEntry {
  id: string;
  kind: 'answer' | 'service' | 'faq' | 'demo' | 'team' | 'source';
  q: string;
  a: string;
  words: string;
  url?: string;
  price?: string;
  /** A public repository the server can quote from (/api/sources/). */
  repository?: string;
}

export const GET: APIRoute = ({ params }) => {
  const lang = params.lang as Lang;
  const t = ui[lang];
  const price = (p: {
    fromEur: number | null;
    approved: boolean;
    basis: { en: string; sr: string };
    tiers?: { name: { en: string; sr: string }; fromEur: number }[];
  }) => {
    if (p.fromEur === null || !(p.approved || site.showDraftPrices)) return t.assistant.quote;
    const base = `${t.assistant.from} €${p.fromEur.toLocaleString('en-US')}${p.approved ? '' : ` (${t.assistant.draft})`}`;
    if (!p.tiers) return base;
    const list = p.tiers.map((tier) => `${tier.name[lang]} ${t.assistant.from.toLowerCase()} €${tier.fromEur.toLocaleString('en-US')}`).join('; ');
    return `${base}. ${t.price.packages}: ${list}.`;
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
    ...families.flatMap((f) =>
      f.services.map((s) => ({
        id: `service:${s.slug}`,
        kind: 'service' as const,
        q: s.name[lang],
        a: `${s.summary[lang]} ${t.assistant.forWho}: ${s.forWho[lang].join('; ')}.`,
        words: `${s.name.en} ${s.name.sr} ${f.name.en} ${f.name.sr} ${searchWords[s.slug] ?? ''}`,
        url: href(lang, `services/${f.slug}/${s.slug}`),
        price: `${price(s.price)}. ${s.price.basis[lang]}`,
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
      })),
    ),
    ...work.map((w) => ({
      id: `demo:${w.slug}`,
      kind: 'demo' as const,
      q: w.title[lang],
      a: w.intro[lang],
      words: `${w.title.en} ${w.title.sr} demo primer ${w.tagline.en} ${w.tagline.sr}`,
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
          a: `${named.map((p) => `${p.name} (${line(p)})`).join('; ')}. ${t.assistant.teamModel}`,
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
  return new Response(JSON.stringify(entries), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};

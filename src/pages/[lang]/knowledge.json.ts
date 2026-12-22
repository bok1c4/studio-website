/**
 * The site's knowledge base as one JSON file per language (/en/knowledge.json,
 * /sr/knowledge.json), built at build time from the data files. The site
 * assistant searches it in the browser; a future AI assistant can use the same
 * file as its source.
 */
import { topics, opsec } from '../../data/learn';
import { learnMore } from '../../data/learnMore';
import type { APIRoute } from 'astro';
import { href, langs, type Lang } from '../../i18n';
import { ui } from '../../i18n/ui';
import { families } from '../../data/services';
import { people, teamFor } from '../../data/people';
import { work } from '../../data/work';
import { knowledge } from '../../data/knowledge';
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

// Extra search words for each learning topic, so questions land on the right page.
const LEARN_WORDS: Record<string, string> = {
  grapheneos: 'graphene grapheneos pixel android telefon phone kripto telefon crypto phone',
  tor: 'tor onion tor browser anonimno anonymous relej relay',
  monero: 'monero xmr kriptovaluta cryptocurrency ring stealth',
  node: 'cvor čvor node full node monerod pruned sinhronizacija sync',
  wallet: 'hardverski hardware novcanik novčanik wallet seed fraza phrase recovery oporavak ledger trezor cold storage kljuc ključ',
  vpn: 'vpn mullvad proton protonvpn wireguard openvpn logovi logs policija police',
  killswitch: 'kill switch killswitch lockdown curenje leak dns ipv6',
  vms: 'virtuelna virtuelne masina mašina mašine virtual machine vm kvm libvirt snapshot',
  whonix: 'whonix gateway workstation',
  cold: 'offline air gap vazdusni vazdušni procep hladni cold vault trezor potpisivanje signing',
  qubes: 'qubes qubes os qube xen disposable jednokratni',
};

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
      url: k.link ? href(lang, k.link) : undefined,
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
    // The "Privacy and anonymity" topics, each linking to its own page.
    ...topics.map((x) => {
      const more = learnMore[x.id];
      const practices = more ? ` ${ui[lang].learn.practices}: ${more.practices.map((p) => p[lang].replace(/\.$/, '')).join('; ')}.` : '';
      return {
        id: `learn:${x.id}`,
        kind: 'answer' as const,
        q: x.name[lang],
        a: `${x.what[lang]} ${x.why[lang]}${practices} ${ui[lang].learn.eduH}`,
        words: `${x.id} ${x.name.en} ${x.name.sr} ${x.name.en} ${x.name.sr} ${LEARN_WORDS[x.id] ?? ''} sta je šta je what is kako how`,
        url: href(lang, `learn/${x.id}`),
      };
    }),
    {
      id: 'learn:opsec',
      kind: 'answer' as const,
      q: opsec.title[lang],
      a: `${opsec.intro[lang]} ${opsec.items.map((o) => o.title[lang]).join('; ')}. ${ui[lang].learn.eduH}`,
      words: 'opsec operativna bezbednost operational security burner telefon phone sim esim footprint trag profil identitet identity odvojiti separate navike habits aktivacija activation',
      url: `${href(lang, 'learn')}#opsec`,
    },
    ...families.map((f) => {
      const roles = [...new Set(teamFor(f.slug).map((p) => p.role[lang]))];
      return {
        id: `team:${f.slug}`,
        kind: 'team' as const,
        q: `${t.assistant.whoDoes} ${f.name[lang]}`,
        a: `${roles.join(', ')}. ${t.assistant.teamModel}`,
        words: `who ko team tim people ljudi specialist specijalista ${f.name.en} ${f.name.sr} ${roles.join(' ')}`,
        url: href(lang, 'team'),
      };
    }),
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

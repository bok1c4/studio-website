/**
 * Structured data (schema.org, JSON-LD) for search engines: who the studio is,
 * which page this is and where it sits in the site. Only facts the page itself
 * shows: no ratings, no reviews, no prices (every price is on request).
 */
import { channels } from '../data/channels';
import { site } from '../data/site';
import { href, htmlLang, langs, type Lang } from '../i18n';

const abs = (path: string) => new URL(path, site.url).href;
const ORG = abs('/#organization');
const WEBSITE = abs('/#website');

type Node = Record<string, unknown>;

/** A step of the path to the page. The last one is the page itself and needs no `path`. */
export interface Crumb {
  name: string;
  /** Address inside the site, e.g. /en/services/. */
  path?: string;
}

function organization(lang: Lang): Node {
  return {
    '@type': 'Organization',
    '@id': ORG,
    name: site.name,
    alternateName: site.alternateNames,
    url: abs('/'),
    description: site.descriptor[lang],
    // A PNG made from the favicon by scripts/make-icons.mjs.
    logo: abs('/icon-512.png'),
    image: abs(`/og-${lang}.png`),
    ...(site.email && { email: site.email }),
    ...(site.phone && { telephone: site.phone.replace(/[^+\d]/g, '') }),
    address: { '@type': 'PostalAddress', addressCountry: 'RS' },
    ...(site.taxId && { taxID: site.taxId }),
    knowsLanguage: langs.map((l) => htmlLang[l]),
    sameAs: channels.flatMap((c) => (c.address?.startsWith('http') ? [c.address] : [])),
  };
}

/** Everything one page says about itself, as one linked graph. */
export function pageGraph(page: { lang: Lang; url: string; title: string; description: string; crumbs?: Crumb[]; extra?: Node[] }) {
  const { lang, url, title, description, crumbs = [], extra = [] } = page;
  const trail = [{ name: site.name, path: href(lang) }, ...crumbs];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization(lang),
      { '@type': 'WebSite', '@id': WEBSITE, url: abs('/'), name: site.name, alternateName: site.alternateNames, inLanguage: langs.map((l) => htmlLang[l]), publisher: { '@id': ORG } },
      {
        '@type': 'WebPage',
        '@id': url,
        url,
        name: title,
        description,
        inLanguage: htmlLang[lang],
        isPartOf: { '@id': WEBSITE },
        ...(crumbs.length > 0 && { breadcrumb: { '@id': `${url}#breadcrumb` } }),
      },
      ...(crumbs.length > 0
        ? [
            {
              '@type': 'BreadcrumbList',
              '@id': `${url}#breadcrumb`,
              itemListElement: trail.map((c, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: c.name,
                item: i === trail.length - 1 || !c.path ? url : abs(c.path),
              })),
            },
          ]
        : []),
      ...extra,
    ],
  };
}

/** A service the studio offers. No price: it is on request. */
export function serviceNode(s: { url: string; name: string; description: string; area: string }): Node {
  return { '@type': 'Service', '@id': `${abs(s.url)}#service`, name: s.name, description: s.description, serviceType: s.area, url: abs(s.url), provider: { '@id': ORG } };
}

/** A consultant with a public profile. */
export function personNode(p: { url: string; name: string; role: string; photo: string | null; links: string[]; languages: string[] | null }): Node {
  return {
    '@type': 'Person',
    '@id': `${abs(p.url)}#person`,
    name: p.name,
    jobTitle: p.role,
    url: abs(p.url),
    worksFor: { '@id': ORG },
    ...(p.photo && { image: abs(p.photo) }),
    ...(p.languages && { knowsLanguage: p.languages }),
    ...(p.links.length > 0 && { sameAs: p.links }),
  };
}

/** JSON for a <script> tag: "<" is escaped so no text in the data can close the tag. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

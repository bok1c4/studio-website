export const langs = ['en', 'sr'] as const;
export type Lang = (typeof langs)[number];
export type Loc = Record<Lang, string>;
export type LocList = Record<Lang, string[]>;

export const htmlLang: Record<Lang, string> = { en: 'en', sr: 'sr-Latn' };
export const hreflang: Record<Lang, string> = { en: 'en', sr: 'sr' };
export const langName: Record<Lang, string> = { en: 'English', sr: 'Srpski' };

/** Localized URL for a path inside the site, always with a trailing slash. */
export function href(lang: Lang, path = ''): string {
  const clean = path.replace(/^\/+|\/+$/g, '');
  return clean ? `/${lang}/${clean}/` : `/${lang}/`;
}

export function langPaths() {
  return langs.map((lang) => ({ params: { lang } }));
}

/** Same page in the other language. */
export function swapLang(pathname: string, to: Lang): string {
  const rest = pathname.replace(/^\/(en|sr)(\/|$)/, '');
  return href(to, rest);
}

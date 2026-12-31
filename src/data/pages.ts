/**
 * The pages a visitor can ask the assistant to open ("take me to the contact
 * page", "odvedi me na cene"). Each becomes an entry of kind "page" in the
 * knowledge base (src/lib/knowledge.ts) with the page's own title and
 * description, so nothing here is new copy.
 *
 * `words` are the words that name the page, in both languages and without
 * diacritics. A request opens a page only when every word left in it, once
 * "take me to" and "page" are taken out, is one of these: see `pageFor` in
 * src/lib/assistant-match.mjs. The four service areas are added from
 * src/data/services.ts; `areaWords` gives them a few more names.
 */
export const sitePages: { id: string; path: string; words: string }[] = [
  { id: 'home', path: '', words: 'home homepage start main pocetna pocetnu pocetne pocetnoj naslovna naslovnu glavna glavnu' },
  { id: 'services', path: 'services', words: 'services service usluge usluga uslugu uslugama ponuda ponudu' },
  { id: 'work', path: 'work', words: 'work demos demo examples radovi radove radova primeri primere demoi demoe portfolio' },
  { id: 'prices', path: 'prices', words: 'prices price pricing cene cena cenu cenama cenovnik' },
  { id: 'team', path: 'team', words: 'team tim tima timu timom' },
  { id: 'about', path: 'about', words: 'about nama studio studiju studija' },
  { id: 'contact', path: 'contact', words: 'contact kontakt kontaktu' },
  { id: 'book', path: 'book', words: 'book booking call schedule zakazivanje zakazivanja zakazite zakazi razgovor razgovora termin termini' },
  { id: 'privacy', path: 'privacy', words: 'privacy policy privatnost privatnosti politika politiku politike' },
  { id: 'terms', path: 'terms', words: 'terms conditions use uslovi uslova uslove koriscenja koriscenje' },
  { id: 'cookies', path: 'cookies', words: 'cookies cookie policy kolacici kolacice kolacica kolacicima politika politiku' },
];

/** More names for the service areas, by their slug in src/data/services.ts. */
export const areaWords: Record<string, string> = {
  'software-engineering': 'software engineering softver softversko inzenjerstvo development razvoj programiranje',
  'design-branding': 'design branding brand dizajn brending brend',
  'video-editing': 'video ai editing montaza montazu',
  photography: 'photography photo photos fotografija foto fotografisanje slikanje',
};

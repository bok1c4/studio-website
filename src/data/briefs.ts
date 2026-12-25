import type { Loc } from '../i18n';

/**
 * Creative briefs for design and photography. These are not AI demos: the visitor
 * answers a few questions and sees a live moodboard (design) or shoot plan (photo),
 * then sends the brief with a booking. Everything runs in the browser.
 *
 * Which work pages use which brief: `briefFor` below.
 */

export type BriefKind = 'design' | 'photo';

/** Work slug → brief kind and what is chosen to start with. */
export const briefFor: Record<string, { kind: BriefKind; preset: string[] }> = {
  'brand-identity': { kind: 'design', preset: ['logo', 'identity'] },
  'website-design': { kind: 'design', preset: ['website'] },
  'product-photography': { kind: 'photo', preset: ['product'] },
  'brand-photography': { kind: 'photo', preset: ['brand'] },
  'portrait-session': { kind: 'photo', preset: ['portrait'] },
};

export interface Choice {
  id: string;
  label: Loc;
}

/* --------------------------------------------------------------- design */

export const deliverables: Choice[] = [
  { id: 'logo', label: { en: 'Logo', sr: 'Logo' } },
  { id: 'identity', label: { en: 'Colours, fonts and brand rules', sr: 'Boje, fontovi i pravila brenda' } },
  { id: 'print', label: { en: 'Business cards and print', sr: 'Vizitke i štampa' } },
  { id: 'social', label: { en: 'Social media templates', sr: 'Šabloni za društvene mreže' } },
  { id: 'packaging', label: { en: 'Packaging and labels', sr: 'Ambalaža i etikete' } },
  { id: 'website', label: { en: 'Website design', sr: 'Dizajn sajta' } },
  { id: 'app', label: { en: 'App design', sr: 'Dizajn aplikacije' } },
  { id: 'deck', label: { en: 'Presentations', sr: 'Prezentacije' } },
];

/** Each slider runs from the left word (0) to the right word (4). */
export const sliders: { id: string; left: Loc; right: Loc }[] = [
  { id: 'era', left: { en: 'Classic', sr: 'Klasično' }, right: { en: 'Modern', sr: 'Moderno' } },
  { id: 'tone', left: { en: 'Serious', sr: 'Ozbiljno' }, right: { en: 'Playful', sr: 'Razigrano' } },
  { id: 'density', left: { en: 'Minimal', sr: 'Minimalno' }, right: { en: 'Rich', sr: 'Bogato' } },
  { id: 'price', left: { en: 'Approachable', sr: 'Pristupačno' }, right: { en: 'Premium', sr: 'Luksuzno' } },
];

export const palettes: { id: string; label: Loc; colors: string[] }[] = [
  { id: 'earthy', label: { en: 'Warm and earthy', sr: 'Toplo i zemljano' }, colors: ['#7a4a2c', '#c98b52', '#efdcc0', '#3a2b22'] },
  { id: 'tech', label: { en: 'Cool and technical', sr: 'Hladno i tehnološko' }, colors: ['#10284a', '#2f6fed', '#9cc3ff', '#e8eef9'] },
  { id: 'pastel', label: { en: 'Soft pastels', sr: 'Nežni pasteli' }, colors: ['#e9a6b5', '#a9d6cb', '#f6e2a8', '#b9d3ef'] },
  { id: 'mono', label: { en: 'Black and white with one accent', sr: 'Crno-belo sa jednim akcentom' }, colors: ['#1a1a1a', '#f3f1ee', '#8c8c8c', '#d7372f'] },
  { id: 'green', label: { en: 'Natural greens', sr: 'Prirodni zeleni tonovi' }, colors: ['#2e4a38', '#78a07c', '#d6e2c6', '#f3eee4'] },
  { id: 'bold', label: { en: 'Bold and bright', sr: 'Smelo i jarko' }, colors: ['#ff5a36', '#ffc83d', '#2ec4a6', '#141a33'] },
];

export const haves: Choice[] = [
  { id: 'logo', label: { en: 'We already have a logo', sr: 'Već imamo logo' } },
  { id: 'copy', label: { en: 'Texts are ready', sr: 'Tekstovi su spremni' } },
  { id: 'photos', label: { en: 'We have photos', sr: 'Imamo fotografije' } },
];

/* ---------------------------------------------------------------- photo */

export const shootTypes: (Choice & { service: string; countLabel: Loc; countUnit: Loc; count: number })[] = [
  {
    id: 'product',
    service: 'product',
    label: { en: 'Products', sr: 'Proizvodi' },
    countLabel: { en: 'How many products?', sr: 'Koliko proizvoda?' },
    countUnit: { en: 'products', sr: 'broj proizvoda' },
    count: 10,
  },
  {
    id: 'brand',
    service: 'brand-business',
    label: { en: 'Brand, team and space', sr: 'Brend, tim i prostor' },
    countLabel: { en: 'How many people in the photos?', sr: 'Koliko ljudi na fotografijama?' },
    countUnit: { en: 'people', sr: 'broj osoba' },
    count: 4,
  },
  {
    id: 'portrait',
    service: 'portraits',
    label: { en: 'Portrait', sr: 'Portret' },
    countLabel: { en: 'How many people?', sr: 'Koliko osoba?' },
    countUnit: { en: 'people', sr: 'broj osoba' },
    count: 1,
  },
  {
    id: 'event',
    service: 'events-weddings',
    label: { en: 'Event', sr: 'Događaj' },
    countLabel: { en: 'How many hours?', sr: 'Koliko sati?' },
    countUnit: { en: 'hours', sr: 'broj sati' },
    count: 3,
  },
];

/** The extra question for each shoot type. */
export const shootStyle: Record<string, Choice[]> = {
  product: [
    { id: 'white', label: { en: 'Clean white background', sr: 'Čista bela pozadina' } },
    { id: 'styled', label: { en: 'Styled scene', sr: 'U ambijentu' } },
    { id: 'detail', label: { en: 'Close-up details', sr: 'Detalji izbliza' } },
  ],
  brand: [
    { id: 'team', label: { en: 'Team portraits', sr: 'Portreti tima' } },
    { id: 'work', label: { en: 'People at work', sr: 'Ljudi na poslu' } },
    { id: 'space', label: { en: 'The space', sr: 'Prostor' } },
    { id: 'use', label: { en: 'Products in use', sr: 'Proizvodi u upotrebi' } },
  ],
  portrait: [
    { id: 'business', label: { en: 'Business and LinkedIn', sr: 'Posao i LinkedIn' } },
    { id: 'creative', label: { en: 'Acting or model portfolio', sr: 'Portfolio za glumce ili modele' } },
    { id: 'personal', label: { en: 'Personal or family', sr: 'Lično ili porodično' } },
  ],
  event: [
    { id: 'talks', label: { en: 'Talks and stage', sr: 'Predavanja i bina' } },
    { id: 'people', label: { en: 'Guests and atmosphere', sr: 'Gosti i atmosfera' } },
    { id: 'details', label: { en: 'Details and decor', sr: 'Detalji i dekor' } },
  ],
};

export const locations: Choice[] = [
  { id: 'studio', label: { en: 'In a studio', sr: 'U studiju' } },
  { id: 'yours', label: { en: 'At your place', sr: 'Kod vas' } },
  { id: 'outdoor', label: { en: 'Outdoors', sr: 'Napolju' } },
];

export const usages: (Choice & { format: Loc })[] = [
  { id: 'shop', label: { en: 'Online shop or website', sr: 'Onlajn prodavnica ili sajt' }, format: { en: 'web-sized, consistent framing', sr: 'za web, ujednačen kadar' } },
  { id: 'social', label: { en: 'Social media', sr: 'Društvene mreže' }, format: { en: 'square and 4:5 crops, vertical for stories', sr: 'kvadratni i 4:5 kadrovi, vertikalni za priče' } },
  { id: 'print', label: { en: 'Print and catalogues', sr: 'Štampa i katalozi' }, format: { en: 'full resolution for print', sr: 'puna rezolucija za štampu' } },
  { id: 'ads', label: { en: 'Ads', sr: 'Oglasi' }, format: { en: 'space left for text', sr: 'ostavljen prostor za tekst' } },
];

/** What to bring or prepare, by shoot type. */
export const prepare: Record<string, Loc[]> = {
  product: [
    { en: 'Clean, undamaged samples of every product', sr: 'Čisti, neoštećeni primerci svakog proizvoda' },
    { en: 'A list of products and the variants you need', sr: 'Spisak proizvoda i varijanti koje vam trebaju' },
    { en: 'Any props or packaging you want in the shot', sr: 'Rekviziti ili ambalaža koje želite u kadru' },
  ],
  brand: [
    { en: 'Who will be photographed, and their consent', sr: 'Ko se fotografiše, i njihova saglasnost' },
    { en: 'A tidy space and a quiet hour to shoot it', sr: 'Uređen prostor i miran sat za snimanje' },
    { en: 'Clothing in your brand colours, if you want them', sr: 'Odeća u bojama brenda, ako ih želite' },
  ],
  portrait: [
    { en: 'Two or three outfits', sr: 'Dve-tri kombinacije odeće' },
    { en: 'Where the photos will be used', sr: 'Gde će se fotografije koristiti' },
    { en: 'A few portraits you like, as reference', sr: 'Nekoliko portreta koji vam se dopadaju, kao referenca' },
  ],
  event: [
    { en: 'The schedule and the moments that matter most', sr: 'Raspored i trenuci koji su najvažniji' },
    { en: 'Who must be in the photos', sr: 'Ko mora da bude na fotografijama' },
    { en: 'Whether guests agreed to be photographed', sr: 'Da li su gosti saglasni da budu fotografisani' },
  ],
};

/* --------------------------------------------------------------- shared */

export const deadlines: Choice[] = [
  { id: 'none', label: { en: 'No rush', sr: 'Nema žurbe' } },
  { id: 'month', label: { en: 'Within a month', sr: 'U roku od mesec dana' } },
  { id: 'weeks', label: { en: 'Within two weeks', sr: 'U roku od dve nedelje' } },
];

import type { Loc } from '../i18n';

/**
 * What the assistant asks before a call, per service area. The four answers
 * always fill the same four slots (what, who, today, goal), so the text that
 * reaches the developer has the same shape for every area; only the wording
 * changes. Design and photography already have their own planners on the
 * "Our work" pages, so their booking blocks open those instead.
 */
export interface Intake {
  /** Four questions, in order: what, who, today, goal. */
  questions?: [Loc, Loc, Loc, Loc];
  /** Headings for the four answers in the final description. */
  headings?: [Loc, Loc, Loc, Loc];
  /** Offer the "For my business / Just for me" buttons on the second question. */
  audienceChips?: boolean;
  /** The work page whose planner gathers the details for this area. */
  planner?: string;
}

export const intake: Record<string, Intake> = {
  'software-engineering': {
    audienceChips: true,
    questions: [
      { en: 'What should we build or solve? In your own words is fine.', sr: 'Šta treba da napravimo ili rešimo? Može vašim rečima.' },
      { en: 'Who will use it, and how many people? For example: “my gym, 3 trainers” or “just for me”.', sr: 'Ko će to koristiti i koliko ljudi? Na primer: „moja teretana, 3 trenera“ ili „samo za mene“.' },
      {
        en: 'Which tools and systems do you use today (Excel, Odoo, a web shop, email, paper), and where does it get stuck?',
        sr: 'Koje alate i sisteme koristite danas (Excel, Odoo, onlajn prodavnica, imejl, papir) i gde zapinje?',
      },
      { en: 'What would a good result look like? Add a deadline or rough budget if you have one.', sr: 'Kako bi izgledao dobar rezultat? Dodajte rok ili okvirni budžet ako ih imate.' },
    ],
    headings: [
      { en: 'What to build or solve', sr: 'Šta treba napraviti ili rešiti' },
      { en: 'Who uses it', sr: 'Ko to koristi' },
      { en: 'Tools and systems today', sr: 'Alati i sistemi danas' },
      { en: 'Good result, deadline and budget', sr: 'Dobar rezultat, rok i budžet' },
    ],
  },
  crypto: {
    audienceChips: true,
    questions: [
      {
        en: 'What do you need: a wallet set up, your own node, accepting crypto in your business, records for taxes, or training?',
        sr: 'Šta vam treba: podešavanje novčanika, sopstveni čvor, prijem kripta u firmi, evidencija za porez ili obuka?',
      },
      { en: 'Is it for you personally or for a business?', sr: 'Da li je za vas lično ili za firmu?' },
      {
        en: 'What do you use today (phone, computer, which wallet)? Never write your recovery phrase, keys or amounts here.',
        sr: 'Šta danas koristite (telefon, računar, koji novčanik)? Nikada ovde ne pišite frazu za oporavak, ključeve ni iznose.',
      },
      { en: 'What should be working at the end, and by when?', sr: 'Šta treba da radi na kraju i do kada?' },
    ],
    headings: [
      { en: 'What is needed', sr: 'Šta je potrebno' },
      { en: 'For whom', sr: 'Za koga' },
      { en: 'What is used today', sr: 'Šta se danas koristi' },
      { en: 'Goal and deadline', sr: 'Cilj i rok' },
    ],
  },
  'video-editing': {
    questions: [
      {
        en: 'What kind of video do you need: short clips for social media, longer videos for YouTube, a promo, or AI-generated video?',
        sr: 'Kakav video vam treba: kratki klipovi za mreže, duži video za YouTube, promo ili video napravljen uz AI?',
      },
      { en: 'Who is it for, and where will it be published (Instagram, TikTok, YouTube, your website)?', sr: 'Za koga je i gde se objavljuje (Instagram, TikTok, YouTube, vaš sajt)?' },
      {
        en: 'What do you already have: footage from a phone or camera, how much of it, a logo, music?',
        sr: 'Šta već imate: snimke sa telefona ili kamere, koliko materijala, logo, muziku?',
      },
      { en: 'How many videos, how long, and by when?', sr: 'Koliko videa, koliko dugih i do kada?' },
    ],
    headings: [
      { en: 'Kind of video', sr: 'Vrsta videa' },
      { en: 'Audience and platforms', sr: 'Publika i platforme' },
      { en: 'Material available', sr: 'Postojeći materijal' },
      { en: 'Number, length and deadline', sr: 'Broj, dužina i rok' },
    ],
  },
  'design-branding': { planner: 'brand-identity' },
  photography: { planner: 'product-photography' },
};

/** For a service page in a planner area, the closest planner. */
export const plannerForService: Record<string, string> = {
  'brand-identity': 'brand-identity',
  'graphic-design': 'brand-identity',
  'ui-ux-design': 'website-design',
  product: 'product-photography',
  'brand-business': 'brand-photography',
  portraits: 'portrait-session',
  'events-weddings': 'brand-photography',
};

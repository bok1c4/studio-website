import type { Loc } from '../i18n';

/**
 * The online payments guide: short questions about what is sold, where, to whom
 * and with what the business already works (fiscal register, shop, accounting).
 * The answers become the description the engineer reads before the call.
 * Everything runs in the browser; the logic is in src/scripts/pay-guide.ts.
 */

export interface PayOption {
  id: string;
  /** Shown on the chip. */
  label: Loc;
  /** Used inside the sentence; the label is used when this is missing. */
  says?: Loc;
}

export interface PayStep {
  id: string;
  q: Loc;
  hint?: Loc;
  /** Several answers or exactly one. */
  multi: boolean;
  options: PayOption[];
  /** Sentence for the description; {list} is the chosen answers. */
  say: Loc;
  /** A free text field under the options, and the sentence it goes into. */
  other?: { label: Loc; say: Loc };
  /** May be left empty. */
  optional?: boolean;
}

const O = (id: string, en: string, sr: string, saysEn?: string, saysSr?: string): PayOption => ({
  id,
  label: { en, sr },
  says: saysEn && saysSr ? { en: saysEn, sr: saysSr } : undefined,
});

export const paySteps: PayStep[] = [
  {
    id: 'sell',
    q: { en: 'What do you sell?', sr: 'Šta prodajete?' },
    hint: { en: 'Pick everything that applies.', sr: 'Izaberite sve što važi.' },
    multi: true,
    options: [
      O('products', 'Products', 'Proizvode', 'products', 'proizvode'),
      O('services', 'Services and appointments', 'Usluge i termine', 'services and appointments', 'usluge i termine'),
      O('subscriptions', 'Memberships and subscriptions', 'Članarine i pretplate', 'memberships and subscriptions', 'članarine i pretplate'),
      O('digital', 'Digital products and courses', 'Digitalne proizvode i kurseve', 'digital products and courses', 'digitalne proizvode i kurseve'),
      O('b2b', 'Work for other companies, on invoice', 'Poslove za firme, uz fakturu', 'work for other companies, on invoice', 'poslove za firme, uz fakturu'),
    ],
    say: { en: 'We sell {list}.', sr: 'Prodajemo {list}.' },
    other: {
      label: { en: 'In one line, what is your business? (optional)', sr: 'U jednoj rečenici, čime se bavite? (nije obavezno)' },
      say: { en: 'In short: {text}.', sr: 'Ukratko: {text}.' },
    },
  },
  {
    id: 'where',
    q: { en: 'Where do customers pay you?', sr: 'Gde vam kupci plaćaju?' },
    multi: true,
    options: [
      O('site', 'On the website or online shop', 'Na sajtu ili u onlajn prodavnici', 'on our website or online shop', 'na sajtu ili u onlajn prodavnici'),
      O('app', 'In a mobile app', 'U mobilnoj aplikaciji', 'in a mobile app', 'u mobilnoj aplikaciji'),
      O('store', 'In the shop or venue, at the till', 'U radnji ili lokalu, na kasi', 'in the shop or venue, at the till', 'u radnji ili lokalu, na kasi'),
      O('field', 'On site or on delivery', 'Na terenu ili pri dostavi', 'on site or on delivery', 'na terenu ili pri dostavi'),
      O('chat', 'Through messages and social media', 'Preko poruka i društvenih mreža', 'after ordering through messages and social media', 'posle porudžbine preko poruka i društvenih mreža'),
      O('invoice', 'By bank transfer on an invoice', 'Uplatom na račun po fakturi', 'by bank transfer on an invoice', 'uplatom na račun po fakturi'),
    ],
    say: { en: 'Customers pay {list}.', sr: 'Kupci plaćaju {list}.' },
  },
  {
    id: 'who',
    q: { en: 'Where are your customers?', sr: 'Gde su vam kupci?' },
    multi: true,
    options: [
      O('rs', 'In Serbia', 'U Srbiji', 'in Serbia', 'u Srbiji'),
      O('eu', 'In the European Union', 'U Evropskoj uniji', 'in the European Union', 'u Evropskoj uniji'),
      O('world', 'In the US and the rest of the world', 'U SAD-u i ostatku sveta', 'in the US and the rest of the world', 'u SAD-u i ostatku sveta'),
    ],
    say: { en: 'Our customers are {list}.', sr: 'Kupci su nam {list}.' },
  },
  {
    id: 'methods',
    q: { en: 'How should customers be able to pay?', sr: 'Kako želite da kupci plaćaju?' },
    hint: { en: 'Pick what your customers ask for, or let us suggest.', sr: 'Izaberite ono što kupci traže ili nam prepustite da predložimo.' },
    multi: true,
    options: [
      O('cards', 'Cards', 'Platnim karticama', 'by card', 'karticom'),
      O('ips', 'IPS QR (instant, in dinars)', 'IPS QR kodom (instant, u dinarima)', 'with IPS QR, instantly in dinars', 'IPS QR kodom, odmah u dinarima'),
      O('paypal', 'PayPal', 'PayPal-om', 'with PayPal', 'PayPal-om'),
      O('transfer', 'Bank transfer on an invoice', 'Uplatom na račun po fakturi', 'by bank transfer on an invoice', 'uplatom na račun po fakturi'),
      O('btc', 'Bitcoin or Lightning', 'Bitcoinom ili Lightningom', 'with Bitcoin or Lightning', 'Bitcoinom ili Lightningom'),
      O('xmr', 'Monero', 'Monerom', 'with Monero', 'Monerom'),
      O('stable', 'Stablecoins (USDT, USDC)', 'Stablecoinima (USDT, USDC)', 'with stablecoins', 'stablecoinima'),
      O('unsure', 'Not sure, suggest something', 'Ne znam, predložite vi'),
    ],
    say: { en: 'We want customers to be able to pay {list}.', sr: 'Želimo da kupci mogu da plate {list}.' },
  },
  {
    id: 'have',
    q: { en: 'What do you already have?', sr: 'Šta već imate?' },
    hint: { en: 'New payments connect to these, so nothing is typed twice.', sr: 'Nova plaćanja se povezuju sa ovim, da se ništa ne kuca dva puta.' },
    multi: true,
    optional: true,
    options: [
      O('fiscal', 'A fiscal register or ESIR', 'Fiskalnu kasu ili ESIR', 'a fiscal register (ESIR)', 'fiskalnu kasu (ESIR)'),
      O('shop', 'An online shop (WooCommerce, Shopify or similar)', 'Onlajn prodavnicu (WooCommerce, Shopify i slično)', 'an online shop', 'onlajn prodavnicu'),
      O('erp', 'Accounting or ERP software', 'Knjigovodstveni ili ERP program', 'accounting or ERP software', 'knjigovodstveni ili ERP program'),
      O('acquirer', 'A card agreement with a bank', 'Ugovor sa bankom za kartice', 'a card agreement with a bank', 'ugovor sa bankom za kartice'),
      O('fx', 'A foreign currency account', 'Devizni račun', 'a foreign currency account', 'devizni račun'),
      O('none', 'None of these yet', 'Još ništa od toga'),
    ],
    say: { en: 'We already have {list}.', sr: 'Već imamo {list}.' },
  },
  {
    id: 'pain',
    q: { en: 'What bothers you most today?', sr: 'Šta vam danas najviše smeta?' },
    multi: true,
    optional: true,
    options: [
      O('match', 'We match payments to orders by hand', 'Uplate ručno povezujemo sa porudžbinama', 'we match payments to orders by hand', 'uplate ručno povezujemo sa porudžbinama'),
      O('drop', 'Customers give up at checkout', 'Kupci odustaju kod plaćanja', 'customers give up at checkout', 'kupci odustaju kod plaćanja'),
      O('receipts', 'Fiscal receipts are issued by hand', 'Fiskalne račune izdajemo ručno', 'fiscal receipts are issued by hand', 'fiskalne račune izdajemo ručno'),
      O('refunds', 'Refunds are complicated', 'Povraćaj novca je komplikovan', 'refunds are complicated', 'povraćaj novca je komplikovan'),
      O('books', 'The accountant has no clear view of payments', 'Knjigovođa nema pregled uplata', 'the accountant has no clear view of payments', 'knjigovođa nema pregled uplata'),
      O('recurring', 'Memberships are not charged on their own', 'Članarine se ne naplaćuju same', 'memberships are not charged on their own', 'članarine se ne naplaćuju same'),
      O('abroad', 'Customers abroad cannot pay easily', 'Kupci iz inostranstva ne mogu lako da plate', 'customers abroad cannot pay easily', 'kupci iz inostranstva ne mogu lako da plate'),
    ],
    say: { en: 'What bothers us most: {list}.', sr: 'Najviše nam smeta to što {list}.' },
    other: {
      label: { en: 'Something else', sr: 'Nešto drugo' },
      say: { en: 'Also: {text}.', sr: 'Takođe: {text}.' },
    },
  },
  {
    id: 'volume',
    q: { en: 'About how many payments a month?', sr: 'Otprilike koliko plaćanja mesečno?' },
    multi: false,
    options: [
      O('small', 'Up to 50', 'Do 50', 'up to 50', 'do 50'),
      O('mid', '50 to 500', '50 do 500', '50 to 500', '50 do 500'),
      O('large', 'More than 500', 'Više od 500', 'more than 500', 'više od 500'),
      O('unknown', 'We do not know yet', 'Još ne znamo'),
    ],
    say: { en: 'About {list} payments a month.', sr: 'Otprilike {list} plaćanja mesečno.' },
  },
];

/** Sentences for answers that do not fit the step's sentence. */
export const paySpecial: Record<string, Loc> = {
  unsure: { en: 'We are not sure which payment methods fit best, so suggestions are welcome.', sr: 'Nismo sigurni koji načini plaćanja nam najviše odgovaraju, pa su predlozi dobrodošli.' },
  none: { en: 'We do not have a fiscal register, online shop or accounting software connected yet.', sr: 'Još nemamo povezanu fiskalnu kasu, onlajn prodavnicu ni knjigovodstveni program.' },
  unknown: { en: 'We do not know the number of payments yet.', sr: 'Broj plaćanja još ne znamo.' },
};

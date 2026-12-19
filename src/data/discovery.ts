import type { Loc } from '../i18n';

/**
 * Problem discovery: a few short questions that walk visitors through their own day
 * before they write anything. Their answers become a starting description they can edit.
 * Everything runs in the browser; no AI call is needed for this step.
 *
 * Shown on the demos listed in `discoverySlugs`.
 */

export type PlaceId = 'business' | 'employee' | 'school' | 'home' | 'freelance';

export interface Place {
  id: PlaceId;
  label: Loc;
  /** First sentence of the description. */
  says: Loc;
  /** Placeholder for the optional one-line detail. */
  detailHint: Loc;
}

export interface Task {
  id: string;
  /** Noun phrase, used both as the chip label and inside sentences. */
  label: Loc;
  /** Work slug of the demo that fits this task best. */
  demo: string;
}

export const places: Place[] = [
  {
    id: 'business',
    label: { en: 'I run my own business', sr: 'Imam svoj posao' },
    says: { en: 'I run my own business.', sr: 'Imam svoj posao.' },
    detailHint: { en: 'e.g. a dental practice with 5 people', sr: 'npr. stomatološka ordinacija sa 5 zaposlenih' },
  },
  {
    id: 'employee',
    label: { en: 'I work in a company', sr: 'Radim u firmi' },
    says: { en: 'I work in a company.', sr: 'Radim u firmi.' },
    detailHint: { en: 'e.g. sales team at a distributor, 40 people', sr: 'npr. prodaja u distributerskoj firmi, 40 ljudi' },
  },
  {
    id: 'school',
    label: { en: 'I study or teach', sr: 'Studiram ili predajem' },
    says: { en: 'I study or teach.', sr: 'Studiram ili predajem.' },
    detailHint: { en: 'e.g. third-year economics student', sr: 'npr. student treće godine ekonomije' },
  },
  {
    id: 'freelance',
    label: { en: 'I freelance or create content', sr: 'Frilenser sam ili kreator' },
    says: { en: 'I freelance or create content.', sr: 'Radim kao frilenser ili kreator.' },
    detailHint: { en: 'e.g. personal trainer with 30 clients', sr: 'npr. lični trener sa 30 klijenata' },
  },
  {
    id: 'home',
    label: { en: 'It is about my home and personal life', sr: 'Tiče se kuće i ličnog života' },
    says: { en: 'This is about my home and personal life.', sr: 'Ovo se tiče moje kuće i ličnog života.' },
    detailHint: { en: 'e.g. family of four, two kids at school', sr: 'npr. četvoročlana porodica, dvoje dece u školi' },
  },
];

const T = (id: string, en: string, sr: string, demo: string): Task => ({ id, label: { en, sr }, demo });

/** What people repeat by hand, by where they spend the day. */
export const tasks: Record<PlaceId, Task[]> = {
  business: [
    T('answer-same', 'answering the same customer questions', 'odgovaranje na ista pitanja kupaca', 'chat-assistant'),
    T('missed-calls', 'missed calls while we are busy', 'propušteni pozivi dok smo zauzeti', 'phone-assistant'),
    T('copy-data', 'copying data from emails and messages into spreadsheets', 'prepisivanje podataka iz mejlova i poruka u tabele', 'workflow-automation'),
    T('invoices', 'typing invoices, quotes and orders', 'kucanje faktura, ponuda i porudžbina', 'document-processing'),
    T('booking', 'booking and moving appointments by phone', 'zakazivanje i pomeranje termina telefonom', 'business-application'),
    T('reminders', 'chasing customers for payments and reminders', 'jurenje kupaca za uplate i podsetnike', 'workflow-automation'),
    T('stock', 'tracking stock, orders and deliveries', 'praćenje zaliha, porudžbina i isporuka', 'business-application'),
    T('reports', 'putting together weekly or monthly reports', 'sklapanje nedeljnih ili mesečnih izveštaja', 'workflow-automation'),
    T('payments', 'taking payments by hand or bank transfer only', 'naplata ručno ili samo preko uplatnice', 'online-payments'),
  ],
  employee: [
    T('copy-systems', 'copying the same data between two systems', 'prepisivanje istih podataka iz jednog sistema u drugi', 'workflow-automation'),
    T('find-docs', 'searching for documents, procedures and old emails', 'traženje dokumenata, procedura i starih mejlova', 'knowledge-assistant'),
    T('same-questions', 'answering colleagues’ same questions', 'odgovaranje kolegama na ista pitanja', 'knowledge-assistant'),
    T('reports', 'building reports from several spreadsheets', 'pravljenje izveštaja iz više tabela', 'workflow-automation'),
    T('read-docs', 'reading invoices, contracts or CVs and typing out the important parts', 'čitanje faktura, ugovora ili CV-jeva i prekucavanje bitnog', 'document-processing'),
    T('approvals', 'chasing approvals and signatures by email', 'jurenje odobrenja i potpisa mejlom', 'business-application'),
    T('imports', 'preparing import files for our ERP or CRM', 'pripremanje fajlova za uvoz u ERP ili CRM', 'workflow-automation'),
    T('meetings', 'writing up meeting notes and tasks', 'pisanje zapisnika i zadataka sa sastanaka', 'workflow-automation'),
  ],
  school: [
    T('notes', 'turning lectures and PDFs into notes', 'pravljenje beleški iz predavanja i PDF-ova', 'knowledge-assistant'),
    T('schedule', 'keeping track of deadlines, exams and schedules', 'praćenje rokova, ispita i rasporeda', 'business-application'),
    T('search', 'searching through course materials', 'traženje kroz materijale za predmete', 'knowledge-assistant'),
    T('group', 'coordinating group projects', 'dogovaranje oko grupnih projekata', 'business-application'),
    T('grading', 'checking assignments and giving feedback', 'pregledanje radova i davanje komentara', 'document-processing'),
    T('emails', 'writing the same emails again and again', 'pisanje istih mejlova iznova', 'workflow-automation'),
  ],
  freelance: [
    T('clients-msgs', 'answering client messages and enquiries', 'odgovaranje na poruke i upite klijenata', 'chat-assistant'),
    T('quotes', 'writing quotes and invoices', 'pisanje ponuda i faktura', 'document-processing'),
    T('booking', 'booking sessions and sending reminders', 'zakazivanje termina i slanje podsetnika', 'business-application'),
    T('plans', 'making plans or programmes for each client', 'pravljenje planova ili programa za svakog klijenta', 'business-application'),
    T('posting', 'posting and repurposing content on social media', 'objavljivanje i prepakivanje sadržaja na mrežama', 'short-form-series'),
    T('editing', 'editing videos and photos', 'montaža videa i obrada fotografija', 'short-form-series'),
    T('payments', 'collecting payments from clients', 'naplata od klijenata', 'online-payments'),
  ],
  home: [
    T('bills', 'paying bills and keeping track of them', 'plaćanje i praćenje računa', 'workflow-automation'),
    T('photos', 'photos and files scattered across phones and laptops', 'fotografije i fajlovi razbacani po telefonima i laptopovima', 'private-ai'),
    T('family-calendar', 'keeping the family calendar in sync', 'usklađivanje porodičnog kalendara', 'business-application'),
    T('budget', 'tracking the household budget', 'praćenje kućnog budžeta', 'workflow-automation'),
    T('paperwork', 'paperwork, forms and applications', 'papirologija, formulari i prijave', 'document-processing'),
    T('meals', 'planning meals, training or shopping', 'planiranje obroka, treninga ili kupovine', 'business-application'),
    T('subscriptions', 'paying for many subscriptions and cloud storage', 'plaćanje mnogo pretplata i cloud skladišta', 'private-ai'),
  ],
};

/** How often the main task happens, as times per month. */
export const frequencies: { id: string; label: Loc; perMonth: number }[] = [
  { id: 'many-daily', label: { en: 'Several times a day', sr: 'Više puta dnevno' }, perMonth: 66 },
  { id: 'daily', label: { en: 'Once a day', sr: 'Jednom dnevno' }, perMonth: 22 },
  { id: 'few-weekly', label: { en: 'A few times a week', sr: 'Nekoliko puta nedeljno' }, perMonth: 12 },
  { id: 'weekly', label: { en: 'Once a week', sr: 'Jednom nedeljno' }, perMonth: 4 },
  { id: 'monthly', label: { en: 'Once a month', sr: 'Jednom mesečno' }, perMonth: 1 },
];

/** How long it takes each time, in minutes. */
export const durations: { id: string; label: Loc; minutes: number }[] = [
  { id: '5', label: { en: 'About 5 minutes', sr: 'Oko 5 minuta' }, minutes: 5 },
  { id: '15', label: { en: '15 minutes', sr: '15 minuta' }, minutes: 15 },
  { id: '30', label: { en: 'Half an hour', sr: 'Pola sata' }, minutes: 30 },
  { id: '60', label: { en: 'An hour', sr: 'Sat vremena' }, minutes: 60 },
  { id: '180', label: { en: 'Several hours', sr: 'Više sati' }, minutes: 180 },
];

/** Where the information lives today. */
export const sources: { id: string; label: Loc }[] = [
  { id: 'paper', label: { en: 'paper and notebooks', sr: 'papir i sveske' } },
  { id: 'sheets', label: { en: 'Excel or Google Sheets', sr: 'Excel ili Google Sheets' } },
  { id: 'email', label: { en: 'email', sr: 'mejl' } },
  { id: 'chat', label: { en: 'Viber, WhatsApp or other chats', sr: 'Viber, WhatsApp i druge poruke' } },
  { id: 'phone', label: { en: 'phone calls', sr: 'telefonski pozivi' } },
  { id: 'software', label: { en: 'a program we already use (ERP, CRM, accounting)', sr: 'program koji već koristimo (ERP, CRM, knjigovodstvo)' } },
  { id: 'head', label: { en: 'only in people’s heads', sr: 'samo u glavama ljudi' } },
];

/** What a good outcome would look like. */
export const outcomes: { id: string; label: Loc; says: Loc }[] = [
  {
    id: 'auto',
    label: { en: 'It just happens on its own', sr: 'Da se radi samo od sebe' },
    says: { en: 'Ideally this would happen on its own, and I would only see the result.', sr: 'Idealno bi bilo da se ovo radi samo od sebe, a da ja vidim samo rezultat.' },
  },
  {
    id: 'draft',
    label: { en: 'I get a draft and approve it', sr: 'Da dobijem nacrt, pa ja odobrim' },
    says: { en: 'I would like a ready draft that I check and approve with one click.', sr: 'Najbolje bi bilo da dobijem gotov nacrt koji proverim i odobrim jednim klikom.' },
  },
  {
    id: 'one-place',
    label: { en: 'Everything in one place', sr: 'Da sve bude na jednom mestu' },
    says: { en: 'I would like everything in one place instead of scattered across tools.', sr: 'Želim da sve bude na jednom mestu, a ne razbacano po alatima.' },
  },
  {
    id: 'remind',
    label: { en: 'It reminds me and others', sr: 'Da podseća mene i druge' },
    says: { en: 'It should remind me and the people involved, so nothing is forgotten.', sr: 'Trebalo bi da podseća mene i ljude koji učestvuju, da se ništa ne zaboravi.' },
  },
  {
    id: 'unsure',
    label: { en: 'Not sure, suggest something', sr: 'Ne znam, predložite vi' },
    says: { en: 'I am not sure what the solution looks like, so I am open to suggestions.', sr: 'Ne znam tačno kako bi rešenje izgledalo, pa su predlozi dobrodošli.' },
  },
];

/** Demos where the discovery assistant leads; the others keep the quick examples. */
export const discoverySlugs = new Set([
  'any-problem',
  'workflow-automation',
  'business-application',
  'document-processing',
  'knowledge-assistant',
  'chat-assistant',
  'phone-assistant',
  'private-ai',
]);

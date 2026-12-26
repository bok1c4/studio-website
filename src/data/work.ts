import type { Loc } from '../i18n';
import type { PlateKind } from './services';
import type { DemoKind } from '../demos/schemas';

/**
 * "Our work" items. Each one is an interactive demo: the visitor describes an
 * idea and the AI drafts a concept a specialist can pick up.
 *
 * Photography items also have a gallery. An entry with `src: null` is not
 * shown; put real files in public/images/work/<slug>/ and set `src` once the
 * photographer approves them.
 */
export interface Photo {
  src: string | null;
  alt: Loc;
}

export interface WorkItem {
  slug: string;
  discipline: PlateKind;
  family: string;
  service: string;
  demo: DemoKind;
  title: Loc;
  /** One line on the work grid. */
  tagline: Loc;
  /**
   * Words the site assistant matches a question against, in both languages. Kept apart from the
   * tagline, so the card can be written for a reader without changing which questions lead here.
   */
  words: string;
  /** What the visitor gets from the demo. */
  intro: Loc;
  /** Starting ideas the visitor can click (shown when there is no guide). */
  ideas: Loc[];
  /** Extra instruction for the model when several items share a demo kind. Server-side only. */
  demoNote?: string;
  gallery?: Photo[];
}

const photos = (subject: Loc): Photo[] =>
  [1, 2, 3, 4, 5, 6].map((n) => ({
    src: null,
    alt: { en: `${subject.en}, photo ${n}`, sr: `${subject.sr}, fotografija ${n}` },
  }));

export const work: WorkItem[] = [
  {
    slug: 'any-problem',
    discipline: 'ai',
    family: 'software-engineering',
    service: 'ai-automation',
    demo: 'solution',
    title: { en: 'Describe any problem', sr: 'Opišite bilo koji problem' },
    tagline: {
      en: 'Write what costs you time, money or customers. You get two or three ways to fix it and the smallest first step.',
      sr: 'Napišite šta vas košta vremena, novca ili klijenata. Dobijate dva ili tri načina da se to reši i najmanji prvi korak.',
    },
    words: 'Tell us what is not working, see ways to solve it Recite šta ne radi, vidite kako može da se reši',
    intro: {
      en: 'Not sure what you need? Describe what is costing you time, money or customers. The assistant suggests two or three ways to fix it, with or without AI. It shows which systems would be connected and the smallest first step.',
      sr: 'Niste sigurni šta vam treba? Opišite šta vas košta vremena, novca ili klijenata. Asistent predlaže dva ili tri načina da se to reši, sa AI-jem ili bez njega. Pokazuje i koji bi se sistemi povezali i koji je najmanji prvi korak.',
    },
    ideas: [],
  },
  {
    slug: 'business-application',
    discipline: 'tech',
    family: 'software-engineering',
    service: 'business-applications',
    demo: 'business-app',
    title: { en: 'Business application', sr: 'Poslovna aplikacija' },
    tagline: {
      en: 'Describe the process that goes badly today. You get who would use the application, its main screens and a first version worth building.',
      sr: 'Opišite proces koji danas ide loše. Dobijate ko bi koristio aplikaciju, njene glavne ekrane i prvu verziju koju vredi napraviti.',
    },
    words: 'Describe your process, see a first app concept Opišite proces, vidite prvi koncept aplikacije',
    intro: {
      en: 'Describe the process that is not working well. The assistant asks a few questions, then sketches who uses the app, its main screens and a first version worth building.',
      sr: 'Opišite proces koji vam ne ide kako treba. Asistent postavlja nekoliko pitanja, a zatim skicira ko koristi aplikaciju, njene glavne ekrane i prvu verziju koju vredi napraviti.',
    },
    ideas: [
      { en: 'We take catering orders by phone and track them in a spreadsheet.', sr: 'Porudžbine za ketering primamo telefonom i vodimo ih u tabeli.' },
      { en: 'Our field technicians need to log jobs and photos from their phones.', sr: 'Naši serviseri treba da sa telefona beleže intervencije i fotografije.' },
    ],
  },
  {
    slug: 'online-payments',
    discipline: 'tech',
    family: 'software-engineering',
    service: 'online-payments',
    demo: 'payments',
    title: { en: 'Online payments', sr: 'Online plaćanje' },
    tagline: {
      en: 'Answer a few questions about how you sell. The engineer proposes how cards, IPS, PayPal or crypto connect to your shop, till and bookkeeping.',
      sr: 'Odgovorite na nekoliko pitanja o tome kako prodajete. Inženjer predlaže kako se kartice, IPS, PayPal ili kripto povezuju sa prodavnicom, kasom i knjigovodstvom.',
    },
    words: 'Cards, IPS, PayPal or crypto, connected to your shop, till and bookkeeping Kartice, IPS, PayPal ili kripto, povezano sa prodavnicom, kasom i knjigovodstvom',
    intro: {
      en: 'Your customers want to pay by card, IPS QR, PayPal or crypto, and the payments have to agree with the till, shop or accountant you already have. Answer a few questions about how you sell. The engineer uses them to propose how payments reach your account and connect to orders, fiscal receipts and your bookkeeping.',
      sr: 'Kupci žele da plate karticom, IPS QR kodom, PayPal-om ili kriptovalutama, a vi već imate kasu, prodavnicu ili knjigovođu sa kojima sve mora da se slaže. Odgovorite na nekoliko pitanja o tome kako prodajete. Inženjer na osnovu njih predlaže kako uplate stižu na vaš račun i kako se povezuju sa porudžbinama, fiskalnim računima i knjigovodstvom.',
    },
    ideas: [],
  },
  {
    slug: 'workflow-automation',
    discipline: 'ai',
    family: 'software-engineering',
    service: 'ai-automation',
    demo: 'workflow',
    title: { en: 'Workflow automation', sr: 'Automatizacija procesa' },
    tagline: {
      en: 'Describe a task your team repeats every day. You see which steps run on their own, where AI helps and where a person approves.',
      sr: 'Opišite posao koji tim ponavlja svakog dana. Vidite koji koraci idu sami, gde pomaže AI i gde odobrava čovek.',
    },
    words: 'Describe a repetitive task, see it automated Opišite posao koji se ponavlja, vidite kako se automatizuje',
    intro: {
      en: 'Describe a task your team repeats every day. The assistant breaks it into steps. You see which steps run on their own, where AI helps and where a person approves.',
      sr: 'Opišite posao koji vaš tim ponavlja svakog dana. Asistent ga rastavlja na korake. Vidite koji koraci idu sami, gde pomaže AI, a gde čovek odobrava.',
    },
    ideas: [
      { en: 'We copy supplier invoices from email into our accounting software by hand.', sr: 'Fakture dobavljača ručno prepisujemo iz imejla u knjigovodstveni program.' },
      { en: 'New website enquiries should go to the right person with a summary.', sr: 'Novi upiti sa sajta treba da stignu pravoj osobi, uz kratak rezime.' },
    ],
  },
  {
    slug: 'phone-assistant',
    discipline: 'ai',
    family: 'software-engineering',
    service: 'chatbots',
    demo: 'phone-assistant',
    title: { en: 'AI phone assistant', sr: 'AI telefonski asistent' },
    tagline: {
      en: 'Describe your business and the calls you get. You read an example call and the summary your team would receive after it.',
      sr: 'Opišite posao i pozive koje dobijate. Pročitate primer poziva i sažetak koji bi vaš tim dobio posle njega.',
    },
    words: 'Describe your business, see how the assistant answers calls Opišite posao, vidite kako se asistent javlja na pozive',
    intro: {
      en: 'Describe your business and the calls you get. The assistant drafts an example call with a customer and the summary your team would receive afterwards, and shows what it should hand over to a person.',
      sr: 'Opišite svoj posao i pozive koje dobijate. Asistent sastavlja primer razgovora sa klijentom i rezime koji bi vaš tim dobio posle poziva, i pokazuje šta treba da prepusti čoveku.',
    },
    ideas: [
      { en: 'A dental practice that misses calls while the dentists are with patients.', sr: 'Stomatološka ordinacija koja propušta pozive dok su doktori sa pacijentima.' },
      { en: 'A restaurant that takes table reservations by phone in the evening rush.', sr: 'Restoran koji u večernjoj gužvi prima rezervacije stolova telefonom.' },
      { en: 'A plumbing service that gets urgent calls at night.', sr: 'Vodoinstalaterski servis koji noću dobija hitne pozive.' },
    ],
  },
  {
    slug: 'chat-assistant',
    discipline: 'ai',
    family: 'software-engineering',
    service: 'chatbots',
    demo: 'phone-assistant',
    demoNote: 'Use channel "chat": a customer-facing chat assistant on the website or in messaging apps (WhatsApp, Viber, Instagram). Set durationSeconds to 0.',
    title: { en: 'Website and messaging chat assistant', sr: 'Čet asistent za sajt i poruke' },
    tagline: {
      en: 'Describe what customers write to you about. You read an example chat and see what the assistant hands over to a person.',
      sr: 'Opišite o čemu vam klijenti pišu. Pročitate primer četa i vidite šta asistent predaje čoveku.',
    },
    words: 'See how it would answer your customers in chat Vidite kako bi odgovarao vašim klijentima u četu',
    intro: {
      en: 'Describe your business and what customers write to you about. The assistant drafts an example chat and the summary your team would get, and shows what it should hand over to a person.',
      sr: 'Opišite posao i o čemu vam klijenti pišu. Asistent sastavlja primer četa i rezime koji bi tim dobio, i pokazuje šta treba da prepusti čoveku.',
    },
    ideas: [],
  },
  {
    slug: 'knowledge-assistant',
    discipline: 'ai',
    family: 'software-engineering',
    service: 'knowledge-assistant',
    demo: 'phone-assistant',
    demoNote: 'Use channel "chat": an internal assistant that the business\'s own staff ask, answering only from company documents and naming the source document in each answer. The "caller" is an employee. Set durationSeconds to 0.',
    title: { en: 'Internal knowledge assistant', sr: 'Interni asistent za znanje firme' },
    tagline: {
      en: 'Describe what your team keeps asking and where the answers are kept. You read an example answer, with its sources.',
      sr: 'Opišite šta vaš tim stalno pita i gde se odgovori čuvaju. Pročitate primer odgovora, sa izvorima.',
    },
    words: 'Your team asks, the assistant answers from your documents Tim pita, asistent odgovara iz vaših dokumenata',
    intro: {
      en: 'Describe what your team keeps asking and where the answers are kept today. The assistant drafts an example conversation with a colleague, with sources, and shows what should stay with a person.',
      sr: 'Opišite šta vaš tim stalno pita i gde se odgovori danas nalaze. Asistent sastavlja primer razgovora sa kolegom, uz navedene izvore, i pokazuje šta treba da ostane čoveku.',
    },
    ideas: [],
  },
  {
    slug: 'document-processing',
    discipline: 'ai',
    family: 'software-engineering',
    service: 'document-ai',
    demo: 'workflow',
    demoNote: 'Focus on documents: which fields AI extracts from which document type, how results are checked, and where they are written.',
    title: { en: 'Document processing', sr: 'Obrada dokumenata' },
    tagline: {
      en: 'Describe the documents you handle by hand. You see how AI would read them, what a person checks and where the data goes.',
      sr: 'Opišite dokumente koje obrađujete ručno. Vidite kako bi ih AI čitao, šta proverava čovek i gde podaci idu.',
    },
    words: 'AI reads and files your invoices, orders and contracts AI čita i razvrstava fakture, porudžbenice i ugovore',
    intro: {
      en: 'Describe the documents you handle by hand. The assistant shows how AI would read them, what a person checks, and where the data goes.',
      sr: 'Opišite dokumenta koja obrađujete ručno. Asistent pokazuje kako bi ih AI čitao, šta proverava čovek i gde podaci završavaju.',
    },
    ideas: [],
  },
  {
    slug: 'private-ai',
    discipline: 'ai',
    family: 'software-engineering',
    service: 'ai-infrastructure',
    demo: 'solution',
    demoNote: 'Focus on infrastructure: where the AI should run (cloud API, the business\'s own server, or GPUs the studio rents and manages), which existing systems it connects to through their APIs, and the privacy and cost trade-off of each option.',
    title: { en: 'Private AI and connected systems', sr: 'Privatni AI i povezani sistemi' },
    tagline: {
      en: 'Tell us what AI should do and which systems you use. You get a comparison of the cloud, your own server and rented GPUs.',
      sr: 'Recite šta AI treba da radi i koje sisteme koristite. Dobijate poređenje clouda, sopstvenog servera i iznajmljenih GPU-ova.',
    },
    words: 'Your AI, on your servers or on GPUs we rent Vaš AI, na vašim serverima ili na GPU-ovima koje iznajmljujemo',
    intro: {
      en: 'Tell us what you want AI to do and what systems you already use. The assistant compares running it in the cloud, on your own server or on rented GPUs, and maps how it connects to your systems.',
      sr: 'Recite šta želite da AI radi i koje sisteme već koristite. Asistent poredi rad u cloudu, na vašem serveru ili na iznajmljenim GPU-ovima i pokazuje kako se povezuje sa vašim sistemima.',
    },
    ideas: [],
  },
  {
    slug: 'brand-identity',
    discipline: 'design',
    family: 'design-branding',
    service: 'brand-identity',
    demo: 'brand-identity',
    title: { en: 'Brand identity', sr: 'Vizuelni identitet' },
    tagline: {
      en: 'Name, character, colours and what you need made. A moodboard changes as you answer, and the designer reads it before your call.',
      sr: 'Naziv, karakter, boje i šta vam treba. Moodboard se menja dok odgovarate, a dizajner ga čita pre razgovora.',
    },
    words: 'Build your brief, see a live moodboard Sastavite brief, vidite moodboard uživo',
    intro: {
      en: 'Name, character, colours and what you need made. A moodboard follows your answers, and the designer reads the brief before your call.',
      sr: 'Naziv, karakter, boje i šta vam treba. Moodboard prati vaše odgovore, a dizajner čita brief pre razgovora.',
    },
    ideas: [
      { en: 'A small coffee roaster called Ember & Bean, warm and local.', sr: 'Mala pržionica kafe „Žar i zrno“, topla i lokalna.' },
      { en: 'Nova Ledger, an accounting practice for young companies.', sr: 'Nova Knjiga, knjigovodstvena agencija za mlade firme.' },
    ],
  },
  {
    slug: 'website-design',
    discipline: 'design',
    family: 'design-branding',
    service: 'ui-ux-design',
    demo: 'website-design',
    title: { en: 'Website design', sr: 'Dizajn sajta' },
    tagline: {
      en: 'Who the site is for, how it should feel and what you already have. A moodboard changes as you answer.',
      sr: 'Za koga je sajt, kakav utisak treba da ostavi i šta već imate. Moodboard se menja dok odgovarate.',
    },
    words: 'Build your brief, see a live moodboard Sastavite brief, vidite moodboard uživo',
    intro: {
      en: 'Who the site is for, how it should feel, and what you already have. A moodboard follows your answers, and the designer reads the brief before your call.',
      sr: 'Za koga je sajt, kakav utisak treba da ostavi i šta već imate. Moodboard prati vaše odgovore, a dizajner čita brief pre razgovora.',
    },
    ideas: [
      { en: 'A physiotherapy practice that wants patients to book online.', sr: 'Ordinacija za fizikalnu terapiju koja želi onlajn zakazivanje.' },
      { en: 'A family winery that offers tastings and sells wine.', sr: 'Porodična vinarija koja nudi degustacije i prodaje vino.' },
    ],
  },
  {
    slug: 'short-form-series',
    discipline: 'video',
    family: 'video-editing',
    service: 'short-form',
    demo: 'short-form-video',
    title: { en: 'Short-form video series', sr: 'Serija kratkih videa' },
    tagline: {
      en: 'Describe the video, or a reel you liked and why. You get the opening, each shot with its length, and the captions.',
      sr: 'Opišite video, ili reel koji vam se dopao i zašto. Dobijate početak, svaki kadar sa trajanjem i titlove.',
    },
    words: 'Describe a reel, get a shot-by-shot plan Opišite video, dobijte plan kadar po kadar',
    intro: {
      en: 'Describe the video you want, or a reel you liked and why. The assistant drafts the hook, a shot-by-shot plan with timings and the captions. Then a video editor does the real edit.',
      sr: 'Opišite video koji želite, ili reel koji vam se dopao i zašto. Asistent predlaže početak koji zadržava pažnju, plan kadrova sa trajanjem i titlove. Pravu montažu posle radi video montažer.',
    },
    ideas: [
      { en: 'A 20-second reel for a new menu item at our restaurant.', sr: 'Reel od 20 sekundi za novo jelo u našem restoranu.' },
      { en: 'Weekly tips from our service technician, filmed on a phone.', sr: 'Nedeljni saveti našeg servisera, snimljeni telefonom.' },
    ],
  },
  {
    slug: 'long-form-series',
    discipline: 'video',
    family: 'video-editing',
    service: 'long-form',
    demo: 'short-form-video',
    title: { en: 'Long-form video and podcasts', sr: 'Duži video i podkasti' },
    tagline: {
      en: 'Describe the YouTube video, podcast or interview you are planning. You get its structure with timings and the places for graphics.',
      sr: 'Opišite YouTube video, podkast ili intervju koji planirate. Dobijate strukturu sa trajanjem i mesta za grafiku.',
    },
    words: 'Describe an episode, get its structure Opišite epizodu, dobijte njenu strukturu',
    intro: {
      en: 'Describe the YouTube video, podcast or interview you are planning. The assistant drafts the structure with timings: intro, segments and where graphics go. A long-form editor then does the edit.',
      sr: 'Opišite YouTube video, podkast ili intervju koji planirate. Asistent predlaže strukturu sa trajanjem: uvod, segmente i gde ide grafika. Montažu zatim radi montažer za duže formate.',
    },
    ideas: [
      { en: 'A weekly 30-minute podcast with two hosts, filmed with two cameras.', sr: 'Nedeljni podkast od 30 minuta sa dva voditelja, sniman sa dve kamere.' },
      { en: 'A 12-minute YouTube review of the products we sell.', sr: 'YouTube recenzija proizvoda koje prodajemo, duga 12 minuta.' },
    ],
    demoNote:
      'This is LONG-FORM video (YouTube, podcast, interview, 5–60 minutes), not a reel. Treat each "shot" as a segment of the episode: start and end in seconds across the whole length, the visual as what is on screen (cameras, b-roll, graphics), on-screen text as lower thirds or chapter titles, audio as who speaks or music. Use 6–10 segments. Platform is where it is published; the hook is the first line that keeps people watching.',
  },
  {
    slug: 'ai-video',
    discipline: 'video',
    family: 'video-editing',
    service: 'ai-video',
    demo: 'short-form-video',
    title: { en: 'AI video generation', sr: 'AI generisanje videa' },
    tagline: {
      en: 'No footage? Describe the video. You get what each generated scene shows, the voice-over and the captions.',
      sr: 'Nemate snimljen materijal? Opišite video. Dobijate šta prikazuje svaka generisana scena, tekst naratora i titlove.',
    },
    words: 'Describe a video, see the AI storyboard Opišite video, vidite AI plan kadrova',
    intro: {
      en: 'No footage? Describe the video and the assistant drafts an AI storyboard: what each generated scene shows, the voice-over and captions. Our AI video creator then generates it and an editor finishes it.',
      sr: 'Nemate snimke? Opišite video, a asistent pravi AI plan kadrova: šta prikazuje svaka generisana scena, naracija i titlovi. Posle toga naš kreator AI videa generiše video, a montažer ga dovršava.',
    },
    ideas: [
      { en: 'A 30-second ad for our app, without filming anything.', sr: 'Reklama od 30 sekundi za našu aplikaciju, bez ikakvog snimanja.' },
      { en: 'Our existing product video, dubbed into English and German.', sr: 'Naš postojeći video o proizvodu, sinhronizovan na engleski i nemački.' },
    ],
    demoNote:
      'This video will be GENERATED WITH AI, not filmed. For each shot, the visual is a clear description of the scene to generate (subject, setting, camera movement, style); audio is the AI voice-over line or music. footageNeeded lists what the client should send instead of filming: logo, product photos, brand colours, reference videos. Never suggest generating a real, identifiable person without their written consent, and never imitate a specific film, brand or artist.',
  },
  {
    slug: 'product-photography',
    discipline: 'photo',
    family: 'photography',
    service: 'product',
    demo: 'photo-shoot',
    title: { en: 'Product photography', sr: 'Fotografija proizvoda' },
    tagline: {
      en: 'How many products, which shots and where the photos will be used. The shoot plan builds as you answer.',
      sr: 'Koliko proizvoda, kakvi kadrovi i gde će se fotografije koristiti. Plan snimanja nastaje dok odgovarate.',
    },
    words: 'Plan your shoot in a minute Isplanirajte snimanje za minut',
    intro: {
      en: 'Tell us how many products, which shots and where the photos will be used. You see the shoot plan as you answer, and the photographer reads it before your call.',
      sr: 'Recite nam koliko proizvoda, kakve kadrove i gde će se fotografije koristiti. Plan snimanja vidite dok odgovarate, a fotograf ga čita pre razgovora.',
    },
    ideas: [
      { en: '30 handmade candles for our online shop.', sr: '30 ručno rađenih sveća za našu onlajn prodavnicu.' },
      { en: 'A new cosmetics line, catalogue and a few styled shots.', sr: 'Nova linija kozmetike, katalog i nekoliko stilizovanih fotografija.' },
    ],
    gallery: photos({ en: 'Product photography', sr: 'Fotografija proizvoda' }),
  },
  {
    slug: 'brand-photography',
    discipline: 'photo',
    family: 'photography',
    service: 'brand-business',
    demo: 'photo-shoot',
    title: { en: 'Brand photography', sr: 'Brend fotografija' },
    tagline: {
      en: 'Tell us about your people, your space and the work itself. The shoot plan builds as you answer.',
      sr: 'Recite nam ko su ljudi, kakav je prostor i šta se u njemu radi. Plan snimanja nastaje dok odgovarate.',
    },
    words: 'Plan a shoot of your team and space Isplanirajte snimanje tima i prostora',
    intro: {
      en: 'Tell us about your team and space: the people, where you work and the work itself. You see the shoot plan as you answer, and the photographer reads it before your call.',
      sr: 'Recite nam nešto o timu i prostoru: ko radi kod vas, gde radite i šta radite. Plan snimanja vidite dok odgovarate, a fotograf ga čita pre razgovora.',
    },
    ideas: [
      { en: 'Team photos and office shots for our new website, 8 people.', sr: 'Fotografije tima i kancelarije za novi sajt, 8 osoba.' },
    ],
  },
  {
    slug: 'portrait-session',
    discipline: 'photo',
    family: 'photography',
    service: 'portraits',
    demo: 'photo-shoot',
    title: { en: 'Portrait session', sr: 'Portretno snimanje' },
    tagline: {
      en: 'Tell us what the portraits are for and where you would like them taken. The photographer goes through the plan with you on the call.',
      sr: 'Recite čemu portreti služe i gde biste voleli da se snime. Fotograf sa vama prolazi plan na razgovoru.',
    },
    words: 'Plan your portrait session Isplanirajte portretno snimanje',
    intro: {
      en: 'Tell us what the portraits are for and where you would like them taken. You see the plan as you answer, and the photographer refines it with you on the call.',
      sr: 'Recite nam za šta su vam portreti i gde biste želeli da se snima. Plan vidite dok odgovarate, a fotograf ga doteruje sa vama na razgovoru.',
    },
    ideas: [
      { en: 'New portraits for my LinkedIn and personal website.', sr: 'Novi portreti za LinkedIn i lični sajt.' },
    ],
  },
];

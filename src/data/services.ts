import type { Loc, LocList } from '../i18n';

/**
 * Structured service catalogue — the single source of truth for the website
 * and, later, for the AI assistant. Only services confirmed as deliverable at
 * launch are listed (confirmed by the founder on 19 Dec 2026).
 *
 * Prices are taken from the working rate card
 * (handoff/03_PRICING/studio_pricing_rate_card_and_market_benchmarks_updated.xlsx).
 * They are internal proposals: `approved` stays false until a founder signs off.
 */

export type PlateKind = 'tech' | 'ai' | 'design' | 'video' | 'photo';
/** Area illustrations: every discipline, plus the two engineering areas with their own picture. */
export type AreaPlate = PlateKind | 'infra' | 'crypto';
export type Audience = 'business' | 'individual';

export interface Price {
  /** Net amount in EUR. null = always quoted individually. */
  fromEur: number | null;
  unit?: Loc;
  /** What the "from" price assumes. */
  basis: Loc;
  /** Typical packages, cheapest first. `fromEur` above is the cheapest one. */
  tiers?: { name: Loc; includes: Loc; fromEur: number }[];
  approved: boolean;
}

export interface Service {
  slug: string;
  name: Loc;
  summary: Loc;
  forWho: LocList;
  deliverables: LocList;
  notIncluded: LocList;
  price: Price;
  audience: Audience[];
}

export interface Family {
  slug: string;
  plate: AreaPlate;
  name: Loc;
  short: Loc;
  intro: Loc;
  /** Who delivers it. Employment / collaboration status is NOT confirmed yet. */
  deliveredBy: Loc;
  /** Tabs on the area page: each a set of the area's services. */
  groups?: { id: string; name: Loc; short: Loc; services: string[] }[];
  services: Service[];
  faqs: { q: Loc; a: Loc }[];
}

export const families: Family[] = [
  {
    slug: 'software-engineering',
    plate: 'tech',
    name: { en: 'Software engineering', sr: 'Softversko inženjerstvo' },
    short: {
      en: 'Websites and apps, AI and automation, infrastructure and security. One engineering team, split by the systems you need.',
      sr: 'Sajtovi i aplikacije, AI i automatizacija, infrastruktura i bezbednost. Jedan inženjerski tim, podeljen po sistemima koji vam trebaju.',
    },
    intro: {
      en: 'We start with the problem: missed calls, orders on paper, hours of copying between systems, servers nobody watches. Then our engineers build the fix. That can be a website or app, an automation or AI assistant, or the infrastructure underneath. They stay with it after launch.',
      sr: 'Krećemo od problema: propušteni pozivi, porudžbine na papiru, sati prepisivanja iz jednog sistema u drugi, serveri koje niko ne prati. Onda naši inženjeri naprave ono što to rešava. To može biti sajt ili aplikacija, automatizacija ili AI asistent, ili infrastruktura ispod svega. Uz to ostaju i posle puštanja u rad.',
    },
    deliveredBy: { en: 'Software engineers', sr: 'Softverski inženjeri' },
    groups: [
      {
        id: 'web',
        name: { en: 'Software & web', sr: 'Softver i web' },
        short: {
          en: 'IT consulting, websites, business applications, and web and mobile apps. Online payments built in if you need them.',
          sr: 'IT konsalting, sajtovi, poslovne aplikacije, web i mobilne aplikacije. Ako vam treba, ugradimo i online naplatu.',
        },
        services: ['it-consulting', 'websites', 'business-applications', 'apps'],
      },
      {
        id: 'ai',
        name: { en: 'AI & automation', sr: 'AI i automatizacija' },
        short: {
          en: 'Automation, AI assistants for chat and phone, document processing, private AI and connecting your systems.',
          sr: 'Automatizacija, AI asistenti za čet i telefon, obrada dokumenata, privatni AI i povezivanje sistema.',
        },
        services: ['ai-automation', 'chatbots', 'document-ai', 'knowledge-assistant', 'personal-ai', 'ai-infrastructure'],
      },
      {
        id: 'infra',
        name: { en: 'Infrastructure & security', sr: 'Infrastruktura i bezbednost' },
        short: {
          en: 'DevOps and cloud, security reviews, privacy setup, home labs and digital safety.',
          sr: 'DevOps i cloud, bezbednosni pregledi, podešavanje privatnosti, kućni serveri i digitalna bezbednost.',
        },
        services: ['devops-cloud', 'security', 'privacy-homelab', 'digital-safety'],
      },
    ],
    services: [
      {
        slug: 'it-consulting',
        name: { en: 'IT consulting', sr: 'IT konsalting' },
        summary: {
          en: 'An engineer looks at how your business runs today: tools, data, costs and security. Then they tell you plainly what to keep, what to change and what it will take. We can do the work afterwards, or you can take the plan elsewhere.',
          sr: 'Inženjer pogleda kako vaš posao danas radi: alate, podatke, troškove i bezbednost. Onda vam jasno kaže šta da zadržite, šta da promenite i šta je za to potrebno. Posao posle možemo da uradimo mi, a plan možete da odnesete i nekom drugom.',
        },
        forWho: {
          en: [
            'Businesses that pay for many tools and are not sure which ones they need',
            'Teams planning new software, an ERP such as Odoo, or AI, who want a second opinion first',
            'Owners who want someone technical on their side when talking to other suppliers',
            'Individuals who need advice on a computer, a home server, privacy or crypto safety',
          ],
          sr: [
            'Firme koje plaćaju mnogo alata, a nisu sigurne koji im zaista trebaju',
            'Timovi koji planiraju novi softver, ERP poput Odoo-a ili AI, pa žele prvo drugo mišljenje',
            'Vlasnici kojima treba neko tehnički na njihovoj strani u razgovoru sa drugim dobavljačima',
            'Pojedinci kojima treba savet za računar, kućni server, privatnost ili bezbednost kripta',
          ],
        },
        deliverables: {
          en: [
            'A review of your current tools, data flows and costs',
            'A written recommendation: what to keep, replace, connect or automate, and in what order',
            'A rough budget and timeline for each step',
            'Security and backup check, with the most urgent fixes first',
          ],
          sr: [
            'Pregled postojećih alata, toka podataka i troškova',
            'Pisana preporuka: šta zadržati, zameniti, povezati ili automatizovati, i kojim redom',
            'Okviran budžet i rokovi za svaki korak',
            'Provera bezbednosti i rezervnih kopija, sa najhitnijim popravkama na vrhu',
          ],
        },
        notIncluded: {
          en: ['Building what the plan recommends (quoted separately)', 'Legal, tax or financial advice'],
          sr: ['Izrada onoga što plan preporučuje (posebna ponuda)', 'Pravni, poreski i finansijski saveti'],
        },
        price: {
          fromEur: null,
          basis: { en: 'By the hour, or a fixed price for a written review once we know the scope.', sr: 'Po satu, ili fiksna cena za pisani pregled kada znamo obim.' },
          approved: false,
        },
        audience: ['business', 'individual'],
      },
      {
        slug: 'websites',
        name: { en: 'Websites', sr: 'Veb-sajtovi' },
        summary: {
          en: 'Business websites, landing pages and booking sites. Coded from scratch, or built on WordPress, Webflow and other no-code platforms.',
          sr: 'Poslovni sajtovi, landing stranice i sajtovi za zakazivanje. Pišemo ih od nule ili pravimo na WordPress-u, Webflow-u i drugim no-code platformama.',
        },
        forWho: {
          en: [
            'Businesses that need a first website or a replacement for an outdated one',
            'Service providers who want visitors to book or enquire online',
            'Teams that want to edit their own content after launch',
          ],
          sr: [
            'Firme kojima treba prvi sajt ili zamena za zastareli',
            'Uslužne delatnosti koje žele da klijenti zakazuju ili šalju upite preko sajta',
            'Timovi koji žele sami da menjaju sadržaj posle objave',
          ],
        },
        deliverables: {
          en: [
            'Responsive build for phone, tablet and desktop',
            'Contact or enquiry form',
            'Basic search-engine setup and analytics',
            'Handover with a short guide to editing content',
            "Online payments if you need them: cards, Apple Pay / Google Pay, IPS QR in Serbia, PayPal or crypto. The money goes straight to your own account",
          ],
          sr: [
            'Responzivna izrada za telefon, tablet i računar',
            'Kontakt forma ili forma za upit',
            'Osnovno SEO podešavanje i analitika',
            'Primopredaja uz kratko uputstvo za izmenu sadržaja',
            "Online naplata ako vam treba: kartice, Apple Pay / Google Pay, IPS QR u Srbiji, PayPal ili kriptovalute. Novac ide direktno na vaš račun",
          ],
        },
        notIncluded: {
          en: ['Hosting, domain and paid plugins or platform plans', 'Copywriting and photography, unless agreed'],
          sr: ['Hosting, domen i plaćeni dodaci ili planovi platformi', 'Pisanje tekstova i fotografija, osim ako je dogovoreno'],
        },
        price: {
          fromEur: 80,
          basis: { en: "Depends on what you need. See the packages below. The final price is confirmed in writing after we see your requirements.", sr: "Zavisi od toga šta vam treba, pogledajte pakete. Konačna cena se potvrđuje pisano kada vidimo vaše zahteve." },
          tiers: [
            { name: { en: "One-page site", sr: "Sajt od jedne stranice" }, includes: { en: "From a template or no-code builder, with your texts and photos, contact links, works on phones", sr: "Šablon ili no-code alat, vaši tekstovi i fotografije, linkovi za kontakt, radi na telefonu" }, fromEur: 80 },
            { name: { en: "Small site", sr: "Mali sajt" }, includes: { en: "Up to 5 pages, contact form, basic search optimisation, your own domain connected", sr: "Do 5 stranica, kontakt forma, osnovna optimizacija za pretragu, povezan vaš domen" }, fromEur: 200 },
            { name: { en: "Business site", sr: "Poslovni sajt" }, includes: { en: "Up to 10 pages, design made for you, two languages, blog or booking", sr: "Do 10 stranica, dizajn rađen za vas, dva jezika, blog ili zakazivanje" }, fromEur: 450 },
            { name: { en: "Custom site or web shop", sr: "Sajt po meri ili prodavnica" }, includes: { en: "Custom code, or a shop with products, payments and delivery", sr: "Kod po meri ili prodavnica sa proizvodima, naplatom i dostavom" }, fromEur: 850 },
          ],
          approved: false,
        },
        audience: ['business', 'individual'],
      },
      {
        slug: 'business-applications',
        name: { en: 'Custom business applications', sr: 'Poslovne aplikacije po meri' },
        summary: {
          en: 'Internal tools, dashboards, client portals and first versions of digital products, built for one clearly defined workflow at a time.',
          sr: 'Interni alati, kontrolne table, klijentski portali i prve verzije digitalnih proizvoda, pravljeni za jedan jasno definisan proces.',
        },
        forWho: {
          en: [
            'Companies running a core process on spreadsheets and email',
            'Founders who need a working first version of a product',
            'Teams whose off-the-shelf software no longer fits',
          ],
          sr: [
            'Firme koje ključni proces vode kroz tabele i mejlove',
            'Osnivači kojima treba prva funkcionalna verzija proizvoda',
            'Timovi kojima gotov softver više ne odgovara',
          ],
        },
        deliverables: {
          en: [
            'Discovery session and written scope before any build',
            'User accounts, admin screens and data storage',
            'Basic reports for the agreed workflow',
            'Source code and documentation at handover',
          ],
          sr: [
            'Uvodna radionica i pisani obim posla pre izrade',
            'Korisnički nalozi, administracija i skladištenje podataka',
            'Osnovni izveštaji za dogovoreni proces',
            'Izvorni kod i dokumentacija pri primopredaji',
          ],
        },
        notIncluded: {
          en: ['Larger or regulated systems (scoped and quoted separately)', 'Hosting and third-party service fees'],
          sr: ['Veći ili regulisani sistemi (posebna procena)', 'Hosting i troškovi eksternih servisa'],
        },
        price: {
          fromEur: 150,
          basis: { en: "Depends on what you need. See the packages below. The final price is confirmed in writing after we see your requirements.", sr: "Zavisi od toga šta vam treba, pogledajte pakete. Konačna cena se potvrđuje pisano kada vidimo vaše zahteve." },
          tiers: [
            { name: { en: "Smart form or sheet", sr: "Pametna forma ili tabela" }, includes: { en: "One task automated, e.g. orders from a form into a shared sheet with notifications", sr: "Jedan posao automatizovan, npr. porudžbine iz forme u zajedničku tabelu sa obaveštenjima" }, fromEur: 150 },
            { name: { en: "Internal tool", sr: "Interni alat" }, includes: { en: "Sign-in, a database and 3–5 screens for one workflow", sr: "Prijava, baza podataka i 3–5 ekrana za jedan proces" }, fromEur: 500 },
            { name: { en: "Client portal", sr: "Portal za klijente" }, includes: { en: "Accounts for your customers, status tracking, files and messages", sr: "Nalozi za vaše klijente, praćenje statusa, fajlovi i poruke" }, fromEur: 1200 },
            { name: { en: "Larger system", sr: "Veći sistem" }, includes: { en: "Several user roles, connections to your existing systems, reports", sr: "Više vrsta korisnika, povezivanje sa postojećim sistemima, izveštaji" }, fromEur: 2200 },
          ],
          approved: false,
        },
        audience: ['business'],
      },
      {
        slug: "apps",
        name: { en: "Web and mobile apps", sr: "Web i mobilne aplikacije" },
        summary: { en: "Apps for people and businesses whose needs a mainstream app does not cover: web apps that install on the home screen like a real app (PWA), and native apps for iPhone and Android published on the App Store and Google Play. We add AI features where they help.", sr: "Aplikacije za ljude i firme kojima gotova aplikacija ne odgovara: web aplikacije koje se instaliraju na početni ekran kao prava aplikacija (PWA) i prave aplikacije za iPhone i Android, objavljene na App Store-u i Google Play-u. AI funkcije dodajemo tamo gde pomažu." },
        forWho: {
          en: [
            "Personal trainers, coaches and consultants who want their own app for clients, with plans, progress, bookings and payments in one place",
            "Individuals with an idea for an app, from a first version to the stores",
            "Businesses that need an app for customers or for their team in the field",
          ],
          sr: [
            "Lični treneri, koučevi i konsultanti koji žele svoju aplikaciju za klijente, sa planovima, napretkom, terminima i naplatom na jednom mestu",
            "Pojedinci sa idejom za aplikaciju, od prve verzije do prodavnica aplikacija",
            "Firme kojima treba aplikacija za kupce ili za tim na terenu",
          ],
        },
        deliverables: {
          en: [
            "A recommendation: web app (PWA) or native app. A PWA is faster and cheaper to launch. Native makes sense when you need the stores or deeper phone features",
            "Design of the main screens with our UI/UX designer, tested on real phones",
            "The first working version, with sign-in, the data it needs and an admin view",
            "AI features where useful: e.g. a training plan drafted from a client’s goals, or answers from your own content",
            "Publishing on the App Store and Google Play under your own developer account",
            "Booking, memberships, packages and payments inside the app, with the money going straight to your own account",
          ],
          sr: [
            "Preporuka: web aplikacija (PWA) ili prava aplikacija. PWA se brže i jeftinije pokreće. Prava aplikacija ima smisla kada vam trebaju prodavnice ili napredne funkcije telefona",
            "Dizajn glavnih ekrana sa našim UI/UX dizajnerom, proveren na pravim telefonima",
            "Prva radna verzija, sa prijavom, podacima koji su joj potrebni i pregledom za administratora",
            "AI funkcije gde imaju smisla: npr. plan treninga sastavljen prema ciljevima klijenta ili odgovori iz vašeg sadržaja",
            "Objavljivanje na App Store-u i Google Play-u pod vašim nalogom programera",
            "Zakazivanje, članarine, paketi i naplata u aplikaciji, sa novcem koji ide direktno na vaš račun",
          ],
        },
        notIncluded: {
          en: [
            "Apple and Google developer account fees, paid to them directly",
            "Content: texts, videos and plans are yours (we can help with video and photos separately)",
            "Ongoing maintenance unless agreed separately",
          ],
          sr: [
            "Naknade za Apple i Google naloge programera, plaćaju se direktno njima",
            "Sadržaj: tekstovi, video i planovi su vaši (video i fotografije možemo da uradimo posebno)",
            "Stalno održavanje, osim ako se posebno ne dogovori",
          ],
        },
        price: {
          fromEur: 150,
          basis: { en: "Depends on what you need. See the packages below. The final price is confirmed in writing after we see your requirements.", sr: "Zavisi od toga šta vam treba, pogledajte pakete. Konačna cena se potvrđuje pisano kada vidimo vaše zahteve." },
          tiers: [
            { name: { en: "Your site as an app (PWA)", sr: "Vaš sajt kao aplikacija (PWA)" }, includes: { en: "Installs on the home screen with your icon, from your existing site", sr: "Instalira se na početni ekran sa vašom ikonom, od postojećeg sajta" }, fromEur: 150 },
            { name: { en: "Simple web app", sr: "Jednostavna web aplikacija" }, includes: { en: "A few screens for your clients: plans, bookings or progress", sr: "Nekoliko ekrana za vaše klijente: planovi, termini ili napredak" }, fromEur: 400 },
            { name: { en: "App for iPhone and Android", sr: "Aplikacija za iPhone i Android" }, includes: { en: "A first version published on both stores", sr: "Prva verzija objavljena u obe prodavnice" }, fromEur: 1500 },
          ],
          approved: false,
        },
        audience: ['business',  'individual'],
      },
      {
        slug: 'ai-automation',
        name: { en: 'Automation with AI', sr: 'Automatizacija uz AI' },
        summary: {
          en: 'Repetitive work handed to software: connected apps, document and invoice processing, and AI steps where they actually help. A person still approves what matters.',
          sr: 'Ponavljajući poslovi prepušteni softveru: povezane aplikacije, obrada dokumenata i faktura, i AI koraci tamo gde zaista pomažu. Ono što je važno i dalje odobrava čovek.',
        },
        forWho: {
          en: [
            'Teams copying the same data between tools every day',
            'Finance and admin staff processing invoices or documents by hand',
            'Owners who want fewer manual steps without replacing their systems',
          ],
          sr: [
            'Timovi koji svakodnevno prepisuju iste podatke iz alata u alat',
            'Finansije i administracija koji ručno obrađuju fakture i dokumenta',
            'Vlasnici koji žele manje ručnog rada bez zamene postojećih sistema',
          ],
        },
        deliverables: {
          en: [
            'Map of the current process and the proposed automation',
            'Working automation with tests',
            'Error logging and alerts when something fails',
            'Documentation and handover',
          ],
          sr: [
            'Mapa postojećeg procesa i predložene automatizacije',
            'Funkcionalna automatizacija sa testovima',
            'Evidencija grešaka i obaveštenja kada nešto ne prođe',
            'Dokumentacija i primopredaja',
          ],
        },
        notIncluded: {
          en: ['AI model and API usage costs', 'Fully unattended financial decisions (a person always approves)'],
          sr: ['Troškovi korišćenja AI modela i API-ja', 'Potpuno samostalne finansijske odluke (čovek uvek odobrava)'],
        },
        price: {
          fromEur: 100,
          basis: { en: "Depends on what you need. See the packages below. The final price is confirmed in writing after we see your requirements.", sr: "Zavisi od toga šta vam treba, pogledajte pakete. Konačna cena se potvrđuje pisano kada vidimo vaše zahteve." },
          tiers: [
            { name: { en: "Simple automation", sr: "Jednostavna automatizacija" }, includes: { en: "Two tools connected, e.g. a form that fills a sheet and sends an email", sr: "Dva povezana alata, npr. forma koja upisuje u tabelu i šalje mejl" }, fromEur: 100 },
            { name: { en: "Workflow with an AI step", sr: "Proces sa AI korakom" }, includes: { en: "AI reads, sorts or drafts; a person approves", sr: "AI čita, razvrstava ili piše nacrt; osoba odobrava" }, fromEur: 350 },
            { name: { en: "Connected workflows", sr: "Povezani procesi" }, includes: { en: "A process across several systems, with monitoring", sr: "Proces kroz više sistema, sa praćenjem rada" }, fromEur: 900 },
          ],
          approved: false,
        },
        audience: ['business'],
      },
      {
        slug: 'chatbots',
        name: { en: 'AI assistants for chat and phone', sr: 'AI asistenti za čet i telefon' },
        summary: {
          en: 'Assistants that answer your customers on the website, in messaging apps or on the phone: they pick up calls, talk to callers, transcribe and summarise each conversation, and hand it to a person when needed.',
          sr: 'Asistenti koji odgovaraju vašim klijentima na sajtu, u aplikacijama za poruke ili na telefonu: javljaju se na pozive, razgovaraju sa pozivaocima, prave transkript i rezime svakog razgovora i prepuštaju ga čoveku kada je potrebno.',
        },
        forWho: {
          en: [
            'Businesses that miss calls or answer the same questions all day',
            'Clinics, salons, restaurants and services that take bookings by phone',
            'Teams that want every call written down and summarised automatically',
            'Websites that need to guide visitors to the right service',
          ],
          sr: [
            'Firme koje propuštaju pozive ili ceo dan odgovaraju na ista pitanja',
            'Ordinacije, saloni, restorani i usluge koje zakazuju telefonom',
            'Timovi koji žele da svaki poziv bude zapisan i sažet automatski',
            'Sajtovi koji treba da usmere posetioca na pravu uslugu',
          ],
        },
        deliverables: {
          en: [
            'A phone assistant that answers calls, in Serbian or English, from your approved information',
            'Transcripts and short summaries of every call, sent to email, CRM or a shared sheet',
            'Bookings, call-backs and messages taken during the conversation',
            'Chat assistant for your website or messaging apps, from the same knowledge',
            'Hand-over to a person, and a set of real questions it is tested on before launch',
          ],
          sr: [
            'Telefonski asistent koji se javlja na pozive, na srpskom ili engleskom, na osnovu vaših odobrenih informacija',
            'Transkript i kratak rezime svakog poziva, poslat na imejl, u CRM ili u zajedničku tabelu',
            'Zakazivanje, zahtevi za povratni poziv i poruke uzeti tokom razgovora',
            'Čet asistent za sajt ili aplikacije za poruke, iz istog znanja',
            'Prebacivanje na čoveka i provera na skupu stvarnih pitanja pre puštanja u rad',
          ],
        },
        notIncluded: {
          en: [
            'Phone line, call minutes and AI model usage, billed by the providers at cost',
            'Ongoing content updates, unless a support plan is agreed',
          ],
          sr: [
            'Telefonska linija, minuti razgovora i korišćenje AI modela, naplaćuju ih provajderi po stvarnom trošku',
            'Redovno ažuriranje sadržaja, osim uz dogovoreno održavanje',
          ],
        },
        price: {
          fromEur: 200,
          basis: { en: "Depends on what you need. See the packages below. The final price is confirmed in writing after we see your requirements.", sr: "Zavisi od toga šta vam treba, pogledajte pakete. Konačna cena se potvrđuje pisano kada vidimo vaše zahteve." },
          tiers: [
            { name: { en: "Website chat assistant", sr: "Čet asistent na sajtu" }, includes: { en: "Answers from your FAQ and price list, hands over to a person", sr: "Odgovara iz vaših čestih pitanja i cenovnika, prebacuje na osobu" }, fromEur: 200 },
            { name: { en: "Assistant connected to your systems", sr: "Asistent povezan sa vašim sistemima" }, includes: { en: "Books, checks orders or writes to your CRM; messaging apps too", sr: "Zakazuje, proverava porudžbine ili upisuje u CRM; i u aplikacijama za poruke" }, fromEur: 600 },
            { name: { en: "Phone assistant", sr: "Telefonski asistent" }, includes: { en: "Answers calls, transcribes and summarises; phone line and AI usage billed at cost", sr: "Javlja se na pozive, pravi transkript i rezime; linija i korišćenje AI-ja po stvarnom trošku" }, fromEur: 900 },
          ],
          approved: false,
        },
        audience: ['business'],
      },
      {
        slug: 'document-ai',
        name: { en: 'Document processing with AI', sr: 'Obrada dokumenata uz AI' },
        summary: {
          en: 'Invoices, orders, contracts, forms and CVs read by AI: the important data is pulled out, checked and sent where it belongs, with a person confirming anything uncertain.',
          sr: 'Fakture, porudžbenice, ugovore, obrasce i CV-jeve čita AI: važni podaci se izvlače, proveravaju i šalju gde treba, a čovek potvrđuje sve što je nesigurno.',
        },
        forWho: {
          en: ['Accounting and admin teams typing data from PDFs and scans', 'Businesses receiving orders or forms by email', 'HR teams sorting applications'],
          sr: ['Knjigovodstveni i administrativni timovi koji kucaju podatke iz PDF-ova i skenova', 'Firme koje porudžbine ili obrasce primaju mejlom', 'HR timovi koji sortiraju prijave'],
        },
        deliverables: {
          en: ['Extraction of the fields you need from each document type', 'Checks against your existing data, with uncertain items sent to a person', 'Results written into your accounting, ERP, CRM or a spreadsheet', 'A log of every processed document'],
          sr: ['Izvlačenje polja koja vam trebaju iz svake vrste dokumenta', 'Provera u odnosu na postojeće podatke, uz slanje nesigurnih stavki čoveku', 'Upis rezultata u knjigovodstvo, ERP, CRM ili tabelu', 'Evidencija svakog obrađenog dokumenta'],
        },
        notIncluded: {
          en: ['AI model or hosting usage, billed at cost', 'Cleaning up historical archives, unless agreed'],
          sr: ['Korišćenje AI modela ili hostinga, po stvarnom trošku', 'Sređivanje starih arhiva, osim ako se dogovori'],
        },
        price: {
          fromEur: null,
          basis: { en: 'Quoted after a call, by document types and volume', sr: 'Cena po upitu, prema vrstama i broju dokumenata' },
          approved: false,
        },
        audience: ['business'],
      },
      {
        slug: 'knowledge-assistant',
        name: { en: 'Internal knowledge assistant', sr: 'Interni asistent za znanje firme' },
        summary: {
          en: 'An assistant your team asks instead of searching folders or asking a colleague: it answers from your own documents, procedures and price lists, and shows where each answer comes from.',
          sr: 'Asistent kog tim pita umesto da pretražuje foldere ili zove kolegu: odgovara iz vaših dokumenata, procedura i cenovnika i pokazuje odakle je svaki odgovor.',
        },
        forWho: {
          en: ['Teams where the same internal questions repeat', 'Companies onboarding new staff often', 'Businesses with knowledge spread across documents, email and chats'],
          sr: ['Timovi u kojima se ista interna pitanja ponavljaju', 'Firme koje često uvode nove ljude', 'Firme čije je znanje rasuto po dokumentima, mejlovima i porukama'],
        },
        deliverables: {
          en: ['A knowledge base built from the sources you approve', 'Answers with links to the source document', 'Access rules, so people only see what they are allowed to', 'Runs in the cloud or locally on your own server'],
          sr: ['Baza znanja iz izvora koje odobrite', 'Odgovori sa linkom ka izvornom dokumentu', 'Pravila pristupa, da svako vidi samo ono što sme', 'Radi u cloudu ili lokalno na vašem serveru'],
        },
        notIncluded: {
          en: ['AI model or hosting usage, billed at cost', 'Writing missing documentation'],
          sr: ['Korišćenje AI modela ili hostinga, po stvarnom trošku', 'Pisanje dokumentacije koja ne postoji'],
        },
        price: {
          fromEur: null,
          basis: { en: 'Quoted after a call, by sources, users and where it runs', sr: 'Cena po upitu, prema izvorima, broju korisnika i mestu gde radi' },
          approved: false,
        },
        audience: ['business'],
      },
      {
        slug: "personal-ai",
        name: { en: "Personal AI: on your computer, and 1:1 training", sr: "Lični AI: na vašem računaru i obuka 1 na 1" },
        summary: { en: "AI that works for you personally: an assistant that runs on your own computer and reads your documents without sending them anywhere, small automations for mail, bills and reminders, and one-to-one sessions where we show you how to use AI tools on your real work.", sr: "AI koji radi za vas lično: asistent koji radi na vašem računaru i čita vaša dokumenta bez slanja bilo gde, male automatizacije za mejl, račune i podsetnike, i rad jedan na jedan gde vam pokazujemo kako da AI alate koristite na svom stvarnom poslu." },
        forWho: {
          en: [
            "Professionals who want AI help without uploading private documents",
            "Anyone who wants to learn AI tools quickly, on their own tasks",
            "People drowning in email, bills and reminders",
          ],
          sr: [
            "Profesionalci koji žele pomoć AI-ja bez slanja privatnih dokumenata",
            "Svi koji žele brzo da nauče AI alate, na sopstvenim zadacima",
            "Oni koje guše mejlovi, računi i podsetnici",
          ],
        },
        deliverables: {
          en: [
            "A local AI assistant installed on your computer, set up to search and summarise your documents",
            "Advice on the computer or graphics card you need, if yours is not enough, or access to GPUs we rent",
            "Personal automations: e.g. bills from email into a spreadsheet, reminders, calendar sync",
            "1:1 sessions (online or in person) on writing, research, translation and spreadsheets with AI",
          ],
          sr: [
            "Lokalni AI asistent instaliran na vašem računaru, podešen da pretražuje i sažima vaša dokumenta",
            "Savet koji računar ili grafička kartica vam treba, ako vaš nije dovoljan, ili pristup GPU-ovima koje iznajmljujemo",
            "Lične automatizacije: npr. računi iz mejla u tabelu, podsetnici, usklađivanje kalendara",
            "Rad 1 na 1 (onlajn ili uživo): pisanje, istraživanje, prevod i tabele uz AI",
          ],
        },
        notIncluded: {
          en: [
            "Hardware and paid AI subscriptions, if you choose them",
            "Work on systems you are not allowed to change (e.g. an employer’s computer)",
          ],
          sr: [
            "Oprema i plaćene AI pretplate, ako ih izaberete",
            "Rad na sistemima koje ne smete da menjate (npr. službeni računar poslodavca)",
          ],
        },
        price: {
          fromEur: null,
          basis: { en: "Billed per hour or per project, agreed in writing before work starts", sr: "Naplata po satu ili po projektu, dogovara se pisano pre početka rada" },
          approved: false,
        },
        audience: ['individual'],
      },
      {
        slug: 'ai-infrastructure',
        name: { en: 'Private AI and system integration', sr: 'Privatni AI i povezivanje sistema' },
        summary: {
          en: 'We connect the systems your business already uses and decide where its AI runs: through a cloud API, on your own server so data stays in-house, or on GPU capacity we rent and manage for you.',
          sr: 'Povezujemo sisteme koje vaša firma već koristi i biramo gde radi njen AI: preko cloud API-ja, na vašem serveru da podaci ostanu kod vas, ili na GPU kapacitetima koje mi iznajmljujemo i održavamo za vas.',
        },
        forWho: {
          en: [
            'Businesses whose tools do not talk to each other: CRM, accounting, web shop, calendar, email, phone',
            'Companies that cannot send customer data to outside AI services',
            'Teams that want AI inside their own system instead of yet another app',
          ],
          sr: [
            'Firme čiji alati ne komuniciraju međusobno: CRM, knjigovodstvo, onlajn prodavnica, kalendar, imejl, telefon',
            'Kompanije koje ne smeju da šalju podatke klijenata spoljnim AI servisima',
            'Timovi koji žele AI unutar svog sistema, a ne još jednu aplikaciju',
          ],
        },
        deliverables: {
          en: [
            'A map of your systems and how data should move between them',
            'Integrations through the APIs your tools already offer',
            'A recommendation on where AI should run (cloud API, your own hardware or rented GPUs), with the cost and privacy trade-offs explained',
            'Setup of an open AI model on your server or on rented GPUs, if you choose that',
            'Rented GPUs on a pay-per-use basis, with a monthly spending limit you set. Details on the call',
            'Documentation and hand-over to your team',
          ],
          sr: [
            'Mapa vaših sistema i kako podaci treba da teku između njih',
            'Povezivanje preko API-ja koje vaši alati već nude',
            'Preporuka gde AI treba da radi (cloud API, vaš hardver ili iznajmljeni GPU), uz objašnjenje razlike u ceni i privatnosti',
            'Postavljanje otvorenog AI modela na vašem serveru ili na iznajmljenim GPU-ovima, ako se za to odlučite',
            'Iznajmljeni GPU-ovi: plaćate koliko koristite, uz mesečni limit potrošnje koji vi postavite. Detalje dogovaramo na razgovoru',
            'Dokumentacija i predaja vašem timu',
          ],
        },
        notIncluded: {
          en: ['Hardware purchase, and GPU or cloud usage, billed at cost', 'Licences for third-party software'],
          sr: ['Kupovina hardvera i korišćenje GPU-a ili clouda, naplaćuje se po stvarnom trošku', 'Licence za softver trećih strana'],
        },
        price: {
          fromEur: null,
          basis: {
            en: 'Quoted after a call and a short look at your current systems',
            sr: 'Cena po upitu, posle razgovora i kratkog pregleda vaših postojećih sistema',
          },
          approved: false,
        },
        audience: ['business'],
      },
      {
        slug: 'devops-cloud',
        name: { en: 'DevOps, cloud and monitoring', sr: 'DevOps, cloud i monitoring' },
        summary: {
          en: 'Getting software to production and keeping it there: servers or cloud, containers, automatic deploys, backups, and dashboards and alerts that tell you something is wrong before your customers do.',
          sr: 'Da softver stigne do produkcije i tamo ostane: serveri ili cloud, kontejneri, automatsko puštanje novih verzija, rezervne kopije, i paneli i upozorenja koji vam jave da nešto ne radi pre nego što to primete klijenti.',
        },
        forWho: {
          en: [
            'Teams whose releases are manual, slow or scary',
            'Businesses running on one server nobody fully understands',
            'Projects moving to the cloud, or back from it to cut costs',
          ],
          sr: [
            'Timovi kojima je puštanje nove verzije ručno, sporo ili rizično',
            'Firme koje rade na jednom serveru koji niko do kraja ne razume',
            'Projekti koji prelaze u cloud, ili iz njega nazad da bi smanjili troškove',
          ],
        },
        deliverables: {
          en: [
            'Infrastructure as code (Terraform, Ansible), so servers can be rebuilt',
            'Docker or Kubernetes setup and CI/CD pipelines',
            'Monitoring and alerts with Grafana and Prometheus, error tracking',
            'Backups with a tested restore, and written runbooks',
          ],
          sr: [
            'Infrastruktura kao kod (Terraform, Ansible), da se serveri mogu ponovo podići',
            'Docker ili Kubernetes i CI/CD procesi',
            'Monitoring i upozorenja uz Grafana i Prometheus, praćenje grešaka',
            'Rezervne kopije sa proverenim vraćanjem i pisana uputstva',
          ],
        },
        notIncluded: {
          en: ['Hosting and cloud bills, paid directly to the provider', '24/7 on-call, unless agreed separately'],
          sr: ['Računi za hosting i cloud, plaćaju se direktno provajderu', 'Dežurstvo 24/7, osim ako se posebno dogovori'],
        },
        price: {
          fromEur: null,
          basis: { en: 'By the hour, per project, or a monthly fee for ongoing care.', sr: 'Po satu, po projektu ili mesečno za stalno održavanje.' },
          approved: false,
        },
        audience: ['business'],
      },
      {
        slug: 'security',
        name: { en: 'Security review and hardening', sr: 'Bezbednosni pregled i zaštita' },
        summary: {
          en: 'We check your apps, servers and accounts the way an attacker would, fix what matters first, and set up sign-in, secrets and network access properly.',
          sr: 'Proverimo vaše aplikacije, servere i naloge onako kako bi to uradio napadač, prvo popravimo ono što je najvažnije, i pravilno podesimo prijavu, tajne ključeve i pristup mreži.',
        },
        forWho: {
          en: [
            'Businesses that handle customer data or payments',
            'Teams before a launch, an audit or a large client',
            'Anyone who has had a breach or a scare and wants it not to happen again',
          ],
          sr: [
            'Firme koje rade sa podacima kupaca ili plaćanjima',
            'Timovi pred objavu, reviziju ili velikog klijenta',
            'Svi koji su imali upad ili strah od njega i žele da se ne ponovi',
          ],
        },
        deliverables: {
          en: [
            'Review against OWASP for web apps, plus server and account checks',
            'A written report ranked by risk, with fixes',
            'Single sign-on, two-factor and secrets management (Keycloak, Vault)',
            'VPN and firewall setup (WireGuard, OPNsense) where needed',
          ],
          sr: [
            'Pregled web aplikacija prema OWASP-u, uz proveru servera i naloga',
            'Pisani izveštaj poređan po riziku, sa popravkama',
            'Jedinstvena prijava, dvofaktorska zaštita i čuvanje tajnih ključeva (Keycloak, Vault)',
            'VPN i firewall (WireGuard, OPNsense) gde je potrebno',
          ],
        },
        notIncluded: {
          en: ['Testing systems you do not own or have no written permission to test', 'Legal compliance sign-off'],
          sr: ['Testiranje sistema koji nisu vaši ili za koje nemate pisanu dozvolu', 'Pravna potvrda usklađenosti'],
        },
        price: {
          fromEur: null,
          basis: { en: 'Fixed price per review once we know the scope, or by the hour.', sr: 'Fiksna cena po pregledu kada znamo obim, ili po satu.' },
          approved: false,
        },
        audience: ['business', 'individual'],
      },
      {
        slug: 'privacy-homelab',
        name: { en: 'Privacy setup and home lab', sr: 'Privatnost i kućni server (home lab)' },
        summary: {
          en: 'For people who want their phone, messages and media under their own control: a privacy-focused phone, encrypted messaging, Tor and VPN, and a home server that replaces paid subscriptions for storage, photos and your own media library.',
          sr: 'Za one koji žele da telefon, poruke i sadržaj budu pod njihovom kontrolom: telefon usmeren na privatnost, šifrovane poruke, Tor i VPN, i kućni server koji zamenjuje plaćene pretplate za skladište, fotografije i vašu medijsku biblioteku.',
        },
        forWho: {
          en: [
            'People who want to know which phone and apps actually protect their privacy',
            'Anyone tired of paying several subscriptions for storage, photos and streaming their own files',
            'Crypto holders who want their own node instead of trusting someone else’s',
          ],
          sr: [
            'Oni koji žele da znaju koji telefon i aplikacije zaista čuvaju privatnost',
            'Svi kojima je dosta plaćanja više pretplata za skladište, fotografije i puštanje sopstvenih fajlova',
            'Vlasnici kriptovaluta koji žele svoj čvor umesto da veruju tuđem',
          ],
        },
        deliverables: {
          en: [
            'A privacy review and a plan in plain words: what to change, in what order',
            'Help choosing and setting up a privacy-focused phone (for example GrapheneOS)',
            'Encrypted, anonymous messaging set up for you and your contacts (SimpleX, XMPP, Signal), Proton Mail and Proton VPN, plus Tor',
            'A home lab: Proxmox or TrueNAS with Nextcloud, Immich for photos, Jellyfin for your own media, Pi-hole and Home Assistant',
            'Optional: your own Bitcoin or Monero node, reachable over Tor. We run ours the same way',
          ],
          sr: [
            'Pregled privatnosti i plan jednostavnim rečima: šta da promenite i kojim redom',
            'Pomoć u izboru i podešavanju telefona usmerenog na privatnost (na primer GrapheneOS)',
            'Šifrovane, anonimne poruke za vas i vaše kontakte (SimpleX, XMPP, Signal), Proton Mail i Proton VPN, uz Tor',
            'Kućni server: Proxmox ili TrueNAS sa Nextcloud-om, Immich za fotografije, Jellyfin za vaše medije, Pi-hole i Home Assistant',
            'Po želji: sopstveni Bitcoin ili Monero čvor, dostupan preko Tor-a. Mi svoj vodimo isto tako',
          ],
        },
        notIncluded: {
          en: ['Hardware (we tell you what to buy)', 'Content you do not have the rights to'],
          sr: ['Oprema (kažemo vam šta da kupite)', 'Sadržaj na koji nemate prava'],
        },
        price: {
          fromEur: null,
          basis: { en: 'By the hour, or a fixed price once we know what you want set up.', sr: 'Po satu, ili fiksna cena kada znamo šta želite da podesimo.' },
          approved: false,
        },
        audience: ['individual', 'business'],
      },
      {
        slug: "digital-safety",
        name: { en: "Digital safety and private cloud", sr: "Digitalna bezbednost i privatni oblak" },
        summary: { en: "We set up your devices and accounts so they are hard to break into and easy to recover: password manager, two-step sign-in, backups and a private cloud at home for your photos and files.", sr: "Podešavamo vaše uređaje i naloge tako da ih je teško provaliti, a lako vratiti: menadžer lozinki, dvostepena prijava, rezervne kopije i privatni oblak kod kuće za fotografije i fajlove." },
        forWho: {
          en: [
            "Individuals and families who want their accounts and photos safe",
            "People who want to stop paying for cloud storage and keep their files at home",
            "Travellers and anyone who wants a separate number for work or online accounts",
          ],
          sr: [
            "Pojedinci i porodice koji žele da su im nalozi i fotografije bezbedni",
            "Oni koji ne žele više da plaćaju oblak i žele fajlove kod kuće",
            "Oni koji putuju ili žele poseban broj za posao i naloge na internetu",
          ],
        },
        deliverables: {
          en: [
            "A check of your main accounts: which are exposed in known leaks and which lack two-step sign-in",
            "Proton set up together with you: Proton Pass for passwords, Proton Mail, Proton VPN and Proton Drive, plus two-step sign-in. You type your passwords. We never see them",
            "VPN: Proton VPN or Mullvad VPN",
            "eSIM and second-number packages. Details on the call",
            "Automatic backups of phone and computer",
            "Optional: a private cloud at home for photos and files, reachable from your phone",
            "A one-page written guide to what was set up and what to do if a device is lost",
          ],
          sr: [
            "Provera glavnih naloga: koji su izloženi u poznatim curenjima podataka i kojima nedostaje dvostepena prijava",
            "Proton podešen zajedno sa vama: Proton Pass za lozinke, Proton Mail, Proton VPN i Proton Drive, uz prijavu u dva koraka. Lozinke kucate vi. Mi ih nikad ne vidimo",
            "VPN: Proton VPN ili Mullvad VPN",
            "Paketi za eSIM i drugi broj. Detalje dogovaramo na razgovoru",
            "Automatske rezervne kopije telefona i računara",
            "Po želji: privatni oblak kod kuće za fotografije i fajlove, dostupan sa telefona",
            "Uputstvo na jednoj strani: šta je podešeno i šta da radite ako izgubite uređaj",
          ],
        },
        notIncluded: {
          en: [
            "Hardware (home server, disks). We tell you what to buy",
            "We never keep your passwords",
            "VPN subscriptions and SIM cards. You buy them in your own name"
          ],
          sr: [
            "Oprema (kućni server, diskovi). Kažemo vam šta da kupite",
            "Nikada ne čuvamo vaše lozinke",
            "Pretplate za VPN i SIM kartice. Kupujete ih vi, na svoje ime"
          ],
        },
        price: {
          fromEur: null,
          basis: { en: "Billed per hour or per project, agreed in writing before work starts", sr: "Naplata po satu ili po projektu, dogovara se pisano pre početka rada" },
          approved: false,
        },
        audience: ['individual'],
      },
    ],
    faqs: [
      {
        q: { en: 'Custom code or a platform like WordPress or Webflow?', sr: 'Kod po meri ili platforma poput WordPress-a ili Webflow-a?' },
        a: {
          en: 'It depends on what the site has to do and who will maintain it. We recommend one on the first call and explain the trade-off in cost, flexibility and upkeep.',
          sr: 'Zavisi od toga šta sajt treba da radi i ko će ga održavati. Na prvom razgovoru predlažemo rešenje i objašnjavamo razliku u ceni, fleksibilnosti i održavanju.',
        },
      },
      {
        q: { en: 'Do I own the code?', sr: 'Da li sam vlasnik koda?' },
        a: {
          en: 'Ownership and licences are written into every agreement before work starts, including any third-party components.',
          sr: 'Vlasništvo i licence upisuju se u svaki ugovor pre početka rada, uključujući komponente trećih strana.',
        },
      },
      {
        q: { en: 'Is the first call free?', sr: 'Da li je prvi razgovor besplatan?' },
        a: {
          en: 'Yes. It is a 20–30 minute conversation to see whether we are a fit. A detailed technical specification is a separate, paid discovery step.',
          sr: 'Da. To je razgovor od 20–30 minuta da vidimo da li smo pravi izbor. Detaljna tehnička specifikacija je poseban, plaćen korak.',
        },
      },
      {
        q: { en: 'Does AI replace our staff?', sr: 'Da li AI zamenjuje naše zaposlene?' },
        a: {
          en: 'It takes over the repetitive parts: answering the same questions, copying data, first drafts. Decisions, exceptions and anything sensitive stay with your people, and every system we build has a clear hand-over to a person.',
          sr: 'Preuzima ono što se ponavlja: ista pitanja, prepisivanje podataka, prve nacrte. Odluke, izuzeci i sve osetljivo ostaju vašim ljudima, a svaki sistem koji pravimo ima jasno prebacivanje na čoveka.',
        },
      },
      {
        q: { en: 'Can our data stay inside the company?', sr: 'Mogu li naši podaci da ostanu u firmi?' },
        a: {
          en: 'Yes. We can run open AI models on your own server, or on dedicated GPUs we rent for you, so documents and conversations never go to a public AI service.',
          sr: 'Mogu. Otvorene AI modele možemo da pokrenemo na vašem serveru ili na posebnim GPU-ovima koje iznajmimo za vas, pa dokumenta i razgovori nikad ne idu javnom AI servisu.',
        },
      },
      {
        q: { en: 'How do you keep AI running costs predictable?', sr: 'Kako držite troškove rada AI-ja predvidivim?' },
        a: {
          en: 'We pick where it runs to fit your volume: a cloud API for a light start, an open model on your own server, or GPU servers we rent and manage for you, so you are not paying per message as you grow. You see the estimate for your volume before you decide.',
          sr: 'Mesto gde AI radi biramo prema vašem obimu: cloud API za lagan početak, otvoreni model na vašem serveru ili GPU serveri koje iznajmljujemo i održavamo za vas, pa ne plaćate po poruci kako rastete. Procenu za vaš obim vidite pre odluke.',
        },
      },
      {
        q: { en: 'Do you test systems without permission?', sr: 'Da li testirate sisteme bez dozvole?' },
        a: {
          en: 'Never. Security testing happens only on systems you own or have written permission to test, within a scope agreed in writing.',
          sr: 'Nikada. Bezbednosno testiranje radimo samo na sistemima koje posedujete ili za koje imate pisanu dozvolu, u obimu dogovorenom pisano.',
        },
      },
      {
        q: { en: 'Can you look after our servers after setup?', sr: 'Možete li da održavate servere i posle podešavanja?' },
        a: {
          en: 'Yes, if we agree on it: updates, monitoring and backups. We write down what is covered before we start.',
          sr: 'Da, po dogovoru: ažuriranja, praćenje i rezervne kopije. Pre početka napišemo šta je obuhvaćeno.',
        },
      },
    ],
  },
  {
    slug: 'crypto',
    plate: 'crypto',
    name: { en: 'Crypto', sr: 'Kripto' },
    short: {
      en: 'Wallets you control, your own node, accepting crypto payments, records for your accountant and one-to-one lessons.',
      sr: 'Novčanici koje kontrolišete vi, sopstveni čvor, prijem kripto plaćanja, evidencija za knjigovođu i obuka 1 na 1.',
    },
    intro: {
      en: 'Practical help with Bitcoin, Monero and other crypto, from engineers who run their own node over Tor. We set things up on your devices and show you how they work. You always hold the keys and the money. We do not buy, sell or exchange crypto for anyone.',
      sr: 'Praktična pomoć sa Bitcoin-om, Monero-om i drugim kriptovalutama, od inženjera koji vode sopstveni čvor preko Tor-a. Podešavamo stvari na vašim uređajima i pokazujemo kako rade. Ključeve i novac uvek držite vi. Ne kupujemo, ne prodajemo i ne menjamo kriptovalute ni za koga.',
    },
    deliveredBy: { en: 'Software engineers', sr: 'Softverski inženjeri' },
    services: [
      {
        slug: 'crypto-wallets',
        name: { en: 'Crypto wallet setup', sr: 'Podešavanje kripto novčanika' },
        summary: {
          en: 'A wallet only you control, on your phone (for example Cake Wallet for Monero and Bitcoin) or on a hardware wallet. We set it up with you and show you how to back up the recovery phrase safely. Only you keep it. You leave knowing how to receive, send and recover funds.',
          sr: 'Novčanik koji kontrolišete samo vi, na telefonu (na primer Cake Wallet za Monero i Bitcoin) ili hardverski. Podešavamo ga zajedno sa vama i pokažemo vam kako da bezbedno sačuvate frazu za oporavak. Čuvate je samo vi. Na kraju znate kako da primite, pošaljete i vratite sredstva.',
        },
        forWho: {
          en: [
            'People getting their first crypto who do not know where to start',
            'Holders who keep everything on an exchange and want their own wallet',
            'Families planning how crypto can be recovered if something happens',
          ],
          sr: [
            'Oni koji kreću sa kriptom i ne znaju odakle da počnu',
            'Vlasnici koji sve drže na menjačnici i žele sopstveni novčanik',
            'Porodice koje planiraju kako se kripto vraća ako se nešto desi',
          ],
        },
        deliverables: {
          en: [
            'The right wallet for what you hold: phone, desktop or hardware',
            'Set up together with you, step by step, on your own device',
            'A safe backup of the recovery phrase on paper or metal. Never in a photo or the cloud',
            'A test: receive a small amount, then recover the wallet from the backup',
            'Optional: a multisig wallet or an inheritance plan, so someone you trust can recover it',
          ],
          sr: [
            'Pravi novčanik za ono što imate: telefon, računar ili hardverski',
            'Podešen zajedno sa vama, korak po korak, na vašem uređaju',
            'Bezbedna kopija fraze za oporavak na papiru ili metalu. Nikad na fotografiji ili u oblaku',
            'Proba: primite mali iznos, pa vratite novčanik iz rezervne kopije',
            'Po želji: multisig novčanik ili plan nasleđivanja, da osoba od poverenja može da ga vrati',
          ],
        },
        notIncluded: {
          en: [
            'Buying, selling or exchanging crypto. You buy from a licensed provider of your choice',
            'We never see your recovery phrase or hold your crypto',
            'Investment advice',
          ],
          sr: [
            'Kupovina, prodaja ili zamena kriptovaluta. Kupujete kod licenciranog pružaoca koga sami izaberete',
            'Nikada ne vidimo vašu frazu za oporavak niti držimo vaše kriptovalute',
            'Saveti o ulaganju',
          ],
        },
        price: {
          fromEur: null,
          basis: { en: 'By the hour, agreed before we start.', sr: 'Po satu, dogovara se pre početka.' },
          approved: false,
        },
        audience: ['individual', 'business'],
      },
      {
        slug: 'crypto-node',
        name: { en: 'Your own Bitcoin or Monero node', sr: 'Sopstveni Bitcoin ili Monero čvor' },
        summary: {
          en: 'A node on your own computer or small server, reachable over Tor, so your wallet checks the network itself instead of trusting someone else’s server. We run ours the same way.',
          sr: 'Čvor na vašem računaru ili malom serveru, dostupan preko Tor-a, tako da vaš novčanik sam proverava mrežu umesto da veruje tuđem serveru. Mi svoj vodimo isto tako.',
        },
        forWho: {
          en: [
            'Holders who care about privacy',
            'Businesses accepting crypto who want to verify payments themselves',
            'Anyone who wants to learn how the network works, hands on',
          ],
          sr: [
            'Vlasnici kojima je važna privatnost',
            'Firme koje primaju kripto i žele same da proveravaju uplate',
            'Svi koji žele da nauče kako mreža radi, u praksi',
          ],
        },
        deliverables: {
          en: [
            'Hardware advice: a small PC or mini server and the disk it needs',
            'Bitcoin Core and/or a Monero node installed and synced',
            'Reachable over Tor and connected to your wallet',
            'Updates and monitoring set up, with a short written guide',
          ],
          sr: [
            'Savet za opremu: mali računar ili mini server i disk koji mu treba',
            'Bitcoin Core i/ili Monero čvor instaliran i sinhronizovan',
            'Dostupan preko Tor-a i povezan sa vašim novčanikom',
            'Podešena ažuriranja i praćenje rada, uz kratko pisano uputstvo',
          ],
        },
        notIncluded: {
          en: ['Hardware (we tell you what to buy)', 'Mining', 'Buying or exchanging crypto'],
          sr: ['Oprema (kažemo vam šta da kupite)', 'Rudarenje', 'Kupovina ili zamena kriptovaluta'],
        },
        price: {
          fromEur: null,
          basis: { en: 'A fixed price once we know your hardware, or by the hour.', sr: 'Fiksna cena kada znamo opremu, ili po satu.' },
          approved: false,
        },
        audience: ['individual', 'business'],
      },
      {
        slug: 'crypto-payments',
        name: { en: 'Accept crypto payments', sr: 'Prijem kripto plaćanja' },
        summary: {
          en: 'Let customers pay in Bitcoin, Lightning, Monero or stablecoins on your site, in your shop or by invoice. Payments go through your own payment server (BTCPay Server) or a payment processor. The money lands in a wallet you control, or gets converted to your currency.',
          sr: 'Kupci mogu da plaćaju Bitcoin-om, preko Lightning-a, Monero-om ili stablecoinima, na sajtu, u radnji ili po fakturi. Naplata ide preko vašeg servera za naplatu (BTCPay Server) ili preko procesora plaćanja. Novac stiže u novčanik koji vi kontrolišete ili se konvertuje u vašu valutu.',
        },
        forWho: {
          en: [
            'Web shops and service businesses whose customers ask to pay in crypto',
            'Freelancers and creators paid from abroad',
            'Businesses that already take cards and want another option',
          ],
          sr: [
            'Onlajn prodavnice i uslužne delatnosti čiji kupci traže da plate kriptom',
            'Frilenseri i kreatori koji primaju uplate iz inostranstva',
            'Firme koje već primaju kartice i žele još jednu opciju',
          ],
        },
        deliverables: {
          en: [
            'Your own payment server or a processor. We explain the choice, with fees and conversion',
            'BTCPay Server or a processor set up and connected to your site or shop (WooCommerce, Shopify and others)',
            'Payments into a wallet you control, or converted to your currency through a licensed processor',
            'Invoices, refunds and records your accountant can use',
            'Tested with small payments before going live',
          ],
          sr: [
            'Sopstveni server za naplatu ili procesor. Objasnimo razliku, sa provizijama i konverzijom',
            'BTCPay Server ili procesor podešen i povezan sa sajtom ili prodavnicom (WooCommerce, Shopify i drugi)',
            'Uplate u novčanik koji vi kontrolišete, ili konverzija u vašu valutu preko licenciranog procesora',
            'Računi, povraćaji i evidencija koje vaš knjigovođa može da koristi',
            'Provereno malim uplatama pre puštanja u rad',
          ],
        },
        notIncluded: {
          en: [
            'Provider fees, paid to them directly',
            'We never hold your money or your keys',
            'Legal and tax advice. Check with your accountant what applies to you',
          ],
          sr: [
            'Provizije provajdera, plaćaju se direktno njima',
            'Nikada ne držimo vaš novac ni vaše ključeve',
            'Pravni i poreski savet. Sa knjigovođom proverite šta važi za vas',
          ],
        },
        price: {
          fromEur: null,
          basis: { en: 'A fixed price once we know your site and setup.', sr: 'Fiksna cena kada znamo vaš sajt i postavku.' },
          approved: false,
        },
        audience: ['business', 'individual'],
      },
      {
        slug: 'crypto-records',
        name: { en: 'Crypto records for your accountant', sr: 'Evidencija kripto transakcija za knjigovođu' },
        summary: {
          en: 'Your transactions from wallets and exchanges gathered into one clear report your accountant can work with: what came in, what went out, and when.',
          sr: 'Vaše transakcije iz novčanika i sa menjačnica sakupljene u jedan pregledan izveštaj sa kojim vaš knjigovođa može da radi: šta je ušlo, šta je izašlo i kada.',
        },
        forWho: {
          en: ['People who must report crypto and have transactions in several places', 'Businesses receiving crypto payments'],
          sr: ['Oni koji moraju da prijave kripto, a transakcije su im na više mesta', 'Firme koje primaju kripto plaćanja'],
        },
        deliverables: {
          en: [
            'Exports from the wallets and exchanges you use',
            'One spreadsheet with dates, amounts and the value in EUR or RSD at the time',
            'Notes for your accountant on anything unclear',
            'Optional: a setup that keeps the record up to date',
          ],
          sr: [
            'Izvoz iz novčanika i sa menjačnica koje koristite',
            'Jedna tabela sa datumima, iznosima i vrednošću u EUR ili RSD u tom trenutku',
            'Napomene za knjigovođu o svemu što je nejasno',
            'Po želji: postavka koja evidenciju drži ažurnom',
          ],
        },
        notIncluded: {
          en: ['Tax advice or filing (your accountant does that)', 'Access to your funds. We work only from read-only exports'],
          sr: ['Poreski savet ili prijava (to radi vaš knjigovođa)', 'Pristup vašim sredstvima. Radimo samo iz izvoza za čitanje'],
        },
        price: {
          fromEur: null,
          basis: { en: 'By the hour, depending on how many wallets and exchanges.', sr: 'Po satu, zavisno od broja novčanika i menjačnica.' },
          approved: false,
        },
        audience: ['individual', 'business'],
      },
      {
        slug: 'crypto-lessons',
        name: { en: 'One-to-one crypto and privacy lessons', sr: 'Obuka 1 na 1: kripto i privatnost' },
        summary: {
          en: 'An hour or two with an engineer, on your own phone or computer: how wallets work, how to receive and send safely, how to spot scams, and how to keep your privacy.',
          sr: 'Sat-dva sa inženjerom, na vašem telefonu ili računaru: kako novčanici rade, kako bezbedno da primate i šaljete, kako da prepoznate prevaru i kako da sačuvate privatnost.',
        },
        forWho: {
          en: ['Complete beginners', 'People who lost access to a wallet or got caught by a scam', 'Business owners deciding whether to accept crypto'],
          sr: ['Potpuni početnici', 'Oni koji su izgubili pristup novčaniku ili naseli na prevaru', 'Vlasnici firmi koji odlučuju da li da primaju kripto'],
        },
        deliverables: {
          en: [
            'A plan for the session based on what you want to learn',
            'Practice on your own device with small amounts',
            'How to spot common scams and fake wallets',
            'Written notes to keep',
          ],
          sr: [
            'Plan obuke prema onome što želite da naučite',
            'Vežba na vašem uređaju sa malim iznosima',
            'Kako da prepoznate česte prevare i lažne novčanike',
            'Pisane beleške koje ostaju kod vas',
          ],
        },
        notIncluded: {
          en: ['Investment advice or tips on what to buy', 'Buying or selling crypto for you'],
          sr: ['Saveti o ulaganju ili šta da kupite', 'Kupovina ili prodaja kriptovaluta umesto vas'],
        },
        price: {
          fromEur: null,
          unit: { en: 'per hour', sr: 'po satu' },
          basis: { en: 'Billed per hour.', sr: 'Naplata po satu.' },
          approved: false,
        },
        audience: ['individual', 'business'],
      },
    ],
    faqs: [
      {
        q: { en: 'Can you buy crypto for me?', sr: 'Možete li da kupite kripto za mene?' },
        a: {
          en: 'No. Buying, selling or exchanging crypto for others needs a licence, so we do not do it. We help you set up your own wallet and show you how to buy from a licensed provider.',
          sr: 'Ne. Za kupovinu, prodaju ili zamenu kriptovaluta za druge potrebna je dozvola, pa to ne radimo. Pomažemo vam da podesite sopstveni novčanik i pokazujemo kako da kupite kod licenciranog pružaoca.',
        },
      },
      {
        q: { en: 'Do you ever hold my crypto or recovery phrase?', sr: 'Da li ikada držite moje kriptovalute ili frazu za oporavak?' },
        a: {
          en: 'Never. Everything is set up on your own devices; you type your recovery phrase and keep the backup yourself.',
          sr: 'Nikada. Sve se podešava na vašim uređajima; frazu za oporavak kucate vi i rezervnu kopiju čuvate vi.',
        },
      },
    ],
  },
  {
    slug: 'design-branding',
    plate: 'design',
    name: { en: 'Design & Branding', sr: 'Dizajn i brending' },
    short: {
      en: 'UI/UX design, graphic design and brand identity.',
      sr: 'UI/UX dizajn, grafički dizajn i vizuelni identitet.',
    },
    intro: {
      en: 'A UI/UX designer for screens and a graphic designer for everything printed and posted. Each works in their own discipline, and both work alongside our developers when a design has to be built.',
      sr: 'UI/UX dizajner za ekrane i grafički dizajner za sve što se štampa i objavljuje. Svako radi u svojoj disciplini, a oboje sarađuju sa našim programerima kada dizajn treba i napraviti.',
    },
    deliveredBy: { en: 'UI/UX designer and graphic designer', sr: 'UI/UX dizajner i grafički dizajner' },
    services: [
      {
        slug: 'ui-ux-design',
        name: { en: 'UI/UX design', sr: 'UI/UX dizajn' },
        summary: {
          en: 'Interfaces for websites, web apps and digital products. A single landing page or the core screens of a new product.',
          sr: 'Interfejsi za sajtove, veb-aplikacije i digitalne proizvode. Može jedna landing stranica, mogu i ključni ekrani novog proizvoda.',
        },
        forWho: {
          en: [
            'Businesses planning a new website or redesign',
            'Founders preparing a product for development',
            'Teams whose existing product is hard to use',
          ],
          sr: [
            'Firme koje planiraju novi sajt ili redizajn',
            'Osnivači koji pripremaju proizvod za razvoj',
            'Timovi čiji je postojeći proizvod težak za korišćenje',
          ],
        },
        deliverables: {
          en: [
            'Design direction agreed before detailed work',
            'Desktop and mobile layouts for the agreed screens',
            'Clickable prototype where it helps',
            'Files and notes ready for developers',
          ],
          sr: [
            'Dizajnerski pravac dogovoren pre detaljnog rada',
            'Izgled za računar i telefon za dogovorene ekrane',
            'Klikabilni prototip gde je koristan',
            'Fajlovi i napomene spremni za programere',
          ],
        },
        notIncluded: {
          en: ['Development of the design', 'Copywriting and custom illustration, unless agreed'],
          sr: ['Programiranje dizajna', 'Pisanje tekstova i ilustracije, osim ako je dogovoreno'],
        },
        price: {
          fromEur: 150,
          basis: { en: "Depends on what you need. See the packages below. The final price is confirmed in writing after we see your requirements.", sr: "Zavisi od toga šta vam treba, pogledajte pakete. Konačna cena se potvrđuje pisano kada vidimo vaše zahteve." },
          tiers: [
            { name: { en: "Review of an existing site or app", sr: "Pregled postojećeg sajta ili aplikacije" }, includes: { en: "Usability review with a prioritised list of fixes", sr: "Pregled upotrebljivosti sa spiskom izmena po važnosti" }, fromEur: 150 },
            { name: { en: "Key screens", sr: "Ključni ekrani" }, includes: { en: "Up to 5 screens, designed and clickable", sr: "Do 5 ekrana, dizajnirani i klikabilni" }, fromEur: 300 },
            { name: { en: "Full product design", sr: "Kompletan dizajn proizvoda" }, includes: { en: "All screens, components and a handoff for developers", sr: "Svi ekrani, komponente i predaja programerima" }, fromEur: 900 },
          ],
          approved: false,
        },
        audience: ['business'],
      },
      {
        slug: 'graphic-design',
        name: { en: 'Graphic design', sr: 'Grafički dizajn' },
        summary: {
          en: 'Social media graphics, flyers, posters, presentations and packaging. One piece or a matching set.',
          sr: 'Grafike za društvene mreže, flajeri, plakati, prezentacije i ambalaža. Jedan komad ili usklađen set.',
        },
        forWho: {
          en: [
            'Businesses that post regularly and want a consistent look',
            'Anyone preparing an event, launch or campaign',
            'Teams with a presentation that needs to look the part',
          ],
          sr: [
            'Firme koje redovno objavljuju i žele ujednačen izgled',
            'Svi koji pripremaju događaj, lansiranje ili kampanju',
            'Timovi čija prezentacija treba da izgleda ozbiljno',
          ],
        },
        deliverables: {
          en: [
            'Designs in the agreed formats',
            'Print-ready and digital files',
            'The number of revision rounds stated up front',
          ],
          sr: [
            'Dizajn u dogovorenim formatima',
            'Fajlovi za štampu i digitalnu upotrebu',
            'Broj krugova izmena naveden unapred',
          ],
        },
        notIncluded: {
          en: ['Printing', 'Copywriting, stock images and fonts that need a licence'],
          sr: ['Štampa', 'Pisanje tekstova, stock fotografije i fontovi koji zahtevaju licencu'],
        },
        price: {
          fromEur: 15,
          basis: { en: "Depends on what you need. See the packages below. The final price is confirmed in writing after we see your requirements.", sr: "Zavisi od toga šta vam treba, pogledajte pakete. Konačna cena se potvrđuje pisano kada vidimo vaše zahteve." },
          tiers: [
            { name: { en: "Single graphic", sr: "Pojedinačna grafika" }, includes: { en: "A social post, banner or simple edit", sr: "Objava za mreže, baner ili jednostavna izmena" }, fromEur: 15 },
            { name: { en: "Print material", sr: "Materijal za štampu" }, includes: { en: "Flyer, poster or menu, print-ready", sr: "Flajer, plakat ili jelovnik, spremni za štampu" }, fromEur: 40 },
            { name: { en: "Social media set", sr: "Set za društvene mreže" }, includes: { en: "10 posts in one consistent style, with templates", sr: "10 objava u istom stilu, sa šablonima" }, fromEur: 100 },
          ],
          approved: false,
        },
        audience: ['business', 'individual'],
      },
      {
        slug: 'brand-identity',
        name: { en: 'Brand identity', sr: 'Vizuelni identitet' },
        summary: {
          en: 'A logo and the system around it: colours, typography and simple rules so your business looks the same everywhere.',
          sr: 'Logo i sistem oko njega: boje, tipografija i jednostavna pravila da vaša firma svuda izgleda isto.',
        },
        forWho: {
          en: ['New businesses that need a first identity', 'Established businesses whose look no longer fits them'],
          sr: ['Nove firme kojima treba prvi identitet', 'Postojeće firme čiji izgled im više ne odgovara'],
        },
        deliverables: {
          en: [
            'Initial concepts and one chosen direction',
            'Logo files in SVG, PDF and PNG',
            'Colours, typography and a short usage guide in the fuller packages',
          ],
          sr: [
            'Početni koncepti i jedan izabrani pravac',
            'Logo u SVG, PDF i PNG formatu',
            'Boje, tipografija i kratko uputstvo za upotrebu u širim paketima',
          ],
        },
        notIncluded: {
          en: ['Trademark search and registration', 'Naming and brand strategy workshops'],
          sr: ['Provera i registracija žiga', 'Osmišljavanje naziva i strategija brenda'],
        },
        price: {
          fromEur: 50,
          basis: { en: "Depends on what you need. See the packages below. The final price is confirmed in writing after we see your requirements.", sr: "Zavisi od toga šta vam treba, pogledajte pakete. Konačna cena se potvrđuje pisano kada vidimo vaše zahteve." },
          tiers: [
            { name: { en: "Logo", sr: "Logo" }, includes: { en: "2 concepts, 2 rounds of changes, files for web and print", sr: "2 predloga, 2 kruga izmena, fajlovi za web i štampu" }, fromEur: 50 },
            { name: { en: "Small identity", sr: "Mali identitet" }, includes: { en: "Logo, colours, type and a one-page guide", sr: "Logo, boje, tipografija i uputstvo na jednoj strani" }, fromEur: 150 },
            { name: { en: "Full identity", sr: "Kompletan identitet" }, includes: { en: "Brand guide, templates and business stationery", sr: "Knjiga standarda, šabloni i poslovni materijal" }, fromEur: 400 },
          ],
          approved: false,
        },
        audience: ['business', 'individual'],
      },
      {
        slug: "personal-brand",
        name: { en: "Personal brand for professionals", sr: "Lični brend za profesionalce" },
        summary: { en: "A consistent look for you as a professional: a personal website, a designed CV, a LinkedIn banner and a presentation template. You look the same, and up to date, everywhere.", sr: "Ujednačen izgled za vas kao profesionalca: lični sajt, dizajniran CV, naslovna slika za LinkedIn i šablon za prezentacije. Svuda izgledate isto i savremeno." },
        forWho: {
          en: [
            "Freelancers and consultants looking for clients",
            "Professionals changing jobs or going independent",
            "Coaches, trainers and speakers",
          ],
          sr: [
            "Frilenseri i konsultanti koji traže klijente",
            "Profesionalci koji menjaju posao ili kreću samostalno",
            "Koučevi, treneri i predavači",
          ],
        },
        deliverables: {
          en: [
            "A simple personal mark, colours and type",
            "A designed CV in your language and English",
            "LinkedIn and social profile banners",
            "A presentation template",
            "Optional: a one-page personal website and a portrait session",
          ],
          sr: [
            "Jednostavan lični znak, boje i tipografija",
            "Dizajniran CV na srpskom i engleskom",
            "Naslovne slike za LinkedIn i društvene mreže",
            "Šablon za prezentacije",
            "Po želji: lični sajt od jedne stranice i portretno snimanje",
          ],
        },
        notIncluded: {
          en: [
            "Writing your CV content from scratch",
            "Printing",
          ],
          sr: [
            "Pisanje sadržaja CV-ja od nule",
            "Štampa",
          ],
        },
        price: {
          fromEur: null,
          basis: { en: "Quoted after a call, as a package or per item", sr: "Cena po upitu, posle razgovora, kao paket ili po stavci" },
          approved: false,
        },
        audience: ['individual'],
      },
    ],
    faqs: [
      {
        q: { en: 'How many revisions are included?', sr: 'Koliko izmena je uključeno?' },
        a: {
          en: 'Every package states its revision rounds before you commit. Further rounds are possible and priced separately.',
          sr: 'Svaki paket navodi broj krugova izmena pre nego što se odlučite. Dodatni krugovi su mogući i posebno se naplaćuju.',
        },
      },
      {
        q: { en: 'Can you also build what you design?', sr: 'Možete li i da napravite ono što dizajnirate?' },
        a: {
          en: 'Yes. Our developers can build the website or application, and the designer stays involved through the build.',
          sr: 'Da. Naši programeri mogu da naprave sajt ili aplikaciju, a dizajner ostaje uključen tokom izrade.',
        },
      },
    ],
  },
  {
    slug: 'video-editing',
    plate: 'video',
    name: { en: 'Video & AI Video', sr: 'Video i AI video' },
    short: {
      en: 'Short-form, long-form and promotional edits, and video generated with AI.',
      sr: 'Kratke forme, duži formati, promo video i video generisan uz AI.',
    },
    intro: {
      en: 'Send us your footage and tell us where it will be shown. A video editor cuts it, cleans up the sound and colour, adds captions and delivers it in the formats you need.',
      sr: 'Pošaljite nam snimljeni materijal i recite gde će se prikazivati. Video montažer ga montira, sređuje zvuk i boju, dodaje titlove i isporučuje u formatima koji vam trebaju.',
    },
    deliveredBy: { en: 'Video editors and AI video creators', sr: 'Video montažeri i kreatori AI videa' },
    services: [
      {
        slug: 'short-form',
        name: { en: 'Short-form video', sr: 'Kratke video forme' },
        summary: {
          en: 'Reels, TikToks and Shorts of up to 60 seconds, edited from footage you send us. One at a time or in batches.',
          sr: 'Reels, TikTok i Shorts video do 60 sekundi, montirani od vašeg materijala. Pojedinačno ili u serijama.',
        },
        forWho: {
          en: ['Businesses posting regularly on social media', 'Creators who film but do not want to edit'],
          sr: ['Firme koje redovno objavljuju na društvenim mrežama', 'Kreatori koji snimaju, ali ne žele da montiraju'],
        },
        deliverables: {
          en: ['Edit of up to 60 seconds', 'Captions', 'Basic colour and audio correction', 'One revision round'],
          sr: ['Montaža do 60 sekundi', 'Titlovi', 'Osnovna korekcija boje i zvuka', 'Jedan krug izmena'],
        },
        notIncluded: {
          en: ['Filming', 'Licensed music and stock footage, unless agreed'],
          sr: ['Snimanje', 'Licencirana muzika i stock snimci, osim ako je dogovoreno'],
        },
        price: {
          fromEur: 15,
          basis: { en: "Depends on what you need. See the packages below. The final price is confirmed in writing after we see your requirements.", sr: "Zavisi od toga šta vam treba, pogledajte pakete. Konačna cena se potvrđuje pisano kada vidimo vaše zahteve." },
          tiers: [
            { name: { en: "Basic edit", sr: "Osnovna montaža" }, includes: { en: "Cuts and captions from your clips, per video", sr: "Rezovi i titlovi od vaših snimaka, po videu" }, fromEur: 15 },
            { name: { en: "Standard reel", sr: "Standardni rils" }, includes: { en: "Captions, music, b-roll and motion text, per video", sr: "Titlovi, muzika, dodatni kadrovi i animiran tekst, po videu" }, fromEur: 40 },
            { name: { en: "Monthly series", sr: "Mesečna serija" }, includes: { en: "10 videos a month in one style", sr: "10 videa mesečno u istom stilu" }, fromEur: 300 },
          ],
          approved: false,
        },
        audience: ['business', 'individual'],
      },
      {
        slug: 'long-form',
        name: { en: 'YouTube, interview & podcast', sr: 'YouTube, intervju i podkast' },
        summary: {
          en: 'Longer edits with clean sound, titles and a steady pace, from one camera or a simple multi-camera setup.',
          sr: 'Duže montaže sa čistim zvukom, najavama i ujednačenim ritmom, sa jedne ili više kamera.',
        },
        forWho: {
          en: ['YouTube channels and podcasts', 'Companies recording interviews, talks or webinars'],
          sr: ['YouTube kanali i podkasti', 'Firme koje snimaju intervjue, predavanja ili vebinare'],
        },
        deliverables: {
          en: ['Edited episode in the agreed length', 'Audio clean-up', 'Basic titles', 'One revision round'],
          sr: ['Montirana epizoda dogovorene dužine', 'Čišćenje zvuka', 'Osnovne najave i potpisi', 'Jedan krug izmena'],
        },
        notIncluded: {
          en: ['Filming and recording', 'Heavy audio repair (quoted after we hear the material)'],
          sr: ['Snimanje', 'Zahtevnija popravka zvuka (procena posle preslušavanja)'],
        },
        price: {
          fromEur: 50,
          basis: { en: "Depends on what you need. See the packages below. The final price is confirmed in writing after we see your requirements.", sr: "Zavisi od toga šta vam treba, pogledajte pakete. Konačna cena se potvrđuje pisano kada vidimo vaše zahteve." },
          tiers: [
            { name: { en: "Podcast or interview, one camera", sr: "Podkast ili intervju, jedna kamera" }, includes: { en: "Clean sound, cuts and an intro", sr: "Čist zvuk, rezovi i najava" }, fromEur: 50 },
            { name: { en: "YouTube video up to 15 min", sr: "YouTube video do 15 min" }, includes: { en: "Pacing, graphics and music", sr: "Ritam, grafike i muzika" }, fromEur: 100 },
            { name: { en: "Multi-camera or longer formats", sr: "Više kamera ili duži formati" }, includes: { en: "Several cameras, colour grading, longer formats", sr: "Više kamera, korekcija boja, duži formati" }, fromEur: 250 },
          ],
          approved: false,
        },
        audience: ['business', 'individual'],
      },
      {
        slug: "creator-launch",
        name: { en: "Channel launch for creators", sr: "Pokretanje kanala za kreatore" },
        summary: { en: "Everything to start a YouTube, TikTok or Instagram channel looking finished from day one: channel design, a thumbnail template, your first edited videos and one page with all your links.", sr: "Sve da YouTube, TikTok ili Instagram kanal od prvog dana izgleda završeno: izgled kanala, šablon za sličice, prvi montirani videi i jedna stranica sa svim vašim linkovima." },
        forWho: {
          en: [
            "New creators who want to start properly",
            "Trainers, coaches, teachers and others turning what they know into content",
          ],
          sr: [
            "Novi kreatori koji žele da krenu kako treba",
            "Treneri, koučevi, nastavnici i drugi koji svoje znanje pretvaraju u sadržaj",
          ],
        },
        deliverables: {
          en: [
            "Channel banner, profile image and thumbnail template",
            "The first 3–5 videos edited from your footage, with captions",
            "Intro and outro animations",
            "A link page with your channels, products and contact",
          ],
          sr: [
            "Naslovna slika kanala, profilna slika i šablon za sličice",
            "Prvih 3–5 videa montiranih od vaših snimaka, sa titlovima",
            "Animacije za početak i kraj",
            "Stranica sa linkovima ka kanalima, proizvodima i kontaktu",
          ],
        },
        notIncluded: {
          en: [
            "Filming",
            "Running the channel or posting for you",
          ],
          sr: [
            "Snimanje",
            "Vođenje kanala i objavljivanje umesto vas",
          ],
        },
        price: {
          fromEur: null,
          basis: { en: "Quoted after a call: it depends on the number and length of videos", sr: "Cena po upitu, posle razgovora: zavisi od broja i dužine videa" },
          approved: false,
        },
        audience: ['individual'],
      },
      {
        slug: "memory-film",
        name: { en: "A film from your own footage", sr: "Film od vaših snimaka" },
        summary: { en: "Send us the clips from your phone: a trip, a birthday, a year with the family. We edit them into a short film with music and titles that you will actually watch again.", sr: "Pošaljite nam snimke sa telefona: putovanje, rođendan, godinu sa porodicom. Od njih montiramo kratak film sa muzikom i natpisima, koji ćete rado gledati ponovo." },
        forWho: {
          en: [
            "Families and couples",
            "Anyone with hundreds of clips they never watch",
          ],
          sr: [
            "Porodice i parovi",
            "Svi sa stotinama snimaka koje nikad ne gledaju",
          ],
        },
        deliverables: {
          en: [
            "A 3–10 minute film edited from your clips and photos",
            "Licensed music, colour correction and titles",
            "A version for TV and a short version for social media",
          ],
          sr: [
            "Film od 3–10 minuta montiran od vaših snimaka i fotografija",
            "Licencirana muzika, korekcija boja i natpisi",
            "Verzija za TV i kratka verzija za društvene mreže",
          ],
        },
        notIncluded: {
          en: [
            "Filming",
            "Converting old tapes",
          ],
          sr: [
            "Snimanje",
            "Prebacivanje sa starih kaseta",
          ],
        },
        price: {
          fromEur: null,
          basis: { en: "Quoted after a call: it depends on the amount of footage and the film length", sr: "Cena po upitu, posle razgovora: zavisi od količine snimaka i dužine filma" },
          approved: false,
        },
        audience: ['individual'],
      },
      {
        slug: "ai-video",
        name: { en: "AI video generation", sr: "AI generisanje videa" },
        summary: { en: "Video made with AI where filming is not possible or not worth it: scenes generated from a description or your photos, AI voice-over in your language, translation and dubbing of existing videos. Our video editor always checks and finishes the result.", sr: "Video napravljen uz AI tamo gde snimanje nije moguće ili se ne isplati: scene generisane iz opisa ili vaših fotografija, AI naracija na vašem jeziku, prevod i sinhronizacija postojećih videa. Rezultat uvek proverava i dovršava naš montažer." },
        forWho: {
          en: [
            "Businesses that need video content without a film crew",
            "Creators who want more output from the same footage",
            "Anyone who wants an existing video in another language",
          ],
          sr: [
            "Firme kojima treba video sadržaj bez snimateljske ekipe",
            "Kreatori koji žele više sadržaja od istog materijala",
            "Svi kojima treba postojeći video na drugom jeziku",
          ],
        },
        deliverables: {
          en: [
            "Script and storyboard drafted with you",
            "Scenes generated with current AI video tools, chosen for your use and licence terms",
            "AI voice-over, or translation and dubbing of your own video",
            "Edit, captions, music and versions for each platform by our editor",
          ],
          sr: [
            "Scenario i plan kadrova pripremljeni sa vama",
            "Scene generisane savremenim AI alatima za video, izabranim prema nameni i uslovima licence",
            "AI naracija, ili prevod i sinhronizacija vašeg videa",
            "Montaža, titlovi, muzika i verzije za svaku platformu, sve radi naš montažer",
          ],
        },
        notIncluded: {
          en: [
            "Videos imitating a real person without their written consent",
            "Paid AI tool subscriptions beyond the project, if you want your own",
            "Filming",
          ],
          sr: [
            "Video koji imitira stvarnu osobu bez njene pisane saglasnosti",
            "Plaćene AI pretplate van projekta, ako želite svoje",
            "Snimanje",
          ],
        },
        price: {
          fromEur: 30,
          basis: { en: "Depends on what you need. See the packages below. The final price is confirmed in writing after we see your requirements.", sr: "Zavisi od toga šta vam treba, pogledajte pakete. Konačna cena se potvrđuje pisano kada vidimo vaše zahteve." },
          tiers: [
            { name: { en: "AI clip from your photos or product", sr: "AI klip od vaših fotografija ili proizvoda" }, includes: { en: "A short animated clip generated from your images, checked and finished by an editor", sr: "Kratak animiran klip generisan od vaših slika, koji montažer proveri i dovrši" }, fromEur: 30 },
            { name: { en: "AI explainer or ad with voice-over", sr: "AI objašnjenje ili reklama sa naracijom" }, includes: { en: "Up to 60 seconds: generated scenes, AI voice in your language, music and captions", sr: "Do 60 sekundi: generisane scene, AI glas na vašem jeziku, muzika i titlovi" }, fromEur: 150 },
            { name: { en: "AI campaign or series", sr: "AI kampanja ili serija" }, includes: { en: "Several videos in one style, versions per platform, translated or dubbed versions", sr: "Više videa u istom stilu, verzije za svaku platformu, prevedene ili sinhronizovane verzije" }, fromEur: 400 },
          ],
          approved: false,
        },
        audience: ['business',  'individual'],
      },
      {
        slug: 'promo-edits',
        name: { en: 'Promo video edits', sr: 'Promo video' },
        summary: {
          en: 'A 30–90 second promotional video shaped from your footage: structure, colour, sound and titles.',
          sr: 'Promotivni video od 30 do 90 sekundi oblikovan od vašeg materijala: struktura, boja, zvuk i tekst.',
        },
        forWho: {
          en: ['Businesses launching a product, service or venue', 'Events that need a recap video'],
          sr: ['Firme koje predstavljaju proizvod, uslugu ili lokal', 'Događaji kojima treba rezime u videu'],
        },
        deliverables: {
          en: ['Story structure agreed before the edit', 'Colour, sound and titles', 'Export in the agreed formats'],
          sr: ['Struktura priče dogovorena pre montaže', 'Boja, zvuk i tekst', 'Izvoz u dogovorenim formatima'],
        },
        notIncluded: {
          en: ['Filming', 'Motion graphics beyond simple titles (quoted separately)'],
          sr: ['Snimanje', 'Animirana grafika izvan jednostavnih natpisa (posebna procena)'],
        },
        price: {
          fromEur: 80,
          basis: { en: "Depends on what you need. See the packages below. The final price is confirmed in writing after we see your requirements.", sr: "Zavisi od toga šta vam treba, pogledajte pakete. Konačna cena se potvrđuje pisano kada vidimo vaše zahteve." },
          tiers: [
            { name: { en: "Short promo", sr: "Kratak promo" }, includes: { en: "Up to 30 seconds from your footage", sr: "Do 30 sekundi od vašeg materijala" }, fromEur: 80 },
            { name: { en: "Brand or product video", sr: "Video za brend ili proizvod" }, includes: { en: "Up to 2 minutes with music and motion text", sr: "Do 2 minuta sa muzikom i animiranim tekstom" }, fromEur: 250 },
            { name: { en: "Campaign set", sr: "Set za kampanju" }, includes: { en: "Main video plus versions for each platform", sr: "Glavni video i verzije za svaku platformu" }, fromEur: 500 },
          ],
          approved: false,
        },
        audience: ['business'],
      },
    ],
    faqs: [
      {
        q: { en: 'Do you film as well?', sr: 'Da li i snimate?' },
        a: {
          en: 'At the moment we edit footage you supply. If you need filming, tell us and we will say honestly whether we can arrange it.',
          sr: 'Trenutno montiramo materijal koji nam dostavite. Ako vam treba snimanje, recite nam i iskreno ćemo reći da li možemo da ga organizujemo.',
        },
      },
      {
        q: { en: 'How do I send large files?', sr: 'Kako da pošaljem velike fajlove?' },
        a: {
          en: 'We agree on a shared folder or transfer link once the project is confirmed.',
          sr: 'Kada se projekat potvrdi, dogovaramo deljeni folder ili link za prenos.',
        },
      },
    ],
  },
  {
    slug: 'photography',
    plate: 'photo',
    name: { en: 'Photography', sr: 'Fotografija' },
    short: {
      en: 'Product, brand, portrait and event photography.',
      sr: 'Fotografija proizvoda, brenda, portreta i događaja.',
    },
    intro: {
      en: 'A photographer who only does photography. For businesses that need pictures of their products, people and spaces, and for individuals marking something that matters. Our photographers work with their own professional cameras and lighting, and we rent higher-end gear when a shoot calls for it. Shoots take place in Serbia; travel elsewhere is by arrangement.',
      sr: 'Fotograf koji se bavi samo fotografijom. Za firme kojima trebaju fotografije proizvoda, ljudi i prostora, i za pojedince koji žele da zabeleže važan trenutak. Naši fotografi rade sa sopstvenim profesionalnim aparatima i rasvetom, a bolju opremu iznajmljujemo kada snimanje to traži. Snimanja su u Srbiji; putovanja van nje po dogovoru.',
    },
    deliveredBy: { en: 'Photographer', sr: 'Fotograf' },
    services: [
      {
        slug: 'product',
        name: { en: 'Product photography', sr: 'Fotografija proizvoda' },
        summary: {
          en: 'Clean catalogue images for online shops, and styled images when a product needs a setting.',
          sr: 'Čiste kataloške fotografije za onlajn prodavnice i stilizovane fotografije kada proizvodu treba ambijent.',
        },
        forWho: {
          en: ['Online shops and retailers', 'Makers and brands launching a product'],
          sr: ['Onlajn prodavnice i trgovci', 'Proizvođači i brendovi koji predstavljaju proizvod'],
        },
        deliverables: {
          en: ['Edited images on a standard background', 'Files sized for web and marketplaces'],
          sr: ['Obrađene fotografije na standardnoj pozadini', 'Fajlovi prilagođeni sajtu i prodajnim platformama'],
        },
        notIncluded: {
          en: ['Props, styling and location hire', 'Extended usage rights beyond web and social'],
          sr: ['Rekviziti, stilizovanje i najam prostora', 'Prava korišćenja šira od sajta i društvenih mreža'],
        },
        price: {
          fromEur: 160,
          basis: {
            en: 'Up to 10 products, about 20 simple edited images',
            sr: 'Do 10 proizvoda, oko 20 jednostavno obrađenih fotografija',
          },
          approved: false,
        },
        audience: ['business'],
      },
      {
        slug: 'brand-business',
        name: { en: 'Brand & business photography', sr: 'Poslovna i brend fotografija' },
        summary: {
          en: 'Your team, workspace and work in progress, plus consistent headshots for a whole company.',
          sr: 'Vaš tim, prostor i rad u toku, kao i ujednačeni poslovni portreti za celu firmu.',
        },
        forWho: {
          en: ['Companies updating their website or social profiles', 'Teams that need matching headshots'],
          sr: ['Firme koje osvežavaju sajt ili profile na mrežama', 'Timovi kojima trebaju ujednačeni portreti'],
        },
        deliverables: {
          en: ['Session of up to 90 minutes at one location', '12–15 edited images for web and social use'],
          sr: ['Snimanje do 90 minuta na jednoj lokaciji', '12–15 obrađenih fotografija za sajt i društvene mreže'],
        },
        notIncluded: {
          en: ['Travel outside the agreed area', 'Make-up, styling and studio hire'],
          sr: ['Put van dogovorenog područja', 'Šminka, stilizovanje i najam studija'],
        },
        price: {
          fromEur: 180,
          basis: { en: 'One session, one location', sr: 'Jedno snimanje, jedna lokacija' },
          approved: false,
        },
        audience: ['business'],
      },
      {
        slug: 'portraits',
        name: { en: 'Portraits & personal sessions', sr: 'Portreti i lična snimanja' },
        summary: {
          en: 'A relaxed session for portraits you will actually use: for a profile, a portfolio or just for yourself.',
          sr: 'Opušteno snimanje za portrete koje ćete zaista koristiti: za profil, portfolio ili samo za sebe.',
        },
        forWho: {
          en: ['Individuals, couples and families', 'Professionals who need a current portrait'],
          sr: ['Pojedinci, parovi i porodice', 'Profesionalci kojima treba aktuelan portret'],
        },
        deliverables: {
          en: ['Session of 45–60 minutes at one location', '8–12 edited images'],
          sr: ['Snimanje od 45–60 minuta na jednoj lokaciji', '8–12 obrađenih fotografija'],
        },
        notIncluded: {
          en: ['Studio hire and make-up', 'Prints and albums'],
          sr: ['Najam studija i šminka', 'Štampane fotografije i albumi'],
        },
        price: {
          fromEur: 90,
          basis: { en: 'One session, one location', sr: 'Jedno snimanje, jedna lokacija' },
          approved: false,
        },
        audience: ['individual'],
      },
      {
        slug: "photo-restoration",
        name: { en: "Old photo restoration", sr: "Restauracija starih fotografija" },
        summary: { en: "Faded, torn or scratched family photos repaired and, if you like, coloured. AI does the first pass, then our designer checks and finishes every photo by hand.", sr: "Izbledele, pocepane ili izgrebane porodične fotografije popravljene i, ako želite, obojene. AI uradi prvi prolaz, a naš dizajner proveri i ručno dovrši svaku fotografiju." },
        forWho: {
          en: [
            "Families preserving old photos",
            "Gifts for anniversaries and family celebrations",
          ],
          sr: [
            "Porodice koje čuvaju stare fotografije",
            "Pokloni za godišnjice i porodična slavlja",
          ],
        },
        deliverables: {
          en: [
            "Repair of tears, scratches, stains and fading",
            "Optional colouring",
            "High-resolution files ready for print",
          ],
          sr: [
            "Popravka pocepanih delova, ogrebotina, mrlja i izbledelosti",
            "Bojenje po želji",
            "Fajlovi visoke rezolucije spremni za štampu",
          ],
        },
        notIncluded: {
          en: [
            "Scanning. Send a good scan or a sharp phone photo of the original",
            "Prints and frames",
          ],
          sr: [
            "Skeniranje. Pošaljite dobar sken ili oštru fotografiju originala telefonom",
            "Štampa i rami",
          ],
        },
        price: {
          fromEur: null,
          basis: { en: "Priced per photo after we see the originals", sr: "Cena po fotografiji, kada vidimo originale" },
          approved: false,
        },
        audience: ['individual'],
      },
      {
        slug: 'events-weddings',
        name: { en: 'Events & weddings', sr: 'Događaji i venčanja' },
        summary: {
          en: 'Coverage of corporate events, celebrations and weddings. Tell us the date and place first, so we can confirm availability before anything else.',
          sr: 'Fotografisanje poslovnih događaja, proslava i venčanja. Prvo nam javite datum i mesto, da potvrdimo dostupnost pre svega ostalog.',
        },
        forWho: {
          en: ['Companies hosting an event or conference', 'Couples and families planning a celebration'],
          sr: ['Firme koje organizuju događaj ili konferenciju', 'Parovi i porodice koji planiraju proslavu'],
        },
        deliverables: {
          en: ['Coverage for the agreed hours', 'Edited digital gallery'],
          sr: ['Fotografisanje u dogovorenom trajanju', 'Obrađena digitalna galerija'],
        },
        notIncluded: {
          en: ['Travel and extra hours', 'Albums, prints and a second photographer'],
          sr: ['Put i dodatni sati', 'Albumi, štampa i drugi fotograf'],
        },
        price: {
          fromEur: null,
          basis: {
            en: 'Quoted individually after we confirm date, hours and location',
            sr: 'Cena po upitu, nakon što potvrdimo datum, trajanje i mesto',
          },
          approved: false,
        },
        audience: ['business', 'individual'],
      },
    ],
    faqs: [
      {
        q: { en: 'Where do you shoot?', sr: 'Gde snimate?' },
        a: {
          en: 'We are based in Serbia. Shoots elsewhere are possible by arrangement, with travel quoted separately.',
          sr: 'Nalazimo se u Srbiji. Snimanja na drugim mestima moguća su po dogovoru, a put se posebno obračunava.',
        },
      },
      {
        q: { en: 'Who owns the photographs?', sr: 'Ko je vlasnik fotografija?' },
        a: {
          en: 'Usage rights are written into the agreement before the shoot, so you know exactly where the images can be used.',
          sr: 'Prava korišćenja upisuju se u ugovor pre snimanja, tako da tačno znate gde fotografije smete da koristite.',
        },
      },
    ],
  },
];

export function getFamily(slug: string) {
  return families.find((f) => f.slug === slug);
}

export function allServices() {
  return families.flatMap((family) => family.services.map((service) => ({ family, service })));
}

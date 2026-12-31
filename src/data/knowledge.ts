import type { Loc } from '../i18n';

/**
 * The studio's knowledge base: what the site assistant answers from.
 *
 * Service, price, FAQ, team and demo entries are generated from the other data
 * files (see src/pages/[lang]/knowledge.json.ts). The entries below cover
 * everything else a visitor tends to ask. Add to this list rather than writing
 * answers into the assistant code.
 *
 * Rules: only facts the studio has confirmed. Where something is not decided
 * yet, the answer says so and points to a call.
 */
export interface KnowledgeEntry {
  id: string;
  /** The question as a visitor would ask it. */
  q: Loc;
  a: Loc;
  /** Extra search words, both languages, no diacritics needed. */
  words: string;
  /** Site path (without language prefix) to send the visitor to. */
  link?: string;
  /** Or a path on the founder's site, e.g. 'blog'. */
  blog?: string;
}

export const knowledge: KnowledgeEntry[] = [
  {
    id: 'about',
    q: { en: 'Who are you?', sr: 'Ko ste vi?' },
    a: {
      en: 'An IT consulting and solutions studio in Serbia. We do software and AI, design, video editing and photography. Each area is led by a specialist, with a wider circle of people behind them.',
      sr: 'Studio za IT konsalting i rešenja iz Srbije. Radimo softver i AI, dizajn, montažu videa i fotografiju. Svaku oblast vodi specijalista, a iza njih stoji širi krug ljudi.',
    },
    words: 'who about studio company firma ko ste o vama agencija agency',
    link: 'about',
  },
  {
    // Owner, 28 Dec 2026: the profiles on the site are the people shown in public, not the whole team; a wider circle joins when
    // the studio needs more people or other knowledge; the client deals with a studio, not with one person. No number of people:
    // none is confirmed. Chosen by src/lib/assistant-match.mjs (TEAM_SIZE) before the list of names.
    id: 'team-size',
    // The English question avoids "how many people": with it, "how many people live in Australia?" got this answer.
    q: { en: 'How big is the team?', sr: 'Koliko vas ima u timu?' },
    a: {
      en: 'The site shows the people who lead projects and have agreed to be named. The team is wider than that: other specialists work with us and join when a job needs more people or different knowledge. So your project does not depend on one person. On the first call you find out who would work on your job.',
      sr: 'Na sajtu su profili ljudi koji vode projekte i koji su odobrili da ih javno navedemo. Tim je širi od toga: sa nama rade i drugi specijalisti, koji se uključuju kada posao traži više ljudi ili drugo znanje. Vaš projekat zato ne zavisi od jednog čoveka. Na prvom razgovoru saznajete ko bi radio na vašem poslu.',
    },
    words: 'headcount size big wider circle network unavailable sick replacement backup velicina koliki siri krug mreza dostupan bolestan razboli zamena',
    link: 'team',
  },
  {
    id: 'experience',
    q: { en: 'What have you worked on?', sr: 'Na čemu ste radili?' },
    a: {
      en: 'We are software engineers first. We start from the business problem and choose the technology that fits it. Where companies needed it in Odoo, we wrote custom Odoo modules for the processes they wanted to automate. For another job the fit can be Java, Go or something else. We have also done migrations from Excel sheets and older tools, and AI assistants that turn scattered data into files ready for import. We use AI in development, and most of the testing is automated. Our senior engineer has more than 20 years of programming experience, and a wider circle of developers joins when a project needs it. We share references on a call.',
      sr: 'Pre svega smo softverski inženjeri. Polazimo od poslovnog problema i biramo tehnologiju koja mu odgovara. Tamo gde je firmama trebao Odoo, pisali smo Odoo module po meri za procese koje su htele da automatizuju. Za drugi posao to može biti Java, Go ili nešto treće. Radili smo i migracije iz Excel tabela i starijih alata, i AI asistente koji od razbacanih podataka prave fajlove spremne za uvoz. U razvoju koristimo AI, a testiranje je većim delom automatizovano. Naš senior inženjer ima preko 20 godina iskustva u programiranju, a kada projekat to traži, uključuje se i širi krug programera. Reference dajemo na razgovoru.',
    },
    words: 'iskustvo experience reference references klijenti clients portfolio radili worked projekti projects odoo erp modul moduli module modules import uvoz excel tabele spreadsheets migracija migration automatizacija automation custom po meri proces procesi senior godina years tim team',
    link: 'about',
  },
  {
    id: 'technology',
    q: { en: 'Which technologies do you use?', sr: 'Koje tehnologije koristite?' },
    a: {
      en: 'We choose the technology by the problem. First we look at what your business needs and which systems you already run. Then we pick what fits: a ready-made product, an extension of the system you have, or custom software. We work in several programming languages and with several systems, so the choice follows your case. Each service page lists the tools we use most, and on the call the engineer explains why a tool fits your case.',
      sr: 'Tehnologiju biramo prema problemu. Prvo gledamo šta vašem poslu treba i koje sisteme već koristite. Onda biramo ono što odgovara: gotov proizvod, proširenje sistema koji već imate ili softver po meri. Radimo u više programskih jezika i sa više sistema, pa izbor zavisi od vašeg slučaja. Na stranici svake usluge su alati koje najčešće koristimo, a na razgovoru inženjer objašnjava zašto neki alat odgovara vašem slučaju.',
    },
    words: 'technology technologies tehnologija tehnologije tehnologiju tech stack framework frameworks frejmvork programirate programming python javascript php laravel django react odoo sap biramo choose izbor',
    link: 'services/software-engineering',
  },
  {
    id: 'tools-creative',
    q: { en: 'What tools and gear do you use for design, video and photos?', sr: 'Koje alate i opremu koristite za dizajn, video i fotografiju?' },
    a: {
      en: 'Design and branding in Adobe Photoshop, Illustrator and Figma. Video in Adobe Premiere Pro, After Effects and DaVinci Resolve. Our photographers shoot with their own professional cameras and lighting, and we rent higher-end gear when a shoot needs it.',
      sr: 'Dizajn i brending u Adobe Photoshop-u, Illustrator-u i Figmi. Video u programima Adobe Premiere Pro, After Effects i DaVinci Resolve. Naši fotografi snimaju sopstvenim profesionalnim aparatima i rasvetom, a bolju opremu iznajmljujemo kada snimanje to traži.',
    },
    words: 'alati tools oprema gear equipment adobe photoshop illustrator premiere after effects davinci resolve figma aparat aparati kamera kamere camera cameras rasveta lighting iznajmljivanje rent rental objektiv lens softver program',
    link: 'services',
  },
  {
    id: 'problems',
    q: { en: 'Do you only build software?', sr: 'Da li samo pravite softver?' },
    a: {
      en: 'No. We start from the problem. Missed calls, orders on paper, copying between systems, a website nobody books from. We look at what is costing you time or customers and build what fixes it. That can be a website, an app, an automation, an AI assistant or a link between tools you already use.',
      sr: 'Ne. Krećemo od problema. Propušteni pozivi, porudžbine na papiru, prepisivanje iz sistema u sistem, sajt preko kog niko ne zakazuje. Gledamo šta vas košta vremena ili klijenata i pravimo ono što to rešava. To može biti sajt, aplikacija, automatizacija, AI asistent ili povezivanje alata koje već koristite.',
    },
    words: 'problem resenje solution solve resiti only samo software softver help pomoc',
    link: 'services/software-engineering',
  },
  {
    id: 'process',
    q: { en: 'How does working with you go?', sr: 'Kako izgleda saradnja?' },
    a: {
      en: 'Three steps. First a free call of up to an hour with the specialist who would do the work. Then a written scope and price. Then the work, with check-ins we agree on. Nothing starts before you approve the scope.',
      sr: 'Tri koraka. Prvo besplatan razgovor do sat vremena sa specijalistom koji bi radio posao. Zatim pisani obim posla i cena. Onda rad, uz provere koje dogovorimo. Ništa ne počinje dok ne odobrite obim.',
    },
    words: 'process proces how kako works radi saradnja start pocetak steps koraci begin',
    link: 'book',
  },
  {
    id: 'call',
    q: { en: 'What is the free call?', sr: 'Šta je besplatan razgovor?' },
    a: {
      en: 'A video call of up to an hour on Google Meet with the specialist for your project, to understand what you need and whether we are the right fit. It is free, you are not committing to anything, and you are welcome even if you only want to meet us. The Meet link comes by email.',
      sr: 'Video razgovor do sat vremena preko Google Meet-a sa specijalistom za vaš projekat, da razumemo šta vam treba i da li smo pravi izbor. Besplatan je, ničim vas ne obavezuje, i dobrodošli ste i ako samo želite da nas upoznate. Link za Meet stiže imejlom.',
    },
    words: 'call razgovor poziv free besplatno besplatan meeting sastanak consultation konsultacija book booking schedule zakazati zakazivanje zakazem termin video zoom google meet traje trajanje dugo long duration sat hour upoznamo know',
    link: 'book',
  },
  {
    id: 'pricing',
    q: { en: 'How does pricing work?', sr: 'Kako se formiraju cene?' },
    a: {
      en: 'Every price is on request, so the site names no amounts. Tell us what you need on a free first call and you get a written quote with the scope and the price. Work is priced by the hour or per project. We are not registered for VAT, so no VAT is added.',
      sr: 'Sve cene su na upit, pa na sajtu nema iznosa. Na besplatnom prvom razgovoru nam kažete šta vam treba i dobijate pisanu ponudu sa obimom posla i cenom. Posao naplaćujemo po satu ili po projektu. Nismo u sistemu PDV-a, pa se PDV ne dodaje.',
    },
    words: 'price cena cene pricing cost kosta koliko how much quote ponuda budget budzet eur evro vat pdv included ukljucen uracunat charge charged upit request cenovnik',
    link: 'prices',
  },
  {
    id: 'billing',
    q: { en: 'Do you charge by the hour or per project?', sr: 'Naplaćujete po satu ili po projektu?' },
    a: {
      en: 'Both, depending on the work. Each specialist works with us as a consultant under contract, billed hourly or per project; photography can also be billed per product or per session. For a larger software project we can work longer, as part of your team, and we agree the form of the contract on the call. The quote says which applies.',
      sr: 'I jedno i drugo, zavisno od posla. Svaki specijalista sa nama radi kao konsultant po ugovoru, a posao naplaćujemo po satu ili po projektu; fotografiju možemo i po proizvodu ili po snimanju. Za veći softverski projekat možemo da radimo i duže, kao deo vašeg tima, a oblik ugovora dogovaramo na razgovoru. U ponudi piše šta važi.',
    },
    words: 'hour sat satnica hourly project projekat per po billing naplata contract ugovor consultant konsultant employ employment hire zaposlite zaposlimo zaposlenje',
    link: 'team',
  },
  {
    id: 'timeline',
    q: { en: 'How long does a project take?', sr: 'Koliko traje projekat?' },
    a: {
      en: 'It depends on the scope, so we do not promise dates in advance. The timeline is agreed in the written scope after the first call.',
      sr: 'Zavisi od obima, pa rokove ne obećavamo unapred. Rok se dogovara u pisanom obimu posla posle prvog razgovora.',
    },
    words: 'how long koliko traje trajanje rok rokovi deadline timeline brzo week weeks nedelja nedelje nedelju month months mesec meseci',
  },
  {
    id: 'website-or-ai',
    q: { en: 'Can I get just a website, without AI?', sr: 'Mogu li samo sajt, bez AI-ja?' },
    a: {
      en: 'Yes. AI is an option, not a requirement. Many clients only need a website or an app; others add an AI assistant, automation or a connection to their existing systems. On the call we recommend what fits.',
      sr: 'Da. AI je opcija, ne obaveza. Mnogim klijentima treba samo sajt ili aplikacija; drugi dodaju AI asistenta, automatizaciju ili povezivanje sa postojećim sistemima. Na razgovoru predlažemo šta odgovara.',
    },
    words: 'only samo website sajt without bez ai optional opcija need treba',
    link: 'services/software-engineering/websites',
  },
  {
    id: 'ai-where',
    q: { en: 'Where does the AI run?', sr: 'Gde radi AI?' },
    a: {
      en: 'We pick one of three options per project. A cloud AI provider’s API is the fastest to start, and you pay per use. An open model on your own server or computer keeps the data inside your company. Or we run it on GPUs we rent and manage for you, when you need more power but do not want to buy hardware.',
      sr: 'Za svaki projekat biramo jednu od tri opcije. API nekog AI provajdera u cloudu je najbrži za početak, a plaća se po korišćenju. Otvoreni model na vašem serveru ili računaru znači da podaci ne izlaze iz firme. Ili ga pokrećemo na GPU kapacitetima koje iznajmljujemo i održavamo za vas, kad vam treba više snage, a ne želite da kupujete hardver.',
    },
    words: 'ai where gde run radi cloud api local lokalno lokalni server gpu grafick graficke karte hosting model llm open otvoreni',
    link: 'services/software-engineering/ai-infrastructure',
  },
  {
    id: 'ai-local',
    q: { en: 'Can AI run on our own computers?', sr: 'Može li AI da radi na našim računarima?' },
    a: {
      en: 'Yes. We can set up an open AI model on your own server or workstation, connected to your systems. Your data stays with you and you do not pay an AI provider per use. The downside is the hardware cost, and the largest models need strong GPUs.',
      sr: 'Može. Možemo da postavimo otvoreni AI model na vaš server ili radnu stanicu, povezan sa vašim sistemima. Podaci ostaju kod vas i ne plaćate AI provajdera po korišćenju. Mana je trošak hardvera, a najveći modeli traže jake GPU-ove.',
    },
    words: 'local lokalno lokalni on-premise self-hosted own nas nasi racunar racunari computer server offline private privatno privatni',
    link: 'services/software-engineering/ai-infrastructure',
  },
  {
    id: 'gpu',
    q: { en: 'Do you rent GPUs for AI?', sr: 'Da li iznajmljujete grafičke kartice za AI?' },
    a: {
      en: 'Yes. If your AI system needs more computing power than your own hardware has, we can run it on GPU capacity we rent and manage, connected to your system. You pay for what you use, with a monthly spending limit you set, plus our setup and support as quoted. The engineer agrees the details with you on a short call.',
      sr: 'Da. Ako vašem AI sistemu treba više snage nego što vaš hardver ima, možemo da ga pokrećemo na GPU kapacitetima koje iznajmljujemo i održavamo, povezanim sa vašim sistemom. Plaćate koliko koristite, uz mesečni limit potrošnje koji vi postavite, plus naše postavljanje i podršku prema ponudi. Detalje inženjer dogovara sa vama na kratkom razgovoru.',
    },
    words: 'gpu gpus grafick graficke kartice karte graphics card rent iznajmljivanje iznajmljujete najam compute snaga power nvidia limit potrosnja spending usage koristite',
    link: 'services/software-engineering/ai-infrastructure',
  },
  {
    id: 'integrations',
    q: { en: 'Can you connect our existing systems?', sr: 'Možete li da povežete naše postojeće sisteme?' },
    a: {
      en: 'Yes. We connect systems through their APIs and file formats: ERP (Odoo, SAP or another), accounting, the bank, distributors, carriers, HR, web shop, CRM, email. Data then moves on its own and nobody copies it by hand. Where AI reads a document, a person approves before anything is written into your system. Our ERP work so far is with Odoo. With SAP and other systems we work through the APIs the vendor documents, and on the first call we say plainly what is possible. There we also list the systems you have and what should connect to what.',
      sr: 'Da. Sisteme povezujemo preko njihovih API-ja i formata: ERP (Odoo, SAP ili drugi), knjigovodstvo, banka, distributeri, prevoznici, HR, onlajn prodavnica, CRM, imejl. Tako podaci idu sami i niko ih ne prepisuje ručno. Tamo gde AI čita dokument, čovek odobrava pre nego što se išta upiše u vaš sistem. Sa ERP-om smo do sada radili na Odoo-u. Sa SAP-om i drugim sistemima radimo preko API-ja koje proizvođač dokumentuje, i na prvom razgovoru jasno kažemo šta je moguće. Tada i popišemo koje sisteme imate i šta sa čim treba da se poveže.',
    },
    words: 'connect povezati povezivanje integration integracija integrate api apis crm erp sap odoo accounting knjigovodstvo banka bank izvod izvodi statement distributer distributeri distributor distributors prevoznik prevoznici carrier carriers logistika logistics hr zarade payroll edi sef shop prodavnica calendar kalendar email sistem systems copy copying prepisivanje prepisujemo prepisujuci rucno manually',
    link: 'services/software-engineering/ai-infrastructure',
  },
  {
    // The same two sentences as in "integrations" above. Asked on its own ("Do you work with SAP?"), SAP is a word
    // four entries share, so without this entry the assistant could only ask which of them was meant.
    id: 'sap',
    q: { en: 'Do you work with SAP?', sr: 'Da li radite sa SAP-om?' },
    a: {
      en: 'Our ERP work so far is with Odoo. With SAP and other systems we work through the APIs the vendor documents, and on the first call we say plainly what is possible.',
      sr: 'Sa ERP-om smo do sada radili na Odoo-u. Sa SAP-om i drugim sistemima radimo preko API-ja koje proizvođač dokumentuje, i na prvom razgovoru jasno kažemo šta je moguće.',
    },
    words: 'sap s4hana hana abap',
    link: 'services/software-engineering/ai-infrastructure',
  },
  {
    id: 'phone-ai',
    q: { en: 'Can AI answer our phone calls?', sr: 'Može li AI da se javlja na naše pozive?' },
    a: {
      en: 'Yes. An AI phone assistant can answer calls in Serbian or English, talk with callers from your approved information, book appointments, and send you a transcript and summary of every call. Anything it should not handle goes to a person.',
      sr: 'Može. AI telefonski asistent se javlja na pozive na srpskom ili engleskom, razgovara sa pozivaocima na osnovu informacija koje ste odobrili, zakazuje termine i šalje vam transkript i rezime svakog poziva. Sve što ne treba da rešava prepušta čoveku.',
    },
    words: 'phone telefon call calls poziv pozivi answer javlja voice glas transcript transkript receptionist recepcija sekretarica',
    link: 'work/phone-assistant',
  },
  {
    id: 'payments',
    q: { en: 'Can you set up online card payments?', sr: 'Možete li da podesite plaćanje karticama onlajn?' },
    a: {
      en: 'Yes, for customers in Serbia, Europe and the US. In Serbia that is usually a bank’s e-commerce service or a licensed payment institution, plus IPS QR instant payments. Abroad, it depends on where your company is registered. We set up checkout, refunds and records, and the money goes to your business account.',
      sr: 'Možemo, za kupce u Srbiji, Evropi i SAD. U Srbiji je to obično e-commerce usluga banke ili licencirana platna institucija, uz IPS QR instant plaćanje. Za inostranstvo zavisi od toga gde je firma registrovana. Podešavamo naplatu, povraćaje i evidenciju, a novac ide na račun firme.',
    },
    words: 'payment payments placanje placanja kartica kartice card cards online onlajn naplata checkout stripe paypal ips qr web shop prodavnica',
    link: 'services/software-engineering/online-payments',
  },
  {
    id: 'individuals',
    q: { en: 'Do you work with individuals, not only businesses?', sr: 'Da li radite i sa pojedincima, ne samo sa firmama?' },
    a: {
      en: 'Yes. For individuals we build apps and personal websites, set up personal AI on your own computer and teach AI tools 1:1, secure your accounts and photos, build a personal brand, launch creator channels, edit films from your own footage, restore old photos and shoot portraits. On the Services page, choose “For individuals”.',
      sr: 'Da. Za pojedince pravimo aplikacije i lične sajtove, podešavamo lični AI na vašem računaru i učimo vas AI alatima 1 na 1, štitimo vaše naloge i fotografije, pravimo lični brend, pokrećemo kanale za kreatore, montiramo filmove od vaših snimaka, restauriramo stare fotografije i snimamo portrete. Na stranici Usluge izaberite „Za pojedince“.',
    },
    words: 'individual individuals pojedinac pojedinci licno licni privatno person personal me mene za mene fizicko lice',
    link: 'services',
  },
  {
    id: 'trainers',
    q: { en: 'I am a personal trainer or coach. What can you build for me?', sr: 'Ja sam lični trener ili kouč. Šta možete da napravite za mene?' },
    a: {
      en: 'If the usual apps do not fit how you work, we build your own. Your clients get an app on their phones with plans and progress. You get online booking, memberships and payments by card or crypto. AI can draft a plan from a client’s goals, and you check it.',
      sr: 'Ako vam gotove aplikacije ne odgovaraju, napravićemo vašu. Klijenti dobijaju aplikaciju na telefonu sa planovima i napretkom. Vi dobijate onlajn zakazivanje, članarine i naplatu karticom ili kriptovalutama. AI može da sastavi plan prema ciljevima klijenta, a vi ga proverite.',
    },
    words: 'trener trainer personal coach kouc fitness teretana gym nutricionista instruktor tutor klijenti clients plan treninga',
    link: 'services/software-engineering/apps',
  },
  {
    id: 'computer-help',
    q: { en: 'Can you help with my computer?', sr: 'Možete li da mi pomognete oko računara?' },
    a: {
      en: 'Yes. IT consulting covers anything around computers: a slow or broken computer, new equipment, Linux or Windows, a home or office network, backups and privacy. The first call, up to an hour, is free, and the engineer tells you what it will take.',
      sr: 'Da. IT konsalting obuhvata sve oko računara: spor ili pokvaren računar, novu opremu, Linux ili Windows, kućnu ili kancelarijsku mrežu, rezervne kopije i privatnost. Prvi razgovor do sat vremena je besplatan, a inženjer vam kaže šta je potrebno.',
    },
    words: 'racunar računar kompjuter computer laptop pc hardver hardware softver software popravka repair spor slow ne radi broken mreza mreža wifi network backup linux windows instalacija install pomoc pomoć help it',
    link: 'services/software-engineering/it-consulting',
  },
  {
    id: 'privacy-help',
    q: { en: 'Can you help me protect my privacy?', sr: 'Možete li da mi pomognete oko privatnosti?' },
    a: {
      en: 'Yes. We help you choose a phone and apps, and set up encrypted messages, email and a VPN together with you. The first call is free.',
      sr: 'Da. Pomažemo vam da izaberete telefon i aplikacije i zajedno sa vama podešavamo šifrovane poruke, poštu i VPN. Prvi razgovor je besplatan.',
    },
    words: 'privatan privatnost privacy telefon phone android poruke messages sifrovane šifrovane encrypted signal proton',
    link: 'services/software-engineering/privacy-setup',
  },
  {
    id: 'blog',
    q: { en: 'Do you have a blog or guides?', sr: 'Imate li blog ili vodiče?' },
    a: {
      en: 'Yes. Boris, the founder, writes about software budgets, online payments, AI at work and digital privacy on his blog.',
      sr: 'Da. Boris, osnivač, na svom blogu piše o budžetu za softver, onlajn naplati, AI-ju u svakodnevnom radu i digitalnoj privatnosti.',
    },
    words: 'blog clanak članak clanci članci tekstovi article articles vodic vodič guide naucim naučim learn ucenje učenje edukacija education boris portfolio',
    blog: 'blog',
  },
  {
    id: 'vpn-sim',
    q: { en: 'Can you set up a VPN or an eSIM for me?', sr: 'Možete li da mi podesite VPN ili eSIM?' },
    a: {
      en: 'Yes. We work with Proton VPN, Mullvad VPN and eSIM or second-number packages. On a short call the engineer agrees with you which one fits.',
      sr: 'Da. Koristimo Proton VPN, Mullvad VPN i pakete za eSIM ili drugi broj. Šta vam odgovara, inženjer dogovara sa vama na kratkom razgovoru.',
    },
    words: 'vpn mullvad proton protonvpn esim e-sim sim kartica broj drugi second number privremeni temp temporary putovanje travel roaming privatnost privacy',
    link: 'services/software-engineering/digital-safety',
  },
  {
    id: 'mobile-apps',
    q: { en: 'Do you build iPhone and Android apps?', sr: 'Da li pravite aplikacije za iPhone i Android?' },
    a: {
      en: 'Yes, both kinds. Web apps (PWA) install on the home screen like a normal app and are quicker to launch. Native apps go on the App Store and Google Play. We suggest one on the first call.',
      sr: 'Pravimo obe vrste. Web aplikacije (PWA) se instaliraju na početni ekran kao obična aplikacija i brže se puštaju u rad. Nativne aplikacije objavljujemo na App Store-u i Google Play-u. Na prvom razgovoru predložimo šta vam više odgovara.',
    },
    words: 'iphone ios android mobile mobilna mobilne app aplikacija store play pwa pocetni ekran home screen',
    link: 'services/software-engineering/apps',
  },
  {
    id: 'crypto',
    q: { en: 'Can our customers pay in crypto?', sr: 'Mogu li naši kupci da plaćaju kriptovalutama?' },
    a: {
      en: 'Yes. We can add Bitcoin, Monero, stablecoins and other coins at checkout, through a crypto payment processor or a payment server on your own infrastructure. You choose whether to keep the crypto or convert it to money in your account through a licensed provider. Tax, accounting and licensing are confirmed with your accountant or lawyer before going live.',
      sr: 'Mogu. U naplatu možemo da dodamo Bitcoin, Monero, stablecoine i druge kriptovalute, preko procesora za kripto plaćanje ili servera za naplatu na vašoj infrastrukturi. Vi birate da li kriptovalute zadržavate ili ih preko licenciranog provajdera pretvarate u novac na računu. Porezi, knjigovodstvo i dozvole proveravaju se sa vašim knjigovođom ili pravnikom pre puštanja u rad.',
    },
    words: 'crypto kripto kriptovalute cryptocurrency bitcoin bitkoin btc monero xmr usdt usdc stablecoin ethereum eth wallet novcanik btcpay',
    link: 'services/software-engineering/online-payments',
  },
  {
    id: 'not-sure',
    q: { en: 'I do not know what I need', sr: 'Ne znam šta mi treba' },
    a: {
      en: 'That is normal. Describe what is costing you time, money or customers in the “Describe any problem” demo, and you will see two or three ways to solve it. Or book a call and we will work it out together.',
      sr: 'To je normalno. U demou „Opišite bilo koji problem“ opišite šta vas košta vremena, novca ili klijenata i videćete dva ili tri načina da se to reši. Ili zakažite razgovor, pa ćemo zajedno.',
    },
    words: 'not sure nisam siguran ne znam dont know idea ideja help pomoc need treba where start odakle',
    link: 'work/any-problem',
  },
  {
    id: 'data',
    q: { en: 'What happens to our data?', sr: 'Šta se dešava sa našim podacima?' },
    a: {
      en: 'Your data is used only for your project, and how it is handled is written into the agreement. If an AI service processes it, we tell you which one and where; if data must not leave your company, we can run the AI locally.',
      sr: 'Vaši podaci se koriste samo za vaš projekat, a u ugovoru piše kako se njima rukuje. Ako ih obrađuje AI servis, kažemo vam koji i gde; ako podaci ne smeju da izađu iz firme, AI možemo da pokrenemo lokalno.',
    },
    words: 'data podaci privacy privatnost gdpr security bezbednost sigurnost confidential poverljivo safe bezbedna bezbedno idea ideja',
    link: 'privacy',
  },
  {
    id: 'support',
    q: { en: 'Do you maintain what you build?', sr: 'Da li održavate ono što napravite?' },
    a: {
      en: 'If you want, through a support plan agreed separately. Otherwise we hand over the work with documentation so your team or another provider can take it on.',
      sr: 'Ako želite, kroz posebno dogovoreno održavanje. U suprotnom predajemo posao sa dokumentacijom, da ga preuzme vaš tim ili drugi izvođač.',
    },
    words: 'support podrska maintenance odrzavanje update azuriranje after posle hosting fix',
  },
  {
    id: 'where',
    q: { en: 'Where are you based?', sr: 'Gde se nalazite?' },
    a: {
      en: 'In Serbia. We work remotely in English and Serbian with clients anywhere; photography shoots are in Serbia, and travel elsewhere is by agreement.',
      sr: 'U Srbiji. Radimo na daljinu, na engleskom i srpskom, sa klijentima bilo gde; fotografisanje je u Srbiji, a putovanja van nje po dogovoru.',
    },
    words: 'where gde based location lokacija serbia srbija belgrade beograd remote daljinu abroad inostranstvo usa europe evropa office kancelarija kancelariju visit posetim dodjem address adresa sediste',
    link: 'contact',
  },
  {
    id: 'languages',
    q: { en: 'Which languages do you work in?', sr: 'Na kojim jezicima radite?' },
    a: {
      en: 'English and Serbian. Websites and AI assistants can be built in other languages on request.',
      sr: 'Na engleskom i srpskom. Sajtovi i AI asistenti mogu da se urade i na drugim jezicima, po dogovoru.',
    },
    words: 'language jezik jezici english engleski serbian srpski german nemacki',
  },
  {
    id: 'not-offered',
    q: { en: 'What do you not do?', sr: 'Šta ne radite?' },
    a: {
      en: 'At launch we do not offer marketing or ad management, and for video we edit footage you supply rather than filming it. If you need something outside our services, we say so on the call.',
      sr: 'Na početku ne nudimo marketing ni vođenje oglasa, a kod videa montiramo materijal koji pošaljete, ne snimamo. Ako vam treba nešto van naših usluga, reći ćemo vam to na razgovoru.',
    },
    words: 'marketing ads oglasi seo social drustvene mreze filming snimanje film shoot video camera kamera',
  },
  {
    id: 'demos',
    q: { en: 'What are the demos on this site?', sr: 'Šta su demoi na ovom sajtu?' },
    a: {
      en: 'Under “Our work” you describe an idea, and the specialist for that area drafts a concept with the help of AI and presents it on the first call. It can be an app, an automation, a phone assistant, a brand direction, a homepage, a video plan or a photo shoot plan. Each one also says what AI can do there and what the specialist does.',
      sr: 'U „Radovima“ opišete ideju, a specijalista za tu oblast uz pomoć AI-ja pravi nacrt i predstavlja ga na prvom razgovoru. To može biti aplikacija, automatizacija, telefonski asistent, pravac brenda, početna stranica, plan videa ili fotografisanja. Uz svaki piše šta tu može AI, a šta radi specijalista.',
    },
    words: 'demo demoi example primer try probati portfolio radovi work projects projekti',
    link: 'work',
  },
  {
    id: 'this-assistant',
    q: { en: 'How does this assistant work?', sr: 'Kako radi ovaj asistent?' },
    a: {
      en: 'I search the studio’s own knowledge base (services, prices, team and the answers on this site) and reply only from it. I can also point you to a page of the site. When I am not sure, an AI model may word the answer from those same texts and name a page or a service of ours; it adds no facts of its own. We can build the same kind of assistant for your business, using your own information.',
      sr: 'Pretražujem bazu znanja studija (usluge, cene, tim i odgovore sa ovog sajta) i odgovaram samo iz nje. Mogu i da vas uputim na stranicu sajta. Kada nisam siguran, AI model može da sastavi odgovor iz tih istih tekstova i da navede neku našu stranicu ili uslugu, a ne dodaje svoje podatke. Isti takav asistent možemo da napravimo i za vaš posao, od vaših informacija.',
    },
    words: 'assistant asistent bot how kako works radi you ti ai model knowledge znanje',
    link: 'services/software-engineering/chatbots',
  },
  {
    // The owner's decision of 24 Dec 2026 (docs/PAYMENTS.md): bank transfer and crypto.
    id: 'paying-us',
    q: { en: 'How do I pay you?', sr: 'Kako se plaća?' },
    a: {
      en: 'We send an invoice with a payment link. You pay by bank transfer to the company account, in dinars or from abroad, or in crypto. We are not registered for VAT, so no VAT is added.',
      sr: 'Šaljemo fakturu sa linkom za plaćanje. Plaća se uplatom na račun firme, u dinarima ili iz inostranstva, ili kriptovalutama. Nismo u sistemu PDV-a, pa se PDV ne dodaje.',
    },
    words: 'pay paying placam platim platiti uplata uplatiti racun transfer wire bank banka faktura invoice nacin placanja payment method methods',
    link: 'prices',
  },
  {
    id: 'contact',
    q: { en: 'How can I contact you?', sr: 'Kako da vas kontaktiram?' },
    a: {
      en: 'Book a free call, send a message through the contact page, or write to the email address shown there. We are also on Discord and LinkedIn, and the links are on the same page. No phone number is listed on the site.',
      sr: 'Zakažite besplatan razgovor, pošaljite poruku preko stranice za kontakt ili pišite na imejl adresu koja je tamo navedena. Tu smo i na Discordu i LinkedInu, a linkovi su na istoj stranici. Broj telefona nije naveden na sajtu.',
    },
    words: 'contact kontakt email mejl imejl phone telefon broj number reach javiti message poruka discord linkedin',
    link: 'contact',
  },
  {
    // Owner, 26 Dec 2026: working hours are flexible and the studio replies within 48 hours.
    id: 'hours',
    // The Serbian question avoids "vreme", which is also the weather.
    q: { en: 'What are your working hours?', sr: 'Kada radite?' },
    a: {
      en: 'Our working hours are flexible, so we have no fixed opening times. Write to us whenever it suits you through the contact page and we reply within 48 hours. You can also book a free call at a time that suits you.',
      sr: 'Radno vreme nam je fleksibilno, pa nemamo fiksne sate. Pišite nam kad vam odgovara preko stranice za kontakt i odgovaramo u roku od 48 sati. Možete i da zakažete besplatan razgovor u terminu koji vam odgovara.',
    },
    words: 'hours working opening radno weekend weekends vikend vikendom holiday holidays praznik praznikom',
    link: 'contact',
  },
  {
    // Owner, 26 Dec 2026: the reply time is 48 hours.
    id: 'reply-time',
    q: { en: 'How quickly do you reply?', sr: 'Koliko brzo odgovarate?' },
    a: {
      en: 'We reply within 48 hours, by email. Write to us through the contact page, or book a free call and pick the time yourself.',
      sr: 'Odgovaramo u roku od 48 sati, imejlom. Pišite nam preko stranice za kontakt, ili zakažite besplatan razgovor i sami izaberite termin.',
    },
    words: 'reply replies respond response answer quickly soon expect wait until odgovor odgovarate odgovorite odgovara javite javljate brzo očekujem čekam čeka rok poruku poruka',
    link: 'contact',
  },
  {
    // Owner, 28 Dec 2026: the studio signs a confidentiality agreement on request, also before the first call, and accepts the client's own form.
    id: 'nda',
    q: { en: 'Do you sign a confidentiality agreement (NDA)?', sr: 'Da li potpisujete ugovor o poverljivosti (NDA)?' },
    a: {
      en: 'Yes. We sign a confidentiality agreement (NDA) when you ask for one, also before the first call if you need to show us confidential data. Your own form is fine. Say so when you book the call or through the contact page.',
      sr: 'Da. Ugovor o poverljivosti (NDA) potpisujemo kada ga zatražite, i pre prvog razgovora ako treba da nam pokažete poverljive podatke. Može i vaš obrazac. Napišite to kada zakazujete razgovor ili preko stranice za kontakt.',
    },
    words: 'nda non-disclosure nondisclosure disclosure confidentiality secrecy secret sign signing potpisati potpisujete potpisete potpis poverljivosti tajnost tajna tajni cuvanju',
    link: 'contact',
  },
  {
    // Owner, 28 Dec 2026: work goes in phases with a written scope; after a phase the client can stop, pays for that phase and keeps what was done in it.
    id: 'not-satisfied',
    // The questions avoid "not", "after" and "posle": as words of the title they pulled in unrelated questions ("will you not disappear after the project?").
    q: { en: 'What if we are unhappy with the first phase?', sr: 'Šta ako nismo zadovoljni prvom fazom?' },
    a: {
      en: 'We work in phases, each with its own written scope. If you are not happy after a phase, you can stop there: you pay for that phase and keep everything done in it, including the code and the documentation.',
      sr: 'Radimo po fazama, a svaka ima svoj pisani obim posla. Ako posle neke faze niste zadovoljni, možete tu da stanete: plaćate tu fazu i zadržavate sve što je u njoj urađeno, uključujući kod i dokumentaciju.',
    },
    words: 'happy unhappy satisfied dissatisfied unsatisfied stop quit cancel leave walk away phase phases stage zadovoljni nezadovoljni zadovoljan nezadovoljan zadovoljstvo stati stanemo prekinuti prekinemo prekid odustati odustanemo otkazati raskid raskinuti faza faze fazama',
    link: 'book',
  },
  {
    // Owner, 28 Dec 2026: a short written update once a week, and a live showing of the result at the end of each phase.
    id: 'progress',
    // "Report" is left out of the English question and the search words, and "weekly" out of the search words in both languages: with them, a request for a weekly sales report got this answer.
    q: { en: 'How do you keep us updated on progress?', sr: 'Kako nas izveštavate o napretku?' },
    a: {
      en: 'Once a week you get a short written update: what was done, what comes next and what we are waiting for from you. At the end of each phase we show you the result live.',
      sr: 'Jednom nedeljno dobijate kratak pisani pregled: šta je urađeno, šta sledi i šta čekamo od vas. Na kraju svake faze uživo vam pokazujemo šta je urađeno.',
    },
    words: 'progress update updates updated status informed track tracking follow napredak napretku napredovanje izvestaj izvestaji izvestavate izvestavanje obavestavate obavestenje status pratimo pracenje pratiti',
    link: 'book',
  },
  {
    // Owner, 28 Dec 2026: put together only from what the site already says (the first call, how technology is chosen, working with the client's business, the handover, the wider circle).
    id: 'why-us',
    // "Agency" is only in the question, not in the search words: with both, "Do you work for agencies?" got this answer.
    q: { en: 'Why you instead of a bigger agency?', sr: 'Zašto vi, a ne veća agencija?' },
    a: {
      en: 'With us you talk to the specialist who does the work, with no one in between. We start from your business problem and choose the technology that fits it. Our engineers work with your business, and on a larger project as part of your team. Software is handed over with its source code and documentation, so your team or another provider can continue the work. When a project needs more people, a wider circle of developers joins.',
      sr: 'Kod nas razgovarate sa specijalistom koji radi posao, bez posrednika. Polazimo od vašeg poslovnog problema i biramo tehnologiju koja mu odgovara. Naši inženjeri rade sa vašom firmom, a na većem projektu i kao deo vašeg tima. Softver predajemo sa izvornim kodom i dokumentacijom, pa posao može da preuzme vaš tim ili drugi izvođač. Kada projekat traži više ljudi, uključuje se i širi krug programera.',
    },
    words: 'why choose pick hire bigger larger big instead rather different difference advantage better zasto izabrati izaberemo odabrati angazovati veca vece veliku velika umesto razlika razlikujete prednost prednosti bolji',
    link: 'about',
  },
];

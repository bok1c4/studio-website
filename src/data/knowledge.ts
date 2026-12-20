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
}

export const knowledge: KnowledgeEntry[] = [
  {
    id: 'about',
    q: { en: 'Who are you?', sr: 'Ko ste vi?' },
    a: {
      en: 'A small digital and creative studio in Serbia. We do software and AI, design, video editing and photography. Each of these has its own specialist.',
      sr: 'Mali digitalni i kreativni studio iz Srbije. Radimo softver i AI, dizajn, montažu videa i fotografiju. Za svaku od tih oblasti imamo posebnog specijalistu.',
    },
    words: 'who about studio company firma ko ste o vama agencija agency',
    link: 'about',
  },
  {
    id: 'experience',
    q: { en: 'What have you worked on?', sr: 'Na čemu ste radili?' },
    a: {
      en: 'We are software engineers first. Our work includes custom Odoo modules for processes companies wanted to automate, migrations out of Excel sheets and older tools, and AI assistants that turn scattered data into files ready for import. We build with AI-assisted development, and most of the testing is automated. Our senior engineer brings 20+ years of programming experience, and a wider circle of developers steps in when a project needs it. We share references on a call.',
      sr: 'Pre svega smo softverski inženjeri. Radili smo Odoo module po meri za procese koje su firme htele da automatizuju, migracije iz Excel tabela i starijih alata, i AI asistente koji od razbacanih podataka prave fajlove spremne za uvoz. U razvoju koristimo AI, a testiranje je većim delom automatizovano. Naš senior inženjer ima preko 20 godina iskustva u programiranju, a širi krug programera uskače kada projekat to traži. Reference delimo na razgovoru.',
    },
    words: 'iskustvo experience reference references klijenti clients portfolio radili worked projekti projects odoo erp modul moduli module modules import uvoz excel tabele spreadsheets migracija migration automatizacija automation custom po meri proces procesi senior godina years tim team',
    link: 'about',
  },
  {
    id: 'tools-creative',
    q: { en: 'What tools and gear do you use for design, video and photos?', sr: 'Koje alate i opremu koristite za dizajn, video i fotografiju?' },
    a: {
      en: 'Design and branding in Adobe Photoshop, Illustrator and Figma; 3D in Blender. Video in Adobe Premiere Pro, After Effects and DaVinci Resolve. Our photographers shoot with their own professional cameras and lighting, and we rent higher-end gear when a shoot needs it.',
      sr: 'Dizajn i brending u Adobe Photoshop-u, Illustrator-u i Figmi; 3D u Blender-u. Video u Adobe Premiere Pro, After Effects i DaVinci Resolve. Naši fotografi snimaju sopstvenim profesionalnim aparatima i rasvetom, a bolju opremu iznajmljujemo kada snimanje to traži.',
    },
    words: 'alati tools oprema gear equipment adobe photoshop illustrator premiere after effects davinci resolve blender 3d figma aparat aparati kamera kamere camera cameras rasveta lighting iznajmljivanje rent rental objektiv lens softver program',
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
      en: 'A video call of up to an hour on Google Meet with the specialist for your project, to understand what you need and whether we are the right fit. It is free, you are not committing to anything, and you are welcome even if you just want to get to know us. The Meet link comes by email.',
      sr: 'Video razgovor do sat vremena preko Google Meet-a sa specijalistom za vaš projekat, da razumemo šta vam treba i da li smo pravi izbor. Besplatan je, ničim vas ne obavezuje, i dobrodošli ste i ako samo želite da nas upoznate. Link za Meet stiže imejlom.',
    },
    words: 'call razgovor poziv free besplatno meeting sastanak consultation konsultacija book zakazati termin video zoom google meet',
    link: 'book',
  },
  {
    id: 'pricing',
    q: { en: 'How does pricing work?', sr: 'Kako se formiraju cene?' },
    a: {
      en: 'Repeatable services have a “from” price in EUR, net of VAT. Bigger or less predictable work (apps, AI assistants, integrations) gets a quote after a call. Every price is confirmed in a written quote. Prices on this site are drafts until the studio confirms them.',
      sr: 'Usluge koje se ponavljaju imaju cenu „od“ u evrima, bez PDV-a. Za veće ili manje predvidive poslove (aplikacije, AI asistente, integracije) šaljemo ponudu posle razgovora. Svaka cena se potvrđuje u pisanoj ponudi. Cene na ovom sajtu su radne dok ih studio ne potvrdi.',
    },
    words: 'price cena cene pricing cost kosta koliko how much quote ponuda budget budzet eur evro vat pdv',
    link: 'services',
  },
  {
    id: 'billing',
    q: { en: 'Do you charge by the hour or per project?', sr: 'Naplaćujete po satu ili po projektu?' },
    a: {
      en: 'Both, depending on the work. Each specialist works with us as a consultant under contract, billed hourly or per project; photography can also be billed per product or per session. The quote says which applies.',
      sr: 'Oboje, zavisno od posla. Svaki specijalista sa nama radi kao konsultant po ugovoru, uz naplatu po satu ili po projektu; fotografija može i po proizvodu ili po snimanju. U ponudi piše šta važi.',
    },
    words: 'hour sat satnica hourly project projekat per po billing naplata contract ugovor consultant konsultant',
    link: 'team',
  },
  {
    id: 'timeline',
    q: { en: 'How long does a project take?', sr: 'Koliko traje projekat?' },
    a: {
      en: 'It depends on the scope, so we do not promise dates up front. The timeline is agreed in the written scope after the first call.',
      sr: 'Zavisi od obima, pa rokove ne obećavamo unapred. Rok se dogovara u pisanom obimu posla posle prvog razgovora.',
    },
    words: 'how long koliko traje trajanje rok rokovi deadline timeline brzo weeks nedelja nedelje meseci months',
  },
  {
    id: 'website-or-ai',
    q: { en: 'Can I get just a website, without AI?', sr: 'Mogu li samo sajt, bez AI-ja?' },
    a: {
      en: 'Yes. AI is an option, not a requirement. Many clients only need a website or an app; others add an AI assistant, automation or a connection to their existing systems. We recommend what fits on the call.',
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
      sr: 'Za svaki projekat biramo jednu od tri opcije. API cloud AI provajdera je najbrži za početak, a plaća se po korišćenju. Otvoreni model na vašem serveru ili računaru znači da podaci ne izlaze iz firme. Ili ga pokrećemo na GPU kapacitetima koje iznajmljujemo i održavamo za vas, kad vam treba više snage, a ne želite da kupujete hardver.',
    },
    words: 'ai where gde run radi cloud api local lokalno lokalni server gpu grafick graficke karte hosting model llm open otvoreni',
    link: 'services/software-engineering/ai-infrastructure',
  },
  {
    id: 'ai-local',
    q: { en: 'Can AI run on our own computers?', sr: 'Može li AI da radi na našim računarima?' },
    a: {
      en: 'Yes. We can set up an open AI model on your own server or workstation, connected to your systems. Your data stays in-house and you pay no AI provider per use. The downside is the hardware cost, and the largest models need strong GPUs.',
      sr: 'Može. Možemo da postavimo otvoreni AI model na vaš server ili radnu stanicu, povezan sa vašim sistemima. Podaci ostaju kod vas i ne plaćate AI provajdera po korišćenju. Mana je trošak hardvera, a najveći modeli traže jake GPU-ove.',
    },
    words: 'local lokalno lokalni on-premise self-hosted own nas nasi racunar racunari computer server offline private privatno privatni',
    link: 'services/software-engineering/ai-infrastructure',
  },
  {
    id: 'gpu',
    q: { en: 'Do you rent GPUs for AI?', sr: 'Da li iznajmljujete grafičke kartice za AI?' },
    a: {
      en: 'Yes. If your AI system needs more computing power than your own hardware has, we can run it on GPU capacity we rent and manage, connected to your system. You pay for what you use, with a monthly spending limit you set, plus our setup and support as quoted. The engineer works out the details with you on a short call.',
      sr: 'Da. Ako vašem AI sistemu treba više snage nego što vaš hardver ima, možemo da ga pokrećemo na GPU kapacitetima koje iznajmljujemo i održavamo, povezanim sa vašim sistemom. Plaćate koliko koristite, uz mesečni limit potrošnje koji vi postavite, plus naše postavljanje i podršku prema ponudi. Detalje inženjer dogovara sa vama na kratkom razgovoru.',
    },
    words: 'gpu gpus grafick graficke kartice karte graphics card rent iznajmljivanje iznajmljujete najam compute snaga power nvidia limit potrosnja spending usage koristite',
    link: 'services/software-engineering/ai-infrastructure',
  },
  {
    id: 'integrations',
    q: { en: 'Can you connect our existing systems?', sr: 'Možete li da povežete naše postojeće sisteme?' },
    a: {
      en: 'Yes. We connect tools through their APIs: CRM, accounting, web shop, calendar, email, phone, spreadsheets. Data then moves on its own and nobody copies it by hand. On the call we list the systems you have and what should talk to what.',
      sr: 'Da. Alate povezujemo preko njihovih API-ja: CRM, knjigovodstvo, onlajn prodavnica, kalendar, imejl, telefon, tabele. Tako podaci idu sami i niko ih ne prepisuje ručno. Na razgovoru popišemo koje sisteme imate i šta sa čim treba da se poveže.',
    },
    words: 'connect povezati povezivanje integration integracija integrate api apis crm erp accounting knjigovodstvo shop prodavnica calendar kalendar email sistem systems',
    link: 'services/software-engineering/ai-infrastructure',
  },
  {
    id: 'phone-ai',
    q: { en: 'Can AI answer our phone calls?', sr: 'Može li AI da se javlja na naše pozive?' },
    a: {
      en: 'Yes. An AI phone assistant can answer calls in Serbian or English, talk with callers from your approved information, book appointments, and send you a transcript and summary of every call. Anything it should not handle goes to a person.',
      sr: 'Može. AI telefonski asistent se javlja na pozive na srpskom ili engleskom, razgovara sa pozivaocima na osnovu vaših odobrenih informacija, zakazuje termine i šalje vam transkript i rezime svakog poziva. Sve što ne treba da rešava prepušta čoveku.',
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
      sr: 'Da. Za pojedince pravimo aplikacije i lične sajtove, podešavamo lični AI na vašem računaru i učimo vas AI alatima 1 na 1, obezbeđujemo naloge i fotografije, pravimo lični brend, pokrećemo kanale za kreatore, montiramo filmove od vaših snimaka, restauriramo stare fotografije i snimamo portrete. Na stranici Usluge izaberite „Za pojedince“.',
    },
    words: 'individual individuals pojedinac pojedinci licno licni privatno person personal me mene za mene fizicko lice',
    link: 'services',
  },
  {
    id: 'trainers',
    q: { en: 'I am a personal trainer or coach. What can you build for me?', sr: 'Ja sam lični trener ili kouč. Šta možete da napravite za mene?' },
    a: {
      en: 'If the usual apps do not fit how you work, we build your own. Your clients get an app on their phones with plans and progress. You get online booking, memberships and payments by card or crypto. AI can draft a plan from a client’s goals, and you check it.',
      sr: 'Ako vam gotove aplikacije ne odgovaraju, napravićemo vašu. Klijenti dobijaju aplikaciju na telefonu sa planovima i napretkom. Vi dobijate onlajn zakazivanje, članarine i naplatu karticom ili kriptom. AI može da sastavi plan prema ciljevima klijenta, a vi ga proverite.',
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
    id: 'privacy-phone',
    q: { en: 'Can you set up a GrapheneOS phone?', sr: 'Možete li da mi podesite GrapheneOS telefon?' },
    a: {
      en: 'Yes. We help you choose a phone, install GrapheneOS and set up Proton, Tor and encrypted messaging, then show you how to use it. The first call is free.',
      sr: 'Da. Pomažemo vam da izaberete telefon, instaliramo GrapheneOS i podesimo Proton, Tor i šifrovane poruke, pa vam pokažemo kako se koristi. Prvi razgovor je besplatan.',
    },
    words: 'grapheneos graphene kripto telefon crypto phone privatan telefon private phone privatnost privacy pixel android tor proton anonimno anonymous',
    link: 'services/software-engineering/it-consulting',
  },
  {
    id: 'learn',
    q: { en: 'Where can I learn about privacy and anonymity?', sr: 'Gde mogu da naučim nešto o privatnosti i anonimnosti?' },
    a: {
      en: 'On the Privacy and anonymity page we explain GrapheneOS, Tor, Monero, your own node, hardware wallets and VPNs: what they are, why people use them and what to keep in mind. It is for educational purposes only.',
      sr: 'Na stranici Privatnost i anonimnost objašnjavamo GrapheneOS, Tor, Monero, sopstveni čvor, hardverske novčanike i VPN: šta su, zašto ih ljudi koriste i na šta da pazite. Samo je u obrazovne svrhe.',
    },
    words: 'mullvad kill switch killswitch qubes whonix virtuelne masine mašine virtual machines vm cold offline naucim naučim learn ucenje učenje edukacija education vodic vodič guide blog privatnost privacy anonimnost anonymity anoniman objasnjenje objašnjenje sta je šta je what is',
    link: 'learn',
  },
  {
    id: 'node',
    q: { en: 'Can you set up a Monero or Bitcoin node over Tor?', sr: 'Možete li da podesite Monero ili Bitcoin čvor preko Tor-a?' },
    a: {
      en: 'Yes. We set up your own Monero or Bitcoin node on Linux, reachable over Tor, plus a hardware wallet if you want one, and explain how it works. You keep the keys; we never hold crypto or keys and do not buy or sell crypto.',
      sr: 'Da. Podešavamo vaš sopstveni Monero ili Bitcoin čvor na Linux-u, dostupan preko Tor-a, i hardverski novčanik ako ga želite, pa objasnimo kako sve radi. Ključeve čuvate vi; mi nikada ne držimo kriptovalute ni ključeve i ne kupujemo i ne prodajemo kripto.',
    },
    words: 'monero xmr bitcoin btc cvor čvor node full node monerod tor onion linux unix novcanik novčanik wallet hardverski hardware ledger trezor sopstveni own',
    link: 'services/software-engineering/it-consulting',
  },
  {
    id: 'vpn-sim',
    q: { en: 'Can you set up a VPN or an eSIM for me?', sr: 'Možete li da mi podesite VPN ili eSIM?' },
    a: {
      en: 'Yes. We work with Proton VPN, Mullvad VPN and eSIM or second-number packages. Which one fits you, the engineer works out with you on a short call.',
      sr: 'Da. Radimo sa Proton VPN-om, Mullvad VPN-om i paketima za eSIM i drugi broj. Šta vam odgovara, inženjer dogovara sa vama na kratkom razgovoru.',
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
      sr: 'Mogu. Na naplatu možemo da dodamo Bitcoin, Monero, stablecoine i druge kriptovalute, preko procesora za kripto plaćanje ili servera za naplatu na vašoj infrastrukturi. Vi birate da li kriptovalute zadržavate ili ih preko licenciranog provajdera pretvarate u novac na računu. Porezi, knjigovodstvo i dozvole proveravaju se sa vašim knjigovođom ili pravnikom pre puštanja u rad.',
    },
    words: 'crypto kripto kriptovalute cryptocurrency bitcoin btc monero xmr usdt usdc stablecoin ethereum eth wallet novcanik btcpay',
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
      sr: 'Vaši podaci se koriste samo za vaš projekat, a način rukovanja upisuje se u ugovor. Ako ih obrađuje AI servis, kažemo vam koji i gde; ako podaci ne smeju da izađu iz firme, AI možemo da pokrenemo lokalno.',
    },
    words: 'data podaci privacy privatnost gdpr security bezbednost sigurnost confidential poverljivo nda',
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
    words: 'where gde based location lokacija serbia srbija belgrade beograd remote daljinu abroad inostranstvo usa europe evropa',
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
    words: 'marketing ads oglasi seo social drustvene mreze filming snimanje film shoot video camera kamera dont ne radite',
  },
  {
    id: 'demos',
    q: { en: 'What are the demos on this site?', sr: 'Šta su demoi na ovom sajtu?' },
    a: {
      en: 'Under “Our work” you describe an idea, and a developer drafts a concept with the help of AI and presents it on the first call. It can be an app, an automation, a phone assistant, a brand direction, a homepage, a video plan or a photo shoot plan. Each one also says what AI can do there and what the specialist does.',
      sr: 'U „Radovima“ opišete ideju, a developer uz pomoć AI-ja pravi nacrt i predstavlja ga na prvom razgovoru. To može biti aplikacija, automatizacija, telefonski asistent, pravac brenda, početna strana, plan videa ili fotografisanja. Uz svaki piše šta tu može AI, a šta radi specijalista.',
    },
    words: 'demo demoi example primer try probati portfolio radovi work projects projekti',
    link: 'work',
  },
  {
    id: 'this-assistant',
    q: { en: 'How does this assistant work?', sr: 'Kako radi ovaj asistent?' },
    a: {
      en: 'I search the studio’s own knowledge base (services, prices, team and the answers on this site) and reply only from it. No paid AI model is involved. We can build the same kind of assistant for your business, using your own information.',
      sr: 'Pretražujem bazu znanja studija (usluge, cene, tim i odgovore sa ovog sajta) i odgovaram samo iz nje. Ne koristim plaćeni AI model. Isti takav asistent možemo da napravimo i za vaš posao, od vaših informacija.',
    },
    words: 'assistant asistent bot chatbot how kako works radi you ti ai model knowledge znanje',
    link: 'services/software-engineering/chatbots',
  },
  {
    id: 'contact',
    q: { en: 'How can I contact you?', sr: 'Kako da vas kontaktiram?' },
    a: {
      en: 'Book a free call, or send a message through the contact page. Email and phone details will be published at launch.',
      sr: 'Zakažite besplatan razgovor ili pošaljite poruku preko stranice za kontakt. Imejl i telefon biće objavljeni na početku rada.',
    },
    words: 'contact kontakt email mejl imejl phone telefon broj number reach javiti message poruka',
    link: 'contact',
  },
];

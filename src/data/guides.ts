import type { Loc } from '../i18n';

/**
 * Problem-first guides for the demo pages. Before visitors write anything,
 * they pick what sounds like their situation; the choice fills the idea field
 * with a starting description they can edit, and points to another demo when
 * that one fits the problem better.
 *
 * Keyed by work item slug (src/data/work.ts).
 */
export interface Situation {
  label: Loc;
  /** Starting text put into the idea field. Ends where the visitor adds their own detail. */
  fill: Loc;
  /** Work slug of a demo that solves this better than the current one. */
  better?: string;
}
export interface GuideCategory {
  label: Loc;
  situations: Situation[];
}

export const guides: Record<string, GuideCategory[]> = {
  'any-problem': [
    {
      label: { en: 'We lose customers', sr: 'Gubimo klijente' },
      situations: [
        {
          label: { en: 'Nobody answers when customers call or write', sr: 'Niko ne stigne da odgovori kad klijenti zovu ili pišu' },
          fill: { en: 'We are a …. Customers call and write, and when we are busy nobody answers. ', sr: 'Mi smo …. Klijenti zovu i pišu, a kada smo zauzeti niko ne odgovori. ' },
        },
        {
          label: { en: 'People find us but do not buy or book', sr: 'Ljudi nas nađu, ali ne kupe i ne zakažu' },
          fill: { en: 'People visit our site or profile but few of them buy or book. We sell ', sr: 'Ljudi posete sajt ili profil, ali malo njih kupi ili zakaže. Prodajemo ' },
        },
        {
          label: { en: 'Customers want to pay online, or in crypto', sr: 'Kupci žele da plate onlajn ili kriptovalutama' },
          fill: { en: 'Our customers ask to pay by card or crypto, and today we only take ', sr: 'Kupci traže da plate karticom ili kriptovalutama, a mi danas primamo samo ' },
          better: 'online-payments',
        },
      ],
    },
    {
      label: { en: 'We lose time', sr: 'Gubimo vreme' },
      situations: [
        {
          label: { en: 'We type and copy the same things every day', sr: 'Svaki dan kucamo i prepisujemo iste stvari' },
          fill: { en: 'Every day someone spends hours copying … from … into …. ', sr: 'Svaki dan neko provede sate prepisujući … iz … u …. ' },
        },
        {
          label: { en: 'Everything is in spreadsheets, paper and chats', sr: 'Sve je u tabelama, na papiru i u porukama' },
          fill: { en: 'We run the business on spreadsheets, paper and group chats. The biggest mess is ', sr: 'Posao vodimo kroz tabele, papir i grupne poruke. Najveći haos je ' },
        },
        {
          label: { en: 'The team keeps asking the same questions', sr: 'Tim stalno postavlja ista pitanja' },
          fill: { en: 'New and existing staff keep asking about ', sr: 'Novi i postojeći zaposleni stalno pitaju o ' },
          better: 'knowledge-assistant',
        },
      ],
    },
    {
      label: { en: 'Our systems and data', sr: 'Naši sistemi i podaci' },
      situations: [
        {
          label: { en: 'Our tools are not connected', sr: 'Naši alati nisu povezani' },
          fill: { en: 'We use …, … and …, and none of them are connected. ', sr: 'Koristimo …, … i …, i nijedan nije povezan sa drugim. ' },
        },
        {
          label: { en: 'We want AI, but our data must stay with us', sr: 'Želimo AI, ali podaci moraju da ostanu kod nas' },
          fill: { en: 'We would like AI to help with …, but our data cannot go to outside services because ', sr: 'Želeli bismo da AI pomaže oko …, ali podaci ne smeju da idu spoljnim servisima jer ' },
          better: 'private-ai',
        },
        {
          label: { en: 'I cannot see how the business is doing', sr: 'Ne vidim kako posao ide' },
          fill: { en: 'To know how we are doing I have to ask people and open several files. I want to see ', sr: 'Da bismo znali kako posao ide, moramo da pitamo ljude i da otvaramo više fajlova. Želimo da vidimo ' },
        },
      ],
    },
  ],

  'online-payments': [
    {
      label: { en: 'Where we sell', sr: 'Gde prodajemo' },
      situations: [
        {
          label: { en: 'Only in Serbia, today cash on delivery or bank transfer', sr: 'Samo u Srbiji, danas pouzećem ili uplatnicom' },
          fill: { en: 'We sell … in Serbia. Customers pay cash on delivery or by bank transfer, and we want them to pay online by ', sr: 'Prodajemo … u Srbiji. Kupci plaćaju pouzećem ili uplatnicom, a želimo da plaćaju onlajn ' },
        },
        {
          label: { en: 'Serbia and abroad (EU, US)', sr: 'Srbija i inostranstvo (EU, SAD)' },
          fill: { en: 'We sell … to customers in Serbia and in …. Our company is registered in …. ', sr: 'Prodajemo … kupcima u Srbiji i u …. Firma nam je registrovana u …. ' },
        },
        {
          label: { en: 'Services or subscriptions, paid monthly', sr: 'Usluge ili pretplate, mesečno plaćanje' },
          fill: { en: 'We charge customers every month for … and today chase payments by hand. ', sr: 'Klijentima svakog meseca naplaćujemo … i danas ručno jurimo uplate. ' },
        },
      ],
    },
    {
      label: { en: 'Crypto', sr: 'Kriptovalute' },
      situations: [
        {
          label: { en: 'Customers ask to pay in Bitcoin, Monero or stablecoins', sr: 'Kupci traže da plate u Bitcoinu, Moneru ili stablecoinima' },
          fill: { en: 'Some customers want to pay in …. We would like to … the crypto we receive (keep it or convert it to money in our account). ', sr: 'Deo kupaca želi da plati u …. Primljene kriptovalute želimo da … (zadržimo ili pretvorimo u novac na računu). ' },
        },
      ],
    },
  ],

  'chat-assistant': [
    {
      label: { en: 'Messages pile up', sr: 'Poruke se gomilaju' },
      situations: [
        {
          label: { en: 'Same questions on Instagram, WhatsApp or Viber', sr: 'Ista pitanja na Instagramu, WhatsAppu ili Viberu' },
          fill: { en: 'We get a lot of messages on …, mostly asking about ', sr: 'Dobijamo mnogo poruka na …, najviše pitaju o ' },
        },
        {
          label: { en: 'Website visitors leave without asking', sr: 'Posetioci sajta odu, a ništa ne pitaju' },
          fill: { en: 'Visitors come to our website but leave without contacting us. They usually need to know ', sr: 'Posetioci dođu na sajt, ali odu a da nam se ne jave. Obično treba da saznaju ' },
        },
      ],
    },
    {
      label: { en: 'After-hours sales', sr: 'Prodaja van radnog vremena' },
      situations: [
        {
          label: { en: 'Orders and questions arrive at night', sr: 'Porudžbine i pitanja stižu noću' },
          fill: { en: 'Many questions and orders come in the evening and at night, and we answer only the next day. ', sr: 'Mnogo pitanja i porudžbina stiže uveče i noću, a mi odgovaramo tek sutradan. ' },
        },
      ],
    },
  ],

  'knowledge-assistant': [
    {
      label: { en: 'Repeated internal questions', sr: 'Interna pitanja koja se ponavljaju' },
      situations: [
        {
          label: { en: 'New people ask the same things for weeks', sr: 'Novi ljudi nedeljama pitaju iste stvari' },
          fill: { en: 'When someone new joins, they ask the same questions for weeks about ', sr: 'Kad neko novi dođe, nedeljama postavlja ista pitanja o ' },
        },
        {
          label: { en: 'Answers are spread across folders, email and chats', sr: 'Odgovori su rasuti po folderima, imejlu i porukama' },
          fill: { en: 'Our procedures and price lists are in … and nobody can find the latest version. ', sr: 'Procedure i cenovnici su nam u … i niko ne može da nađe najnoviju verziju. ' },
        },
      ],
    },
  ],

  'document-processing': [
    {
      label: { en: 'Which documents', sr: 'Koja dokumenta' },
      situations: [
        {
          label: { en: 'Supplier invoices', sr: 'Fakture dobavljača' },
          fill: { en: 'We receive about … supplier invoices a month as PDFs and scans, and type them into ', sr: 'Mesečno primamo oko … faktura dobavljača kao PDF fajlove i skenove i ukucavamo ih u ' },
        },
        {
          label: { en: 'Orders or forms from customers', sr: 'Porudžbenice ili obrasci od klijenata' },
          fill: { en: 'Customers send orders and forms by email in different formats, and we retype them into ', sr: 'Klijenti šalju porudžbenice i obrasce imejlom u različitim formatima, a mi ih prekucavamo u ' },
        },
        {
          label: { en: 'Contracts or CVs to sort and summarise', sr: 'Ugovori ili CV-jevi koje treba razvrstati i sažeti' },
          fill: { en: 'We go through many … by hand to find ', sr: 'Ručno prolazimo kroz mnogo … da bismo našli ' },
        },
      ],
    },
  ],

  'private-ai': [
    {
      label: { en: 'Where the AI should run', sr: 'Gde AI treba da radi' },
      situations: [
        {
          label: { en: 'Data must not leave the company', sr: 'Podaci ne smeju da izađu iz firme' },
          fill: { en: 'We want AI to help with …, but our data (for example: …) must stay on our own servers. ', sr: 'Želimo da AI pomaže oko …, ali podaci (na primer: …) moraju da ostanu na našim serverima. ' },
        },
        {
          label: { en: 'We need more power without buying hardware', sr: 'Treba nam više snage bez kupovine hardvera' },
          fill: { en: 'Our AI workload is … and we do not want to buy GPUs ourselves. ', sr: 'AI koristimo za … i ne želimo sami da kupujemo GPU-ove. ' },
        },
      ],
    },
    {
      label: { en: 'Connecting systems', sr: 'Povezivanje sistema' },
      situations: [
        {
          label: { en: 'Connect our CRM, accounting, shop and email', sr: 'Povezati CRM, knjigovodstvo, prodavnicu i imejl' },
          fill: { en: 'We use … for customers, … for accounting and … for sales. We want them connected so that ', sr: 'Koristimo … za klijente, … za knjigovodstvo i … za prodaju. Želimo da budu povezani tako da ' },
        },
      ],
    },
  ],

  'business-application': [
    {
      label: { en: 'Orders and customers', sr: 'Porudžbine i klijenti' },
      situations: [
        {
          label: { en: 'Orders come by phone or chat and are kept in a spreadsheet', sr: 'Porudžbine stižu telefonom ili porukom i vode se u tabeli' },
          fill: {
            en: 'We take orders by phone and messages and keep them in a spreadsheet. Things get lost or mixed up when it is busy. We would like one place where ',
            sr: 'Porudžbine primamo telefonom i porukama i vodimo ih u tabeli. Kada je gužva, nešto se izgubi ili pomeša. Želeli bismo jedno mesto gde ',
          },
        },
        {
          label: { en: 'Customers keep asking “where is my order?”', sr: 'Klijenti stalno pitaju „gde je moja porudžbina?“' },
          fill: {
            en: 'Customers call or write to ask about the status of their order, and we look it up by hand. We would like them to see it themselves, and ',
            sr: 'Klijenti zovu ili pišu da pitaju dokle je njihova porudžbina, a mi to tražimo ručno. Želeli bismo da sami vide status, i da ',
          },
        },
        {
          label: { en: 'We miss calls when we are busy', sr: 'Propuštamo pozive kad smo zauzeti' },
          fill: {
            en: 'We miss customer calls when we are busy, and some of them never call back. ',
            sr: 'Propuštamo pozive klijenata kada smo zauzeti, a neki se više ne jave. ',
          },
          better: 'phone-assistant',
        },
      ],
    },
    {
      label: { en: 'Team and field work', sr: 'Tim i rad na terenu' },
      situations: [
        {
          label: { en: 'Staff in the field report by phone or on paper', sr: 'Ljudi na terenu javljaju se telefonom ili na papiru' },
          fill: {
            en: 'Our people work on site and report jobs by phone or on paper. We lose photos, hours and materials used. We would like them to log from their phones ',
            sr: 'Naši ljudi rade na terenu i poslove javljaju telefonom ili na papiru. Gube se fotografije, sati i utrošen materijal. Želeli bismo da beleže sa telefona ',
          },
        },
        {
          label: { en: 'Scheduling shifts or jobs is a mess', sr: 'Raspored smena ili poslova je haos' },
          fill: {
            en: 'We plan shifts and jobs in group chats and a spreadsheet, and people miss changes. We would like a schedule where ',
            sr: 'Smene i poslove planiramo u grupnim porukama i tabeli, pa ljudi propuste izmene. Želeli bismo raspored u kom ',
          },
        },
      ],
    },
    {
      label: { en: 'Overview and numbers', sr: 'Pregled i brojke' },
      situations: [
        {
          label: { en: 'I cannot see how the business is doing without asking everyone', sr: 'Ne vidim kako posao ide dok ne pitam sve redom' },
          fill: {
            en: 'Our numbers are spread across several tools and spreadsheets. I would like one screen that shows ',
            sr: 'Naše brojke su razbacane po više alata i tabela. Želimo jedan ekran koji pokazuje ',
          },
        },
        {
          label: { en: 'Our tools are not connected', sr: 'Naši alati nisu povezani' },
          fill: {
            en: 'We use several tools (for example: …) and copy data between them by hand. ',
            sr: 'Koristimo više alata (na primer: …) i ručno prepisujemo podatke iz jednog u drugi. ',
          },
          better: 'workflow-automation',
        },
      ],
    },
  ],

  'workflow-automation': [
    {
      label: { en: 'Copying and typing', sr: 'Prepisivanje i kucanje' },
      situations: [
        {
          label: { en: 'Invoices or documents are typed in by hand', sr: 'Fakture ili dokumenta se ručno ukucavaju' },
          fill: {
            en: 'Invoices and documents arrive by email and someone types them into ',
            sr: 'Fakture i dokumenta stižu imejlom i neko ih ručno ukucava u ',
          },
        },
        {
          label: { en: 'The same data is entered in several places', sr: 'Isti podaci se unose na više mesta' },
          fill: {
            en: 'When we get a new customer or order, we enter the same details in several tools: ',
            sr: 'Kada dobijemo novog klijenta ili porudžbinu, iste podatke unosimo u više alata: ',
          },
        },
      ],
    },
    {
      label: { en: 'Enquiries and follow-up', sr: 'Upiti i praćenje' },
      situations: [
        {
          label: { en: 'Enquiries wait too long for an answer', sr: 'Upiti predugo čekaju odgovor' },
          fill: {
            en: 'Enquiries come in through the website, email and messages, and some wait a day or more. We would like each one to reach the right person with a summary, and ',
            sr: 'Upiti stižu preko sajta, imejla i poruka, i neki čekaju dan ili više. Želeli bismo da svaki stigne pravoj osobi uz kratak rezime, i da ',
          },
        },
        {
          label: { en: 'We forget to follow up with customers', sr: 'Zaboravljamo da se javimo klijentima' },
          fill: {
            en: 'After a quote or a visit we often forget to follow up. We would like reminders and messages to go out on their own when ',
            sr: 'Posle ponude ili posete često zaboravimo da se javimo. Želeli bismo da podsetnici i poruke idu sami kada ',
          },
        },
        {
          label: { en: 'Phone calls are not written down anywhere', sr: 'Telefonski pozivi se nigde ne zapisuju' },
          fill: {
            en: 'A lot is agreed on the phone and nothing is written down. ',
            sr: 'Mnogo toga se dogovori telefonom, a ništa se ne zapiše. ',
          },
          better: 'phone-assistant',
        },
      ],
    },
    {
      label: { en: 'Reports', sr: 'Izveštaji' },
      situations: [
        {
          label: { en: 'Weekly or monthly reports take hours', sr: 'Nedeljni ili mesečni izveštaji oduzimaju sate' },
          fill: {
            en: 'Every week someone spends hours collecting numbers from ',
            sr: 'Svake nedelje neko provede sate skupljajući brojke iz ',
          },
        },
      ],
    },
  ],

  'phone-assistant': [
    {
      label: { en: 'Missed calls', sr: 'Propušteni pozivi' },
      situations: [
        {
          label: { en: 'We are with customers and cannot answer', sr: 'Radimo sa klijentima i ne možemo da se javimo' },
          fill: {
            en: 'We are a … and miss calls while we are with customers. Most callers want to ',
            sr: 'Mi smo … i propuštamo pozive dok radimo sa klijentima. Većina pozivalaca želi da ',
          },
        },
        {
          label: { en: 'Calls come after hours or at night', sr: 'Pozivi stižu posle radnog vremena ili noću' },
          fill: {
            en: 'We get calls after hours and at night, some of them urgent. We would like the assistant to ',
            sr: 'Dobijamo pozive posle radnog vremena i noću, neke i hitne. Želeli bismo da asistent ',
          },
        },
      ],
    },
    {
      label: { en: 'Bookings and reservations', sr: 'Zakazivanje i rezervacije' },
      situations: [
        {
          label: { en: 'Most calls are to book, move or cancel', sr: 'Većina poziva je zakazivanje, pomeranje ili otkazivanje' },
          fill: {
            en: 'Most of our calls are people booking, moving or cancelling appointments. We keep the schedule in ',
            sr: 'Ljudi nas najčešće zovu da zakažu, pomere ili otkažu termin. Raspored vodimo u ',
          },
        },
        {
          label: { en: 'Table or room reservations at busy times', sr: 'Rezervacije stolova ili soba u gužvi' },
          fill: {
            en: 'At busy times we cannot answer all the reservation calls. A reservation needs ',
            sr: 'U gužvi ne stižemo da odgovorimo na pozive za rezervacije. Za rezervaciju nam treba ',
          },
        },
      ],
    },
    {
      label: { en: 'The same questions', sr: 'Uvek ista pitanja' },
      situations: [
        {
          label: { en: 'Prices, hours and location, all day long', sr: 'Ceo dan pitaju za cene, radno vreme i adresu' },
          fill: {
            en: 'We answer the same questions on the phone all day: ',
            sr: 'Ceo dan na telefonu odgovaramo na ista pitanja: ',
          },
        },
        {
          label: { en: 'We want a record of every call', sr: 'Želimo zapis svakog poziva' },
          fill: {
            en: 'We want every call written down and summarised, and sent to ',
            sr: 'Želimo da svaki poziv bude zapisan i sažet, i poslat na ',
          },
        },
      ],
    },
  ],

  'brand-identity': [
    {
      label: { en: 'Starting out', sr: 'Tek počinjemo' },
      situations: [
        {
          label: { en: 'New business, no logo yet', sr: 'Nova firma, još bez logotipa' },
          fill: { en: 'We are opening a … called …. It should feel ', sr: 'Otvaramo … pod imenom …. Treba da deluje ' },
        },
      ],
    },
    {
      label: { en: 'Changing', sr: 'Menjamo se' },
      situations: [
        {
          label: { en: 'Our look feels outdated', sr: 'Naš izgled deluje zastarelo' },
          fill: { en: 'Our business … has a logo that feels outdated. We want to keep … but look more ', sr: 'Naša firma … ima logo koji deluje zastarelo. Želimo da zadržimo …, ali da izgledamo ' },
        },
        {
          label: { en: 'Everything looks different everywhere', sr: 'Svuda izgledamo drugačije' },
          fill: { en: 'Our website, social media and printed material all look different. Our business is ', sr: 'Sajt, društvene mreže i štampani materijal izgledaju potpuno različito. Naš posao je ' },
        },
      ],
    },
  ],

  'website-design': [
    {
      label: { en: 'No site, or an old one', sr: 'Nemamo sajt ili je star' },
      situations: [
        {
          label: { en: 'People cannot find us online', sr: 'Ljudi ne mogu da nas nađu onlajn' },
          fill: { en: 'We are a … and have no website. Our customers are ', sr: 'Mi smo … i nemamo sajt. Naši klijenti su ' },
        },
        {
          label: { en: 'We have a site but nobody contacts us through it', sr: 'Imamo sajt, ali niko se ne javlja preko njega' },
          fill: { en: 'Our website exists but almost nobody books or writes through it. We want visitors to ', sr: 'Sajt postoji, ali skoro niko ne zakazuje niti piše preko njega. Želimo da posetioci ' },
        },
      ],
    },
    {
      label: { en: 'Selling or booking online', sr: 'Prodaja ili zakazivanje onlajn' },
      situations: [
        {
          label: { en: 'Customers should book or buy on the site', sr: 'Klijenti treba da zakazuju ili kupuju na sajtu' },
          fill: { en: 'We want customers to … directly on the website instead of calling. We sell ', sr: 'Želimo da klijenti … direktno na sajtu umesto da zovu. Prodajemo ' },
        },
      ],
    },
  ],

  'short-form-series': [
    {
      label: { en: 'We have footage', sr: 'Imamo snimke' },
      situations: [
        {
          label: { en: 'Phone clips nobody has time to edit', sr: 'Klipovi sa telefona koje niko ne stigne da montira' },
          fill: { en: 'We film short clips on a phone about … and nobody has time to edit them. We post on ', sr: 'Telefonom snimamo kratke klipove o … i niko ne stigne da ih montira. Objavljujemo na ' },
        },
        {
          label: { en: 'A long video to cut into short ones', sr: 'Dug video koji treba iseći na kratke' },
          fill: { en: 'We have a long video (podcast, talk, webinar) about … and want short clips from it for ', sr: 'Imamo dug video (podkast, predavanje, vebinar) o … i želimo da od njega napravimo kratke klipove za ' },
        },
      ],
    },
    {
      label: { en: 'We have an idea', sr: 'Imamo ideju' },
      situations: [
        {
          label: { en: 'I saw a reel I liked', sr: 'Video sam reel koji mi se dopao' },
          fill: { en: 'I liked a reel that …. We would like something similar for our ', sr: 'Dopao mi se reel u kom …. Želeli bismo nešto slično za naš ' },
        },
      ],
    },
  ],

  'product-photography': [
    {
      label: { en: 'Online shop', sr: 'Onlajn prodavnica' },
      situations: [
        {
          label: { en: 'Products on a clean background', sr: 'Proizvodi na čistoj pozadini' },
          fill: { en: 'We need photos of about … products for our online shop. They are ', sr: 'Trebaju nam fotografije za oko … proizvoda, za onlajn prodavnicu. Proizvodi su ' },
        },
      ],
    },
    {
      label: { en: 'Social media and ads', sr: 'Društvene mreže i oglasi' },
      situations: [
        {
          label: { en: 'Styled shots that show the product in use', sr: 'Stilizovane fotografije proizvoda u upotrebi' },
          fill: { en: 'We want styled photos of … in use, for social media. The feeling should be ', sr: 'Želimo stilizovane fotografije … u upotrebi, za društvene mreže. Atmosfera treba da bude ' },
        },
      ],
    },
  ],

  'brand-photography': [
    {
      label: { en: 'People and place', sr: 'Ljudi i prostor' },
      situations: [
        {
          label: { en: 'Team photos for the website', sr: 'Fotografije tima za sajt' },
          fill: { en: 'We need photos of our team of … people and our … for the website. ', sr: 'Trebaju nam fotografije našeg tima od … ljudi i našeg … za sajt. ' },
        },
        {
          label: { en: 'Show how we work', sr: 'Da se vidi kako radimo' },
          fill: { en: 'We want photos that show our work in progress: ', sr: 'Želimo fotografije koje pokazuju kako radimo: ' },
        },
      ],
    },
  ],

  'portrait-session': [
    {
      label: { en: 'Professional', sr: 'Poslovno' },
      situations: [
        {
          label: { en: 'A portrait for LinkedIn or a website', sr: 'Portret za LinkedIn ili sajt' },
          fill: { en: 'I need a professional portrait for …. I work as ', sr: 'Treba mi poslovni portret za …. Radim kao ' },
        },
      ],
    },
    {
      label: { en: 'Personal', sr: 'Lično' },
      situations: [
        {
          label: { en: 'Family or personal photoshoot', sr: 'Porodično ili lično fotografisanje' },
          fill: { en: 'We would like a … photoshoot, around … people, preferably ', sr: 'Želeli bismo … fotografisanje, oko … osoba, po mogućstvu ' },
        },
      ],
    },
  ],
};

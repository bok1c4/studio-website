import type { Loc } from '../i18n';

/**
 * "How it works" for a work page: the steps of that job, in order.
 * Keyed by work slug (data/work.ts).
 *
 * Rules: every step restates something the service already promises in
 * data/services.ts or data/knowledge.ts. Do not add steps, deadlines or
 * guarantees that are not there.
 */
export interface How {
  title: Loc;
  steps: { t: Loc; d: Loc }[];
}

export const howFor: Record<string, How> = {
  'business-application': {
    title: { en: 'How a business application gets built', sr: 'Kako nastaje poslovna aplikacija' },
    steps: [
      {
        t: { en: 'One process, from start to finish', sr: 'Jedan proces, od početka do kraja' },
        d: {
          en: 'On the first call we go through how the job is done today: who enters what, which spreadsheets and emails are involved and where it gets stuck.',
          sr: 'Na prvom razgovoru prolazimo kako se posao radi danas: ko šta unosi, koje tabele i imejlovi učestvuju i gde zapinje.',
        },
      },
      {
        t: { en: 'Written scope and price', sr: 'Obim posla i cena u pisanom obliku' },
        d: {
          en: 'You get the list of screens, user roles and reports, with the price. Nothing is built before you approve it.',
          sr: 'Dobijate spisak ekrana, korisničkih uloga i izveštaja, sa cenom. Ništa se ne pravi dok to ne odobrite.',
        },
      },
      {
        t: { en: 'A working version for that process', sr: 'Radna verzija za taj proces' },
        d: {
          en: 'We build user accounts, admin screens, data storage and basic reports for the agreed process. We work on one clearly defined process at a time.',
          sr: 'Pravimo korisničke naloge, administraciju, skladištenje podataka i osnovne izveštaje za dogovoreni proces. Radimo jedan po jedan proces, a svaki je jasno definisan.',
        },
      },
      {
        t: { en: 'Handover', sr: 'Primopredaja' },
        d: {
          en: 'You receive the source code and documentation, so your team or another provider can continue the work. We continue to support the application if a support plan is agreed.',
          sr: 'Dobijate izvorni kod i dokumentaciju, pa posao može da preuzme vaš tim ili drugi izvođač. Aplikaciju održavamo i dalje ako dogovorimo plan podrške.',
        },
      },
    ],
  },
  'online-payments': {
    title: { en: 'How online payments work', sr: 'Kako funkcioniše onlajn plaćanje' },
    steps: [
      {
        t: { en: 'Choosing how customers pay', sr: 'Biramo kako kupci plaćaju' },
        d: {
          en: 'Cards through your bank or a licensed payment institution, IPS QR in Serbia, PayPal and transfers from abroad, and crypto if you want it. What is available depends on where your company is registered.',
          sr: 'Kartice preko vaše banke ili licencirane platne institucije, IPS QR u Srbiji, PayPal i uplate iz inostranstva, i kripto ako ga želite. Šta je dostupno zavisi od toga gde je firma registrovana.',
        },
      },
      {
        t: { en: 'The money goes straight to you', sr: 'Novac ide direktno vama' },
        d: {
          en: 'Payments arrive in your own business account or wallet. We never hold your money or your keys, and you pay bank and provider fees directly to them.',
          sr: 'Uplate stižu na vaš poslovni račun ili u vaš novčanik. Mi nikada ne držimo vaš novac ni vaše ključeve, a provizije banke i provajdera plaćate direktno njima.',
        },
      },
      {
        t: { en: 'Built into your site, shop or app', sr: 'Ugrađeno u vaš sajt, prodavnicu ili aplikaciju' },
        d: {
          en: 'We set up checkout and refunds and connect them to what you already use, for example WooCommerce or Shopify. Every payment goes into records your accountant can use.',
          sr: 'Postavljamo naplatu i povraćaj novca i povezujemo ih sa onim što već koristite, na primer WooCommerce ili Shopify. Svaka uplata završava u evidenciji koju vaš knjigovođa može da koristi.',
        },
      },
      {
        t: { en: 'Tested with small payments', sr: 'Proba malim uplatama' },
        d: {
          en: 'Before it goes into use, we send small payments through it and check that they arrive and appear in the reports.',
          sr: 'Pre puštanja u rad šaljemo male uplate i proveravamo da li stižu i da li se vide u izveštajima.',
        },
      },
    ],
  },
  'workflow-automation': {
    title: { en: 'How a process gets automated', sr: 'Kako se automatizuje proces' },
    steps: [
      {
        t: { en: 'A map of the process', sr: 'Mapa procesa' },
        d: {
          en: 'We write down the job step by step as it is done today and mark which steps software can take over.',
          sr: 'Zapisujemo posao korak po korak, onako kako se danas radi, i označavamo koje korake može da preuzme softver.',
        },
      },
      {
        t: { en: 'What software does, what a person does', sr: 'Šta radi softver, a šta čovek' },
        d: {
          en: 'Software moves data between your apps, and AI steps go only where they help. A person still approves what matters, and every financial decision.',
          sr: 'Softver prenosi podatke između vaših aplikacija, a AI koraci idu samo tamo gde pomažu. Ono što je važno i dalje odobrava čovek, a finansijske odluke uvek.',
        },
      },
      {
        t: { en: 'A working automation with tests', sr: 'Radna automatizacija sa testovima' },
        d: {
          en: 'We build it and test it before it takes over the real work.',
          sr: 'Pravimo je i testiramo pre nego što preuzme pravi posao.',
        },
      },
      {
        t: { en: 'Errors are logged and reported', sr: 'Greške se beleže i prijavljuju' },
        d: {
          en: 'Errors are logged and you get an alert when something fails. At the end you receive documentation and a handover.',
          sr: 'Greške se beleže i dobijate upozorenje kada nešto ne prođe. Na kraju dobijate dokumentaciju i radimo primopredaju.',
        },
      },
    ],
  },
  'phone-assistant': {
    title: { en: 'How we build a phone assistant for a business', sr: 'Kako pravimo telefonskog asistenta za firmu' },
    steps: [
      {
        t: { en: 'What it is allowed to say', sr: 'Šta sme da kaže' },
        d: {
          en: 'You approve the information it answers from, such as services, prices and working hours. It does not answer outside of that.',
          sr: 'Vi odobravate informacije na osnovu kojih odgovara, na primer usluge, cene i radno vreme. Van toga ne odgovara.',
        },
      },
      {
        t: { en: 'What it does on a call', sr: 'Šta radi tokom poziva' },
        d: {
          en: 'It answers the call, talks to the caller in Serbian or English, books an appointment, or takes a message or a call-back request.',
          sr: 'Javlja se, razgovara sa pozivaocem na srpskom ili engleskom, zakazuje termin, ili beleži poruku ili molbu za povratni poziv.',
        },
      },
      {
        t: { en: 'When a person takes over', sr: 'Kada preuzima čovek' },
        d: {
          en: 'We agree what it must hand over to a person. Before launch it is tested on a set of real questions.',
          sr: 'Dogovaramo šta mora da preda čoveku. Pre puštanja u rad proverava se na skupu pravih pitanja.',
        },
      },
      {
        t: { en: 'After every call', sr: 'Posle svakog poziva' },
        d: {
          en: 'Your team gets a transcript and a short summary by email, in your CRM or in a shared sheet.',
          sr: 'Vaš tim dobija transkript i kratak rezime: imejlom, u CRM-u ili u zajedničkoj tabeli.',
        },
      },
    ],
  },
  'chat-assistant': {
    title: { en: 'How we build a chat assistant', sr: 'Kako pravimo čet asistenta' },
    steps: [
      {
        t: { en: 'Your approved information', sr: 'Vaše odobrene informacije' },
        d: {
          en: 'It answers from what you approve, the same knowledge a phone assistant would use.',
          sr: 'Odgovara na osnovu onoga što odobrite, istog znanja koje bi koristio i telefonski asistent.',
        },
      },
      {
        t: { en: 'Where customers already write', sr: 'Tamo gde vam klijenti već pišu' },
        d: {
          en: 'It runs on your website or in messaging apps.',
          sr: 'Radi na vašem sajtu ili u aplikacijama za poruke.',
        },
      },
      {
        t: { en: 'Bookings and messages', sr: 'Zakazivanje i poruke' },
        d: {
          en: 'During the conversation it can take a booking, a call-back request or a message for your team.',
          sr: 'Tokom razgovora može da zakaže termin, ili da primi molbu za povratni poziv ili poruku za vaš tim.',
        },
      },
      {
        t: { en: 'Handover and testing', sr: 'Predaja čoveku i provera' },
        d: {
          en: 'What it should not handle goes to a person. Before launch it is tested on a set of real questions.',
          sr: 'Ono što ne treba da rešava ide čoveku. Pre puštanja u rad proverava se na skupu pravih pitanja.',
        },
      },
    ],
  },
  'knowledge-assistant': {
    title: { en: 'How a company knowledge assistant works', sr: 'Kako radi asistent za znanje firme' },
    steps: [
      {
        t: { en: 'Sources you approve', sr: 'Izvori koje odobrite' },
        d: {
          en: 'We build the knowledge base from your own documents, procedures and price lists, only the ones you approve.',
          sr: 'Bazu znanja pravimo od vaših dokumenata, procedura i cenovnika, samo od onih koje odobrite.',
        },
      },
      {
        t: { en: 'An answer with its source', sr: 'Odgovor sa izvorom' },
        d: {
          en: 'The team asks it instead of searching folders. Every answer links to the document it came from.',
          sr: 'Tim pita asistenta umesto da pretražuje foldere. Svaki odgovor ima link ka dokumentu iz kog je uzet.',
        },
      },
      {
        t: { en: 'Access rules', sr: 'Pravila pristupa' },
        d: {
          en: 'People only see what they are allowed to see.',
          sr: 'Svako vidi samo ono što sme da vidi.',
        },
      },
      {
        t: { en: 'In the cloud or on your server', sr: 'U cloudu ili na vašem serveru' },
        d: {
          en: 'It can run in the cloud, or locally on your own server when the data must stay in the company.',
          sr: 'Može da radi u cloudu, ili lokalno na vašem serveru kada podaci moraju da ostanu u firmi.',
        },
      },
    ],
  },
  'document-processing': {
    title: { en: 'How document processing works', sr: 'Kako radi obrada dokumenata' },
    steps: [
      {
        t: { en: 'The fields you need', sr: 'Polja koja vam trebaju' },
        d: {
          en: 'For each document type, such as invoices, orders, contracts, forms or CVs, we agree which data has to be pulled out.',
          sr: 'Za svaku vrstu dokumenta, na primer fakture, porudžbenice, ugovore, obrasce ili CV-jeve, dogovaramo koji podaci treba da se izvuku.',
        },
      },
      {
        t: { en: 'AI reads, your data checks', sr: 'AI čita, vaši podaci služe za proveru' },
        d: {
          en: 'AI reads the document and pulls out those fields. They are then checked against the data you already have.',
          sr: 'AI čita dokument i izvlači ta polja. Zatim se proveravaju prema podacima koje već imate.',
        },
      },
      {
        t: { en: 'Uncertain items go to a person', sr: 'Nesigurne stavke idu čoveku' },
        d: {
          en: 'Anything the system is not sure about is sent to a person to confirm.',
          sr: 'Sve u šta sistem nije siguran šalje se čoveku na potvrdu.',
        },
      },
      {
        t: { en: 'Written where it belongs', sr: 'Upisano tamo gde treba' },
        d: {
          en: 'The result goes into your accounting, ERP, CRM or a spreadsheet, and there is a log of every processed document.',
          sr: 'Rezultat se upisuje u vaše knjigovodstvo, ERP, CRM ili tabelu, a o svakom obrađenom dokumentu postoji zapis.',
        },
      },
    ],
  },
  'private-ai': {
    title: { en: 'How we set up private AI and connect systems', sr: 'Kako postavljamo privatni AI i povezujemo sisteme' },
    steps: [
      {
        t: { en: 'A map of your systems', sr: 'Mapa vaših sistema' },
        d: {
          en: 'We list the systems you use and how data should move between them.',
          sr: 'Popisujemo sisteme koje koristite i kako podaci treba da se kreću između njih.',
        },
      },
      {
        t: { en: 'Where the AI runs', sr: 'Gde AI radi' },
        d: {
          en: 'Through a cloud API, on your own server so the data stays in the company, or on GPUs we rent and manage for you. We explain what each option costs and what it means for privacy.',
          sr: 'Preko cloud API-ja, na vašem serveru, da podaci ostanu u firmi, ili na GPU-ovima koje iznajmljujemo i održavamo za vas. Objašnjavamo koliko koja opcija košta i šta znači za privatnost.',
        },
      },
      {
        t: { en: 'Setup and connections', sr: 'Postavljanje i povezivanje' },
        d: {
          en: 'If you choose that, we set up an open AI model on your server or on rented GPUs, with a monthly spending limit you set. Systems are connected through the APIs your tools already offer.',
          sr: 'Ako to izaberete, postavljamo otvoreni AI model na vaš server ili na iznajmljene GPU-ove, uz mesečni limit potrošnje koji sami odredite. Sisteme povezujemo preko API-ja koje vaši alati već nude.',
        },
      },
      {
        t: { en: 'Documentation and handover', sr: 'Dokumentacija i primopredaja' },
        d: {
          en: 'Your team gets documentation and a handover.',
          sr: 'Vašem timu predajemo dokumentaciju i radimo primopredaju.',
        },
      },
    ],
  },
  'brand-identity': {
    title: { en: 'How a brand identity gets made', sr: 'Kako nastaje vizuelni identitet' },
    steps: [
      {
        t: { en: 'The brief', sr: 'Brief' },
        d: {
          en: 'You put together a brief with the planner on this page and go through it with the designer on a call.',
          sr: 'Brief sastavljate u planeru na ovoj stranici, a sa dizajnerom ga prolazite na razgovoru.',
        },
      },
      {
        t: { en: 'Initial concepts', sr: 'Početni koncepti' },
        d: {
          en: 'The designer shows initial concepts and you choose one direction.',
          sr: 'Dizajner pokazuje početne koncepte, a vi birate jedan pravac.',
        },
      },
      {
        t: { en: 'The system around the logo', sr: 'Sistem oko logotipa' },
        d: {
          en: 'In the fuller packages you also get colours, typography and a short usage guide, so the business looks the same everywhere.',
          sr: 'U širim paketima dobijate i boje, tipografiju i kratko uputstvo za upotrebu, da firma svuda izgleda isto.',
        },
      },
      {
        t: { en: 'The files', sr: 'Fajlovi' },
        d: {
          en: 'You receive the logo in SVG, PDF and PNG.',
          sr: 'Logotip dobijate u SVG, PDF i PNG formatu.',
        },
      },
    ],
  },
  'website-design': {
    title: { en: 'How a website design gets made', sr: 'Kako nastaje dizajn sajta' },
    steps: [
      {
        t: { en: 'The brief', sr: 'Brief' },
        d: {
          en: 'You put together a brief with the planner on this page and go through it with the designer on a call.',
          sr: 'Brief sastavljate u planeru na ovoj stranici, a sa dizajnerom ga prolazite na razgovoru.',
        },
      },
      {
        t: { en: 'Direction first', sr: 'Prvo pravac' },
        d: {
          en: 'We agree the design direction with you before any detailed work.',
          sr: 'Pravac dizajna dogovaramo sa vama pre detaljnog rada.',
        },
      },
      {
        t: { en: 'Desktop and mobile', sr: 'Računar i telefon' },
        d: {
          en: 'You get desktop and mobile layouts for the agreed screens, and a clickable prototype where it helps.',
          sr: 'Za dogovorene ekrane dobijate izgled za računar i telefon, a gde to pomaže i klikabilni prototip.',
        },
      },
      {
        t: { en: 'Ready for developers', sr: 'Spremno za programere' },
        d: {
          en: 'We prepare the files and notes for developers. Building the site is a separate service.',
          sr: 'Fajlove i napomene pripremamo za programere. Izrada sajta je posebna usluga.',
        },
      },
    ],
  },
  'short-form-series': {
    title: { en: 'How we edit short videos', sr: 'Kako montiramo kratke video snimke' },
    steps: [
      {
        t: { en: 'You send the footage', sr: 'Šaljete snimke' },
        d: {
          en: 'We edit what you film. Filming is not part of this service.',
          sr: 'Montiramo ono što vi snimite. Snimanje nije deo ove usluge.',
        },
      },
      {
        t: { en: 'An edit of up to 60 seconds', sr: 'Montaža do 60 sekundi' },
        d: {
          en: 'For Reels, TikTok and Shorts, one video at a time or in batches.',
          sr: 'Za Reels, TikTok i Shorts, jedan po jedan video ili u serijama.',
        },
      },
      {
        t: { en: 'Captions, colour and sound', sr: 'Titlovi, boja i zvuk' },
        d: {
          en: 'Each video gets captions and basic colour and audio correction.',
          sr: 'Svaki video dobija titlove i osnovnu korekciju boje i zvuka.',
        },
      },
      {
        t: { en: 'One round of changes', sr: 'Jedan krug izmena' },
        d: {
          en: 'You watch it and send your comments, and we make one round of revisions.',
          sr: 'Pogledate video i pošaljete primedbe, a mi radimo jedan krug izmena.',
        },
      },
    ],
  },
  'long-form-series': {
    title: { en: 'How we edit longer videos and podcasts', sr: 'Kako montiramo duže video snimke i podkaste' },
    steps: [
      {
        t: { en: 'You send the recording', sr: 'Šaljete snimak' },
        d: {
          en: 'From one camera or a simple multi-camera setup. Filming and recording are not part of this service.',
          sr: 'Sa jedne kamere ili iz jednostavne postavke sa više kamera. Snimanje nije deo ove usluge.',
        },
      },
      {
        t: { en: 'An episode of the agreed length', sr: 'Epizoda dogovorene dužine' },
        d: {
          en: 'We edit it to the agreed length, with a steady pace.',
          sr: 'Montiramo je na dogovorenu dužinu, sa ujednačenim ritmom.',
        },
      },
      {
        t: { en: 'Clean sound and titles', sr: 'Čist zvuk i naslovi' },
        d: {
          en: 'We clean the audio and add basic titles. Heavy audio repair is quoted after we hear the material.',
          sr: 'Čistimo zvuk i dodajemo osnovne najave i potpise. Zahtevniju popravku zvuka procenjujemo kada preslušamo materijal.',
        },
      },
      {
        t: { en: 'One round of changes', sr: 'Jedan krug izmena' },
        d: {
          en: 'You watch it and send your comments, and we make one round of revisions.',
          sr: 'Pogledate epizodu i pošaljete primedbe, a mi radimo jedan krug izmena.',
        },
      },
    ],
  },
  'ai-video': {
    title: { en: 'How an AI video gets made', sr: 'Kako nastaje AI video' },
    steps: [
      {
        t: { en: 'Script and storyboard', sr: 'Scenario i storyboard' },
        d: {
          en: 'We draft the script and the storyboard together with you.',
          sr: 'Scenario i storyboard pišemo zajedno sa vama.',
        },
      },
      {
        t: { en: 'Generated scenes', sr: 'Generisane scene' },
        d: {
          en: 'Scenes are generated from a description or from your photos, with AI video tools chosen for your use and their licence terms. We do not make videos that imitate a real person without their written consent.',
          sr: 'Scene se generišu iz opisa ili iz vaših fotografija, AI alatima izabranim prema vašoj nameni i uslovima licence. Ne pravimo video koji imitira stvarnu osobu bez njene pisane saglasnosti.',
        },
      },
      {
        t: { en: 'Voice and translation', sr: 'Glas i prevod' },
        d: {
          en: 'AI voice-over in your language, or translation and dubbing of a video you already have.',
          sr: 'AI naracija na vašem jeziku, ili prevod i sinhronizacija videa koji već imate.',
        },
      },
      {
        t: { en: 'An editor finishes it', sr: 'Montažer ga završava' },
        d: {
          en: 'Our video editor always checks the result and does the edit, captions, music and a version for each platform.',
          sr: 'Naš montažer uvek proverava rezultat i radi montažu, titlove, muziku i verziju za svaku platformu.',
        },
      },
    ],
  },
};

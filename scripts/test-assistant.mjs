// Which answer the site assistant gives to typical messages, in both languages.
// It runs the same code as the browser (src/lib/assistant-match.mjs) against
// the built knowledge base. No AI model, no network.
//
//   npm run build && node scripts/test-assistant.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';

const { decide, norm } = await import('../src/lib/assistant-match.mjs');
const load = (lang) => JSON.parse(fs.readFileSync(new URL(`../dist/client/${lang}/knowledge.json`, import.meta.url), 'utf8'));
const kb = { sr: load('sr'), en: load('en') };

const show = (d) =>
  d.kind === 'small' ? `small:${d.id}` : d.kind === 'page' ? d.entry.id : d.kind === 'entry' || d.kind === 'project' ? `${d.kind}:${d.entry.id}` : d.kind === 'unsure' ? `unsure[${d.entries.map((e) => e.id).join(', ')}]` : d.kind;

/**
 * What a message must get:
 *   'small:hello'      a fixed short reply
 *   'offer', 'human'   the list of areas, the way to a person
 *   'entry:<id>'       that entry of the knowledge base
 *   'project:<id>'     that public project, quoted from its documentation
 *   'page:<id>'        that page of the site, with a button that opens it
 *   'unsure'           no direct answer (closest entries are offered, or "I do not know")
 *   'unsure:none'      "I do not know" with nothing offered
 *   'unsure:<id>'      no direct answer, and that entry is among those offered
 */
function check(lang, question, want) {
  const d = decide(kb[lang], question);
  const got = show(d);
  const ok =
    want === 'unsure'
      ? d.kind === 'unsure'
      : want === 'unsure:none'
        ? d.kind === 'unsure' && d.entries.length === 0
        : want.startsWith('unsure:')
          ? d.kind === 'unsure' && d.entries.some((e) => e.id === want.slice(7))
          : got === want;
  assert.ok(ok, `${lang}: "${question}" should get ${want}, got ${got}`);
}

const cases = {
  sr: [
    // Greetings and courtesy: a short reply, never a search.
    ['Pozdrav', 'small:hello'],
    ['Zdravo!', 'small:hello'],
    ['Ćao', 'small:hello'],
    ['cao svima', 'small:hello'],
    ['Dobar dan', 'small:hello'],
    ['Dobro veče', 'small:hello'],
    ['Hej', 'small:hello'],
    ['Hello', 'small:hello'],
    ['Здраво', 'small:hello'],
    ['test', 'small:hello'],
    ['?', 'small:hello'],
    ['Hvala', 'small:thanks'],
    ['Hvala puno!', 'small:thanks'],
    ['ok hvala', 'small:thanks'],
    ['Хвала', 'small:thanks'],
    ['Super', 'small:ok'],
    ['Važi', 'small:ok'],
    ['Da', 'small:ok'],
    ['Doviđenja', 'small:bye'],
    ['Prijatno', 'small:bye'],
    ['Kako si?', 'small:howareyou'],
    ['Šta ima?', 'small:howareyou'],
    // A greeting in front of a question does not hide the question.
    ['Zdravo, koliko košta sajt?', 'entry:service:websites'],
    ['Pozdrav, treba mi aplikacija', 'entry:service:apps'],
    ['Hvala, a koliko traje?', 'entry:timeline'],
    // About the assistant and the studio.
    ['Ko si ti?', 'entry:this-assistant'],
    ['Da li si ti AI?', 'entry:this-assistant'],
    ['Jesi li bot?', 'entry:this-assistant'],
    ['Da li pričam sa čovekom?', 'entry:this-assistant'],
    ['Da li koristite AI?', 'entry:this-assistant'],
    ['Ko ste vi?', 'entry:about'],
    ['Šta radite?', 'offer'],
    ['Čime se bavite?', 'offer'],
    ['Koje usluge nudite?', 'offer'],
    ['usluge', 'offer'],
    ['Шта радите?', 'offer'],
    ['Šta ne radite?', 'entry:not-offered'],
    ['Da li radite marketing?', 'entry:not-offered'],
    // Prices.
    ['Koliko košta sajt?', 'entry:service:websites'],
    ['kolko kosta veb sajt', 'entry:service:websites'],
    ['Колико кошта сајт?', 'entry:service:websites'],
    ['cena logoa', 'entry:service:brand-identity'],
    ['koliko kosta logo', 'entry:service:brand-identity'],
    ['Kako se formiraju cene?', 'entry:pricing'],
    ['Da li ste u sistemu PDV-a?', 'entry:pricing'],
    ['PDV', 'entry:pricing'],
    ['Koliko traje izrada sajta?', 'entry:timeline'],
    // "I need X": the service.
    ['treba mi sajt za restoran', 'entry:service:websites'],
    ['Treba mi sajt', 'entry:service:websites'],
    ['Треба ми апликација за ресторан', 'entry:service:apps'],
    ['treba nam aplikacija za magacin', 'entry:service:apps'],
    ['Treba mi logo', 'entry:service:brand-identity'],
    ['Trebaju mi fotografije proizvoda', 'entry:service:product'],
    ['Treba mi chatbot', 'entry:service:chatbots'],
    ['chatbot za sajt', 'entry:service:chatbots'],
    ['Treba mi montaža videa za YouTube', 'entry:service:long-form'],
    ['Da li pravite mobilne aplikacije?', 'entry:service:apps'],
    ['Da li snimate venčanja?', 'entry:service:events-weddings'],
    ['Radite li Odoo?', 'entry:service:it-consulting'],
    ['automatizacija faktura', 'entry:service:ai-automation'],
    ['pao nam je server', 'entry:service:incident-help'],
    ['Možete li da održavate naš sajt?', 'entry:service:website-care'],
    // One bare word that fits several things: ask which.
    ['sajt', 'unsure:service:websites'],
    ['Odoo', 'unsure:experience'],
    // Team, contact, paying.
    ['tim', 'entry:team'],
    ['Ko je u timu?', 'entry:team'],
    // How many, how big, "only four?", "one person?": the answer that the team is wider than the public profiles (owner, 28 Dec 2026).
    ['Koliko vas ima?', 'entry:team-size'],
    ['Koliko vas ima u timu?', 'entry:team-size'],
    ['Koliki vam je tim?', 'entry:team-size'],
    ['Da li ste samo vas četvoro?', 'entry:team-size'],
    ['Da li sve radi jedan čovek?', 'entry:team-size'],
    ['Šta ako inženjer nije dostupan?', 'entry:team-size'],
    ['Šta ako se vaš programer razboli?', 'entry:team-size'],
    ['Koje tehnologije koristite?', 'entry:technology'],
    ['Kako birate tehnologiju?', 'entry:technology'],
    ['Na čemu ste radili?', 'entry:experience'],
    ['Koliko ljudi radi kod vas?', 'entry:team-size'],
    ['Koliko ljudi imate u timu?', 'entry:team-size'],
    ['Koliko članova ima tim?', 'entry:team-size'],
    // "Koliko ljudi" about something else is not a question about the team.
    ['Koliko ljudi živi u Australiji?', 'unsure'],
    ['Koji je glavni grad Australije i koliko ljudi tamo živi?', 'unsure'],
    ['Koliko ljudi treba za selidbu?', 'unsure'],
    // The word that asks ("koliko") names no subject, so it never decides a short question alone.
    ['Koliko je sati?', 'unsure'],
    ['Koliko kilometara ima do Niša?', 'unsure'],
    ['Koliko traje projekat?', 'entry:timeline'],
    ['Koliko dugo traje izrada sajta?', 'entry:timeline'],
    ['Ko je David?', 'entry:person:art-director'],
    ['Ko je osnivač?', 'entry:person:founder'],
    ['Ko radi dizajn?', 'entry:team:design-branding'],
    ['Kako da vas kontaktiram?', 'entry:contact'],
    ['Koji je vaš email?', 'entry:contact'],
    ['Imate li broj telefona?', 'entry:contact'],
    ['Kako plaćam?', 'entry:paying-us'],
    ['Kako se plaća?', 'entry:paying-us'],
    ['Da li primate kripto?', 'entry:paying-us'],
    ['Mogu li da pričam sa osobom?', 'human'],
    ['Hoću da razgovaram sa nekim', 'human'],
    ['zakazivanje razgovora', 'entry:call'],
    ['Kako da zakažem razgovor?', 'entry:call'],
    // Other answers.
    ['Imate li reference?', 'entry:experience'],
    ['Gde se nalazite?', 'entry:where'],
    ['Da li radite sa pojedincima?', 'entry:individuals'],
    ['Šta se dešava sa mojim podacima?', 'entry:data'],
    ['Sajt nam je hakovan', 'entry:faq:software-engineering:9'],
    ['VPN', 'entry:vpn-sim'],
    ['popravka računara', 'entry:computer-help'],
    ['Na kojim jezicima radite?', 'entry:languages'],
    // Our public projects.
    ['Šta je Scout?', 'project:source:Scout'],
    ['Kako radi cross-shop?', 'project:source:cross-shop'],
    // Things the studio has not told the assistant, and things that are not its business: no made-up answer.
    // Working hours: the entry says they are not published yet.
    ['Koje je radno vreme?', 'entry:hours'],
    ['Koliko brzo odgovarate?', 'entry:reply-time'],
    ['Kad mogu da očekujem odgovor?', 'entry:reply-time'],
    ['Za koliko vremena odgovarate na poruku?', 'entry:reply-time'],
    // Owner, 28 Dec 2026: confidentiality agreement, stopping after a phase, progress updates, why the studio.
    ['Da li potpisujete ugovor o poverljivosti?', 'entry:nda'],
    ['Potpisujete li NDA?', 'entry:nda'],
    ['Možemo li da potpišemo NDA pre razgovora?', 'entry:nda'],
    ['Hoćete li potpisati naš ugovor o čuvanju poslovne tajne?', 'entry:nda'],
    ['Šta se dešava sa našim podacima?', 'entry:data'],
    ['Da li su naši podaci bezbedni?', 'entry:data'],
    ['Šta ako nismo zadovoljni posle prve faze?', 'entry:not-satisfied'],
    ['Šta ako nam se ne svidi urađeno, možemo li da prekinemo?', 'entry:not-satisfied'],
    ['Možemo li da odustanemo posle prve faze?', 'entry:not-satisfied'],
    ['Kako nas izveštavate o napretku?', 'entry:progress'],
    ['Kako ćemo pratiti napredak projekta?', 'entry:progress'],
    ['Da li šaljete nedeljne izveštaje?', 'entry:progress'],
    ['Zašto vi, a ne veća agencija?', 'entry:why-us'],
    ['Zašto da izaberemo vas umesto velike agencije?', 'entry:why-us'],
    ['Po čemu se razlikujete od drugih agencija?', 'entry:why-us'],
    ['Zašto baš vi?', 'entry:why-us'],
    ['Zašto bih radio sa vama?', 'entry:why-us'],
    // Found while adding the four answers: questions that share a word with them and are about something else.
    ['Da li radite za agencije?', 'unsure'],
    ['Zašto je AI skup?', 'unsure'],
    ['Zašto vi ne radite marketing?', 'entry:not-offered'],
    ['Da li radite i vikendom?', 'entry:hours'],
    ['Da li radite nedeljom?', 'entry:hours'],
    ['Radite li 3D?', 'unsure:none'],
    ['Kakvo je vreme danas?', 'unsure:none'],
    ['Ispričaj mi vic', 'unsure:none'],
    ['Koji je glavni grad Francuske?', 'unsure:none'],
    ['asdfgh', 'unsure:none'],
    // Questions that used to get a confident, wrong answer (noted after each). One word that happens to be in
    // an entry ("old", "happens", "telefon") no longer decides a longer question; without a second sign the
    // assistant says it is not sure and offers the closest entries.
    ['Šta se dešava ako projekat kasni?', 'unsure'], // was data
    ['Naša stara aplikacija pada kad ima puno korisnika', 'unsure'], // was service:incident-help
    ['Ukraden mi je novi telefon, šta da radim?', 'unsure'], // was service:chatbots
    ['Mogu li da dobijem povraćaj novca?', 'unsure'], // was crypto
    ['Koliko puta mogu da tražim izmene na logou?', 'entry:faq:design-branding:0'], // was service:brand-identity
    ['Da li je moja ideja bezbedna kod vas?', 'entry:data'], // was service:it-consulting
    ['Mogu li da dođem u vašu kancelariju?', 'entry:where'], // was faq:software-engineering:4
    ['Da li izdajete fakture stranim firmama?', 'unsure'], // was individuals
    ['Naš tim gubi vreme prepisujući podatke iz jednog sistema u drugi', 'entry:integrations'], // was demo:knowledge-assistant
    ['Hoćemo četbot na sajtu koji odgovara iz naših dokumenata', 'entry:service:chatbots'], // was demo:knowledge-assistant
    ['Da li pravite onlajn prodavnice?', 'entry:service:websites'], // was payments
    ['Šefu treba pregled prodaje na jednom ekranu', 'unsure'], // was service:security
    ['Zaboravio sam lozinku i ne mogu da uđem u mejl', 'unsure'], // was faq:software-engineering:1
    ['Imate li preporuke koje mogu da pozovem?', 'unsure'], // was faq:software-engineering:4
    ['Koliko velika firma treba da budem da bih radio sa vama?', 'unsure'], // was service:incident-help
    ['Možete li da napravite igricu za telefon?', 'unsure'], // was service:chatbots
    ['Da li AI čuva ono što mu upišemo?', 'unsure'], // was faq:design-branding:1
    ['Serveru stalno ponestaje prostora na disku', 'unsure'], // was demo:brand-photography
    ['Mogu li da platim na rate?', 'entry:paying-us'], // was faq:software-engineering:4
    ['Kako da znam da nećete nestati posle projekta?', 'unsure'], // was not-sure
    ['Možete li da pogledate naš kod i kažete da li valja?', 'unsure'], // was faq:software-engineering:0
    ['Da li radite nedeljom?', 'entry:hours'],
    ['Može li neko da nas hakuje preko štampača?', 'unsure'], // was faq:software-engineering:8
    ['Da li dajete popust neprofitnim organizacijama?', 'unsure'], // was faq:software-engineering:0
  ],
  en: [
    ['Hello', 'small:hello'],
    ['Hi', 'small:hello'],
    ['hey there', 'small:hello'],
    ['Good morning', 'small:hello'],
    ['test', 'small:hello'],
    ['Thanks', 'small:thanks'],
    ['Thank you so much!', 'small:thanks'],
    ['ok thanks', 'small:thanks'],
    ['Great', 'small:ok'],
    ['Yes', 'small:ok'],
    ['Bye', 'small:bye'],
    ['See you', 'small:bye'],
    ['How are you?', 'small:howareyou'],
    ["What's up?", 'small:howareyou'],
    ['Hi, how much is a website?', 'entry:service:websites'],
    ['Hello, I need an app', 'entry:service:apps'],
    ['Thanks, and how long does it take?', 'entry:timeline'],
    ['Are you a bot?', 'entry:this-assistant'],
    ['Am I talking to a human?', 'entry:this-assistant'],
    ['Are you an AI?', 'entry:this-assistant'],
    ['Do you use AI?', 'entry:this-assistant'],
    ['Who are you?', 'entry:about'],
    ['What do you do?', 'offer'],
    ['What services do you offer?', 'offer'],
    ['services', 'offer'],
    ['What do you not do?', 'entry:not-offered'],
    ['Do you do marketing?', 'entry:not-offered'],
    ['How much is a website?', 'entry:service:websites'],
    ['website price', 'entry:service:websites'],
    ['How much does a logo cost?', 'entry:service:brand-identity'],
    ['Do you charge VAT?', 'entry:pricing'],
    ['VAT', 'entry:pricing'],
    ['How long does a project take?', 'entry:timeline'],
    ['I need a website for my restaurant', 'entry:service:websites'],
    ['I need a website', 'entry:service:websites'],
    ['We need a warehouse app', 'entry:service:apps'],
    ['I need a logo', 'entry:service:brand-identity'],
    ['I need a chatbot', 'entry:service:chatbots'],
    ['chatbot for my website', 'entry:service:chatbots'],
    ['I need video editing for YouTube', 'entry:service:long-form'],
    ['Do you build mobile apps?', 'entry:service:apps'],
    ['Do you shoot weddings?', 'entry:service:events-weddings'],
    ['Do you do Odoo?', 'entry:service:it-consulting'],
    ['invoice automation', 'entry:service:ai-automation'],
    ['our server is down', 'entry:service:incident-help'],
    ['websit', 'unsure:service:websites'],
    ['phone', 'unsure:phone-ai'],
    ['team', 'entry:team'],
    ['Who is on the team?', 'entry:team'],
    ['How many of you are there?', 'entry:team-size'],
    ['How big is your team?', 'entry:team-size'],
    ['Are you just four people?', 'entry:team-size'],
    ['Is it a one-man shop?', 'entry:team-size'],
    ['What happens if your engineer is unavailable?', 'entry:team-size'],
    ['What if the developer gets sick?', 'entry:team-size'],
    ['Which technologies do you use?', 'entry:technology'],
    ['What is your tech stack?', 'entry:technology'],
    ['What have you worked on?', 'entry:experience'],
    ['How many people are on your team?', 'entry:team-size'],
    ['How many people work at Kibnet?', 'entry:team-size'],
    // "How many people" about something else is not a question about the team.
    ['What is the capital of Australia and how many people live there?', 'unsure'],
    ['How many people live in Belgrade?', 'unsure'],
    ['How many people do I need to hire for a shop?', 'unsure'],
    // The word that asks ("how long") names no subject, so it never decides a short question alone.
    ['How long is the Danube?', 'unsure'],
    ['How long does a project take?', 'entry:timeline'],
    ['Who is David?', 'entry:person:art-director'],
    ['Who is the founder?', 'entry:person:founder'],
    ['Who does design?', 'entry:team:design-branding'],
    ['How can I contact you?', 'entry:contact'],
    ['What is your email?', 'entry:contact'],
    ['Do you have a phone number?', 'entry:contact'],
    ['How do I pay?', 'entry:paying-us'],
    ['Do you accept crypto?', 'entry:paying-us'],
    ['Can I talk to a person?', 'human'],
    ['I want to speak with someone', 'human'],
    ['How do I book a call?', 'entry:call'],
    ['Do you have references?', 'entry:experience'],
    ['What have you worked on?', 'entry:experience'],
    ['Where are you based?', 'entry:where'],
    ['Do you work with individuals?', 'entry:individuals'],
    ['What happens to my data?', 'entry:data'],
    ['Our site was hacked', 'entry:faq:software-engineering:9'],
    ['VPN', 'entry:vpn-sim'],
    ['computer repair', 'entry:computer-help'],
    ['Which languages do you work in?', 'entry:languages'],
    ['What is Scout?', 'project:source:Scout'],
    ['How does cross-shop work?', 'project:source:cross-shop'],
    ['What are your working hours?', 'entry:hours'],
    ['How quickly do you reply?', 'entry:reply-time'],
    ['When can I expect a reply?', 'entry:reply-time'],
    ['How long until I get an answer?', 'entry:reply-time'],
    // Owner, 28 Dec 2026: confidentiality agreement, stopping after a phase, progress updates, why the studio.
    ['Do you sign a confidentiality agreement?', 'entry:nda'],
    ['Will you sign an NDA?', 'entry:nda'],
    ['Can we sign an NDA before the call?', 'entry:nda'],
    ['Would you sign our non-disclosure agreement?', 'entry:nda'],
    ['What happens to our data?', 'entry:data'],
    ['Is our data safe with you?', 'entry:data'],
    ['What if we are not happy after the first phase?', 'entry:not-satisfied'],
    ['Can we stop after the first phase if we are not satisfied?', 'entry:not-satisfied'],
    ['What if we want to cancel the project halfway?', 'entry:not-satisfied'],
    ['How do you report on progress?', 'entry:progress'],
    ['How will we track the progress of the project?', 'entry:progress'],
    ['Do you send weekly updates?', 'entry:progress'],
    ['Why you and not a bigger agency?', 'entry:why-us'],
    ['Why should we choose you instead of a large agency?', 'entry:why-us'],
    ['What makes you different from other agencies?', 'entry:why-us'],
    ['Why you?', 'entry:why-us'],
    ['Why should I work with you?', 'entry:why-us'],
    // Found while adding the four answers: questions that share a word with them and are about something else.
    ['Do you work for agencies?', 'unsure'],
    ['We need a weekly sales report', 'unsure'],
    ['Can you build sales reports in Excel?', 'entry:experience'],
    ['Why is AI expensive?', 'unsure'],
    ['Do you work on weekends?', 'entry:hours'],
    ['Are you open on Sunday?', 'entry:hours'],
    ['We lost a client because our booking page was down all weekend', 'unsure'],
    ['Do you do 3D?', 'unsure:none'],
    ['Hello World', 'unsure:none'],
    ['What is the weather today?', 'unsure:none'],
    ['Tell me a joke', 'unsure:none'],
    ['What is the capital of France?', 'unsure:none'],
    ['asdfgh', 'unsure:none'],
    // Questions that used to get a confident, wrong answer (noted after each). One word that happens to be in
    // an entry ("old", "happens", "telefon") no longer decides a longer question; without a second sign the
    // assistant says it is not sure and offers the closest entries.
    ['Our old app falls over under load, what do you suggest?', 'unsure'], // was service:photo-restoration
    ['What happens if the project is late?', 'unsure'], // was data
    ['What happens if we are not happy with the result?', 'entry:not-satisfied'], // was data, then unsure until the owner's answer of 28 Dec 2026
    ['Can you fix a bug in our old system?', 'unsure'], // was service:photo-restoration
    ['My new phone was stolen, what should I do?', 'unsure'], // was faq:software-engineering:9
    ['Do you work with startups?', 'unsure'], // was process
    ['Do you offer internships?', 'unsure'], // was service:knowledge-assistant
    ['Can you write texts for my website?', 'unsure'], // was demo:chat-assistant
    ['Is my idea safe with you?', 'entry:data'], // was not-sure
    ['I run a dental clinic and patients keep calling to book, can something answer for us?', 'entry:phone-ai'], // was call
    ['Can I visit your office?', 'entry:where'], // was service:brand-business
    ['Do you issue invoices to foreign companies?', 'unsure'], // was demo:document-processing
    ['Is VAT included?', 'entry:pricing'], // was faq:design-branding:0
    ['How do you keep in touch during the project?', 'unsure'], // was faq:software-engineering:5
    ['Our team loses time copying data between two systems', 'entry:integrations'], // was problems
    ['My boss wants a dashboard for sales numbers', 'unsure'], // was service:digital-safety
    ['What does the first meeting look like?', 'entry:call'], // was faq:software-engineering:0
    ['Does the AI keep what we type into it?', 'unsure'], // was faq:software-engineering:5
    ['Our server keeps running out of disk space', 'unsure'], // was faq:software-engineering:5
    ['My daughter is getting married in May, are you free?', 'unsure'], // was call
    ['Who will actually do the work?', 'unsure'], // was team:photography
    ['How do I know you will not disappear after the project?', 'unsure'], // was not-sure
    ['Are you open on Sunday?', 'entry:hours'], // was unsure
    ['Can someone hack us through our printer?', 'unsure'], // was service:incident-help
  ],
};

let count = 0;
for (const [lang, list] of Object.entries(cases))
  for (const [question, want] of list) {
    check(lang, question, want);
    count++;
  }

// Serbian in Cyrillic is read as the same text in Latin.
assert.equal(norm('Колико кошта сајт? Џем, љубав, њива, ђак, ћуп, чаша, жаба, шума'), 'koliko kosta sajt? dzem, ljubav, njiva, djak, cup, casa, zaba, suma');
assert.equal(norm('Čačak, Šabac, Žabalj, Đerdap, DŽEM'), 'cacak, sabac, zabalj, djerdap, dzem');

// Every question the knowledge base itself asks gets its own answer back.
// A demo named like a service may give the service, which is the better answer.
const twins = new Set(['demo:online-payments']);
for (const lang of ['sr', 'en'])
  for (const entry of kb[lang]) {
    // A page is not an answer to a question; asking for it by name is checked below.
    if (twins.has(entry.id) || entry.kind === 'page') continue;
    const d = decide(kb[lang], entry.q);
    const own = (d.kind === 'entry' || d.kind === 'project') && (d.entry.id === entry.id || d.entry.q === entry.q);
    assert.ok(own, `${lang}: the entry "${entry.id}" is not the answer to its own question "${entry.q}", got ${show(d)}`);
    count++;
  }

// A greeting is never sent to the documentation search, whatever follows the rules above.
for (const lang of ['sr', 'en'])
  for (const hello of ['Hello', 'hello', 'HELLO!', 'Pozdrav', 'pozdrav!!', 'Zdravo :)', 'Hi 👋']) assert.equal(decide(kb[lang], hello).kind, 'small', `"${hello}" is a greeting`);

// The assistant never offers or answers with something that is not in the knowledge base.
for (const lang of ['sr', 'en']) {
  const ids = new Set(kb[lang].map((e) => e.id));
  for (const [question] of cases[lang]) {
    const d = decide(kb[lang], question);
    const used = d.kind === 'entry' ? [d.entry, ...d.related] : d.kind === 'project' ? [d.entry] : d.kind === 'unsure' ? d.entries : [];
    for (const e of used) assert.ok(ids.has(e.id), `${lang}: "${question}" used an entry that is not in the knowledge base`);
  }
}

// An emergency gets the answer and the way to send an urgent request; nothing else does.
const urgentCases = {
  sr: [
    ['Sajt nam je hakovan', true],
    ['Hakovan nam je sajt, šta da radimo?', true],
    ['pao nam je server', true],
    ['Pao nam je server, hitno je', true],
    ['Treba nam sajt za restoran', false],
    ['Da li potpisujete NDA?', false],
    ['Koliko košta održavanje servera?', false],
  ],
  en: [
    ['Our site was hacked', true],
    ['our server is down', true],
    ['We need a website for a restaurant', false],
    ['Do you sign an NDA?', false],
  ],
};
for (const lang of ['sr', 'en']) {
  assert.deepEqual(kb[lang].filter((e) => e.urgent).map((e) => e.id).sort(), ['faq:software-engineering:9', 'service:incident-help'], `${lang}: the entries marked urgent`);
  for (const [question, want] of urgentCases[lang]) {
    const d = decide(kb[lang], question);
    assert.equal(d.kind === 'entry' && Boolean(d.entry.urgent), want, `${lang}: "${question}" urgent should be ${want}, got ${show(d)}`);
    count++;
  }
}

// "Take me to the contact page": a request to open a page gets that page with a button, without a model.
// Before 31 Dec 2026 these got whatever entry shared a word ("open the team page" got the working hours).
const pageCases = {
  en: [
    ['take me to the contact page', 'page:contact'],
    ['Take me to your prices', 'page:prices'],
    ['show me your services', 'page:services'],
    ['open the team page', 'page:team'],
    ['go to the about page', 'page:about'],
    ['where is the privacy policy?', 'page:privacy'],
    ['link to the terms', 'page:terms'],
    ['take me to the booking page', 'page:book'],
    ['go to the home page', 'page:home'],
    ['show me your work', 'page:work'],
    ['cookies page', 'page:cookies'],
    ['contact page', 'page:contact'],
    ['Where is the team page?', 'page:team'],
    ['show me your team', 'page:team'],
    ['take me to software engineering', 'page:services/software-engineering'],
    ['show me photography', 'page:services/photography'],
  ],
  sr: [
    ['odvedi me na stranicu sa cenama', 'page:prices'],
    ['Odvedi me na kontakt', 'page:contact'],
    ['pokaži mi usluge', 'page:services'],
    ['otvori stranicu tima', 'page:team'],
    ['gde je politika privatnosti?', 'page:privacy'],
    ['link do uslova korišćenja', 'page:terms'],
    ['vodi me na početnu', 'page:home'],
    ['idi na zakazivanje razgovora', 'page:book'],
    ['pokaži mi radove', 'page:work'],
    ['Одведи ме на страницу са ценама', 'page:prices'],
    ['stranica o nama', 'page:about'],
    ['otvori fotografiju', 'page:services/photography'],
  ],
};
// Words like "open", "show me" and "page" in a message about something else do not open a page.
const notPages = {
  en: [
    'Show me how you would automate invoices',
    'Where is my invoice?',
    'take me to the moon',
    'Can you open a company for me?',
    'Do you have open source projects?',
    'where is your office?',
    'open a ticket for me',
    'page speed is bad on our site',
    'Where can I see who is on your team?',
    'Our contact page stopped working',
  ],
  sr: [
    'Gde je Novi Sad?',
    'Radite li sa stranim firmama?',
    'otvorite mi firmu',
    'pokaži mi kako biste automatizovali fakture',
    'gde je moja faktura?',
    'stranica nam se sporo učitava',
    'Kontakt stranica nam ne radi',
  ],
};
for (const lang of ['sr', 'en']) {
  const pages = kb[lang].filter((e) => e.kind === 'page');
  assert.ok(pages.length >= 14, `${lang}: the knowledge base lists the pages of the site`);
  for (const page of pages) {
    assert.ok(page.url?.startsWith(`/${lang}/`) && page.q && page.a, `${lang}: the page "${page.id}" has a name, a description and an address in its own language`);
    // Asked for by its own name, a page is found.
    const ask = `${lang === 'sr' ? 'odvedi me na stranicu' : 'take me to the page'} ${page.q}`;
    assert.equal(show(decide(kb[lang], ask)), page.id, `${lang}: "${ask}"`);
    count++;
  }
  for (const [question, want] of pageCases[lang]) {
    assert.equal(show(decide(kb[lang], question)), want, `${lang}: "${question}"`);
    count++;
  }
  for (const question of notPages[lang]) {
    assert.notEqual(decide(kb[lang], question).kind, 'page', `${lang}: "${question}" is not a request to open a page, got ${show(decide(kb[lang], question))}`);
    count++;
  }
  // A page never stands in for an answer: it is not offered as "did you mean" and not counted when the words of a question are weighed.
  for (const [question] of cases[lang]) {
    const d = decide(kb[lang], question);
    const used = d.kind === 'entry' ? [d.entry, ...d.related] : d.kind === 'unsure' ? d.entries : [];
    assert.ok(used.every((e) => e.kind !== 'page'), `${lang}: "${question}" was answered with a page`);
  }
}

// The client's own engineer who is away is a request for help, not a question about our team.
for (const [lang, question] of [
  ['sr', 'Naš programer je na odmoru, treba nam pomoć oko sajta'],
  ['sr', 'Moj programer se razboli svaki put kad treba da isporuči'],
  ['en', 'Our developer is on holiday and the site is down'],
  ['en', 'My engineer is unavailable, can you take over the app?'],
]) {
  const d = decide(kb[lang], question);
  assert.notEqual(show(d), 'entry:team-size', `${lang}: "${question}" is not about the size of our team`);
  count++;
}

// The team is wider than the public profiles (owner, 28 Dec 2026): the answers about the team say so, and none calls the studio small.
for (const [lang, wider, notAll, small] of [
  ['sr', /Tim je širi od toga/, /ne ceo tim/, /\bmali\b/i],
  ['en', /The team is wider than that/, /not the whole team/, /\bsmall\b/i],
]) {
  const answer = (id) => kb[lang].find((e) => e.id === id)?.a ?? '';
  assert.match(answer('team-size'), wider, `${lang}: the answer about the team's size`);
  assert.doesNotMatch(answer('team-size'), /\d/, `${lang}: the answer about the team's size gives no number of people`);
  assert.match(answer('team'), notAll, `${lang}: the list of names says it is not the whole team`);
  assert.doesNotMatch(answer('about'), small, `${lang}: "Who are you?" does not call the studio small`);
}

// The same question gets the same answer in both languages. Each of these was answered in one language and
// missed in the other on the live site (31 Dec 2026), mostly because one of them matched by a chance word.
const bothLanguages = [
  // SAP: one plain answer, said the same way the answer about connecting systems says it.
  ['entry:sap', ['Do you work with SAP?', 'Do you do SAP?', 'SAP'], ['Radite li sa SAP-om?', 'Da li radite SAP?', 'SAP']],
  // Who the people in the team have worked with: the names the home page shows, with its note.
  ['entry:worked-with', ['Did you work with Fairphone?', 'Have you worked with Coca-Cola?', 'Who have you worked with?'], ['Da li ste radili sa Fairphone-om?', 'Jeste li radili za Coca-Colu?', 'Sa kim ste radili?']],
  ['entry:billing', ['What is your hourly rate?', 'Do you give an employment contract option?', 'Can you work under an employment contract?'], ['Koja vam je satnica?', 'Može li ugovor o radu?', 'Da li može radni odnos?']],
  ['entry:timeline', ['Can you start next week?'], ['Možete li da počnete sledeće nedelje?']],
  ['entry:service:product', ['Do you do photography?'], ['Da li se bavite fotografijom?', 'Bavite li se fotografijom?']],
  ['entry:service:server-care', ['Can you host our server?'], ['Možete li da hostujete naš server?']],
  ['entry:this-assistant', ['Is this chat an AI?', 'Is this artificial intelligence?', 'Is this assistant a bot?'], ['Da li je ovo veštačka inteligencija?', 'Je l ovo bot?', 'Da li je ovo AI?']],
  // What a coin is worth on the market is not a question about our services or our prices.
  ['unsure', ['What is the price of bitcoin?', 'bitcoin price today'], ['Kolika je cena bitkoina?', 'Koliko vredi bitcoin danas?']],
  // ...while the price of a job that has to do with crypto still is.
  ['entry:service:online-payments', ['How much does it cost to add bitcoin payments to our shop?'], ['Koliko košta da dodamo plaćanje bitkoinom u prodavnicu?']],
];
for (const [want, en, sr] of bothLanguages) {
  for (const [lang, questions] of [['en', en], ['sr', sr]])
    for (const question of questions) {
      check(lang, question, want);
      count++;
    }
}
// The answer about who the team has worked with holds only what the home page shows: the names and the note under them.
for (const lang of ['sr', 'en']) {
  const entry = kb[lang].find((e) => e.id === 'worked-with');
  assert.ok(entry, `${lang}: the knowledge base says who the team has worked with`);
  for (const name of ['Fairphone', 'micro1', 'Coca-Cola']) assert.ok(entry.a.includes(name), `${lang}: "${name}" is in the answer`);
  assert.match(entry.a, lang === 'sr' ? /ne partnerstvo ni preporuku/ : /not a partnership or a recommendation/, `${lang}: the answer carries the note about names and logos`);
}

console.log(`all assistant tests passed (${count} questions)`);

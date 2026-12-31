// How the site assistant chooses an answer, as pure functions. The browser
// (src/scripts/site.ts) draws what `decide` returns, and
// scripts/test-assistant.mjs runs typical questions through it.
// No AI model: the answer is always an entry of the knowledge base
// (/<lang>/knowledge.json), a page of the site, a short fixed reply, or "I do not know".

const CYRILLIC = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ђ: 'dj', е: 'e', ж: 'z', з: 'z', и: 'i', ј: 'j', к: 'k', л: 'l', љ: 'lj', м: 'm',
  н: 'n', њ: 'nj', о: 'o', п: 'p', р: 'r', с: 's', т: 't', ћ: 'c', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'c', џ: 'dz', ш: 's',
};

/** Lower case, Serbian Cyrillic as Latin, no diacritics: "Колико кошта" and "Koliko košta" become the same text. */
export const norm = (text) =>
  text
    .toLowerCase()
    .replace(/[\u0430-\u045f]/g, (c) => CYRILLIC[c] ?? c)
    .replace(/đ/g, 'dj')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const STOP = new Set(
  'the and for are you your can how what with does have our from that this about want need would will into a an to of in on is do i we my me it be or at by as sta sto kako koji koja koje moze mozete imate nas vas vam nam ali ili kao the li se da je za na od do ne to mi vi ja sa su bi ce smo ste biti treba hocu zelim zelimo tell reci recite kazi kazite please molim bih'.split(
    ' ',
  ),
);
// Words that say nothing about the subject: "was", "if", "them", "mogu", "naša", "ako". Without this an entry
// whose own question happens to hold one of them ("Our site was hacked") answers anything that holds it too.
for (const w of 'like nije nisu nisam nismo vama budem bude budu keep keeps know work works working run runs running look actually really znam znamo zapravo stvarno when kada was were been has had did am if them they their us he she his her its also just very some any something anything there here should could may might must than then because get got happens happen happened don didn doesn isn aren moj moja moje moju moji mog mom mojim mojoj nasa nase nasu nasi naseg nasem nasim nasih nasoj vasa vase vasu vasi vaseg vasem vasim vasih vasoj svoj svoja svoje svoju ih im ga mu joj nju njih on ona ono oni one sam si jesam jesi jeste jesu bio bila bilo bili ima imam imamo mogu mozemo ako kad jer pa ni niti vec jos kod iz oko desava desi desilo dogadja nesto nista ovo ovaj ova ove taj ta tu tamo ovde radim puno mnogo vrlo jako dobijem dobijemo dobiti takodje'.split(
  ' ',
))
  STOP.add(w);
export const tokenize = (text) =>
  norm(text)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2 && !STOP.has(w));

const same = (a, b) => a === b || (a.length >= 4 && b.length >= 4 && a.slice(0, 5) === b.slice(0, 5));

/**
 * How well one entry fits the words of a question. Used where a described
 * project is matched to a service (the guided description).
 */
export function score(entry, tokens) {
  const fields = [
    [tokenize(entry.words), 3],
    [tokenize(entry.q), 2],
    [tokenize(entry.a), 1],
  ];
  let total = 0;
  for (const tok of tokens) {
    let best = 0;
    for (const [words, weight] of fields) if (weight > best && words.some((w) => same(tok, w))) best = weight;
    // An exact word beats a shared prefix ("grafana" over "graf...").
    if (best && fields.some(([words]) => words.includes(tok))) best += 0.5;
    total += best;
  }
  return total;
}

/** The project a question names: "Scout", "scouta", "cross shop". */
export const names = (entry, question) =>
  Boolean(entry.repository) && new RegExp(`\\b${entry.q.toLowerCase().split('-').join('[\\s-]?')}`).test(norm(question));

/* ------------------------------------------------------------ word matching */

const ENDING = /^(a|u|e|i|o|om|em|ov|ovi|ova|ove|ima|ama|s|es|ing|er|ed)$/;

/** One letter typed wrong, missing, extra, or two swapped. */
function near(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length)
    return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  return short.slice(i) === long.slice(i + 1);
}

/** 1 the same word, 0.9 the same stem ("sajt", "sajtovi"), 0.8 a typo ("aplikcija"), 0.6 the same start, 0 different words. */
function match(a, b) {
  if (a === b) return 1;
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  // "app" and "apps", "pdv" and "pdva": a short word with one ending added.
  if (short.length === 3) return long.length === 4 && long.startsWith(short) && /[sau]$/.test(long) ? 0.9 : 0;
  if (short.length < 4) return 0;
  // The same stem with different endings: "aplikacija" and "aplikacije", but not "restoran" and "restoration".
  let shared = 0;
  while (shared < short.length && a[shared] === b[shared]) shared++;
  // A short whole word with three letters added is another word ("start", "startups") unless they are an ending;
  // a long one is the same word in another form ("poverljivo", "poverljivosti").
  const other = shared === short.length && short.length < 7 && long.length - shared === 3 && !ENDING.test(long.slice(shared));
  if (shared >= 5 && long.length - shared <= 3 && !other) return 0.9;
  // Only the start is the same ("zakazati" and "zakazivanje", but also "restoran" and "restoration"): a weak sign.
  if (shared >= 5) return 0.6;
  // A four-letter word with a case or plural ending: "sajt" and "sajtovi", but not "logo" and "logovi" (logs).
  if (shared === short.length && ENDING.test(long.slice(shared))) return 0.9;
  if (a.length >= 5 && b.length >= 5 && near(a, b)) return 0.8;
  return 0;
}

const fieldsOf = new WeakMap();
function fields(entry) {
  let f = fieldsOf.get(entry);
  if (!f) {
    f = { words: [...new Set(tokenize(entry.words))], q: [...new Set(tokenize(entry.q))], a: [...new Set(tokenize(entry.a))] };
    fieldsOf.set(entry, f);
  }
  return f;
}
const best = (tok, words) => words.reduce((m, w) => Math.max(m, match(tok, w)), 0);

/**
 * A word that many entries share ("radite", "sajt") says little about which
 * one is meant; a word only one entry has says a lot. From 0.35 to 1.
 */
function rarity(kb, tok) {
  let df = 0;
  for (const entry of kb) {
    const f = fields(entry);
    if (best(tok, f.words) || best(tok, f.q) || best(tok, f.a)) df++;
  }
  if (!df) return 0;
  const n = kb.length + 1;
  return Math.min(1, Math.max(0.35, (Math.log(n / (df + 1)) / Math.log(n)) * 1.4));
}

// From this match up, a word of the question counts as one of the entry's own words.
const SIGN = 0.8;
// Words that ask ("koliko", "how long", "why") name no subject. They count beside another word of the entry
// ("Koliko traje projekat?", "Zašto vi, a ne veća agencija?") and never decide alone ("Koliko je sati?",
// "How long is the Danube?", "Why is AI expensive?").
const ASKING = /^(koliko|kolko|dugo|much|many|long|why|zasto)$/;

/** `raw` counts every word alike; `weighted` counts rare words for more; `key` is how telling the best matched word is, `hits` how many words matched the entry's name or search words. */
function rate(entry, tokens, weights) {
  const f = fields(entry);
  let raw = 0;
  let weighted = 0;
  let inTitle = 0;
  let key = 0;
  let hits = 0;
  tokens.forEach((tok, i) => {
    const w = best(tok, f.words);
    const q = best(tok, f.q);
    const a = best(tok, f.a);
    let s = Math.max(3 * w, 3 * q, a);
    if (!s) return;
    // Only the same word, its stem or a typo is a sign. A shared start ("internships", "internal") adds a little and decides nothing.
    if (Math.max(w, q) >= SIGN) {
      if (!ASKING.test(tok)) key = Math.max(key, weights[i]);
      hits++;
    }
    if (w === 1 || q === 1 || a === 1) s += 0.5;
    // The word is in the entry's own name, not only in its search words.
    if (q >= SIGN && w >= SIGN) s += 1;
    if (q >= SIGN) inTitle++;
    raw += s;
    weighted += s * weights[i];
  });
  // Between two services that fit, the one whose name is mostly the question wins.
  const title = f.q.length ? (0.5 * Math.min(inTitle, f.q.length)) / f.q.length : 0;
  return { raw: raw + (raw ? title : 0), weighted: weighted + (weighted ? title : 0), key, hits };
}

/* -------------------------------------------------------------- small talk */

const SMALL = [
  ['thanks', /\b(hvala( vam| ti)?( puno| lepo| mnogo| najlepse)?|zahvaljujem( se)?|fala|thanks( a lot| so much)?|thank you( very much| so much)?|thx|tnx|ty|cheers)\b/g],
  ['bye', /\b(dovidjenja|do vidjenja|zbogom|prijatno|vidimo se|cujemo se|laku noc|bye( bye)?|goodbye|good bye|see you( later| soon)?|good night|take care)\b/g],
  ['howareyou', /\b(kako si|kako ste|sta ima|sta radis|sta se radi|how are you( doing)?|how is it going|hows it going|how s it going|whats up|what s up|sup)\b/g],
  ['hello', /\b(zdravo|pozdrav(i|ljam)?|poz|cao|caos|ciao|hej|hey|hi|hello|helo|hallo|halo|alo|ej|yo|dobar dan|dobro jutro|dobro vece|dobar vece|good (morning|afternoon|evening|day)|greetings|ima li koga|is (anyone|anybody) (there|here)|anyone (there|here))\b/g],
  ['ok', /\b(ok|okej|okay|vazi|u redu|super|odlicno|sjajno|top|razumem|jasno|great|perfect|cool|nice|got it|understood|all good|to je sve|that is all|thats all|nista vise|nothing else)\b/g],
];
// Words that may stand beside a greeting without making it a question.
const FILLER = /\b(svima|tamo|ljudi|ekipa|ekipo|tim|time|there|everyone|all|team|guys|kibnet|asistent|assistant|bot|vam|ti|puno|lepo|very|much|so|pa|e|a|i)\b/g;

/** "Zdravo", "Hvala puno", "ok": a message with nothing in it to look up. The rest of a longer message is returned for the search. */
function smallTalk(question) {
  let text = norm(question).replace(/[^a-z0-9]+/g, ' ').trim();
  // Nothing to read ("?", an emoji), or someone trying whether it works.
  if (!text || /^(test|testing|testiram|proba|probam|tes|1 2 3|123)$/.test(text)) return { id: 'hello', rest: '' };
  if (/^(da|ne|yes|no|yep|yeah|nope|jok|aha|mhm|nista|nothing)$/.test(text)) return { id: 'ok', rest: '' };
  let id = null;
  for (const [name, re] of SMALL) {
    const before = text;
    text = text.replace(re, ' ');
    if (text !== before && !id) id = name;
  }
  if (!id) return { id: null, rest: question };
  const left = text.replace(FILLER, ' ').trim();
  // The rest goes on as the question: "Zdravo, koliko košta sajt?" is about the price of a website.
  return tokenize(left).length ? { id: null, rest: text.trim() } : { id, rest: '' };
}

/* ----------------------------------------------------------------- intents */

// "Ko si ti?", "Are you a bot?": about the assistant. "Ko ste vi?" and "Who are you?" are about the studio.
const SELF =
  /\b(ko si( ti)?|sta si( ti)?|jesi li (ti )?(bot|robot|covek|osoba|ai|stvaran|ziv)|da li si (ti )?(bot|robot|covek|osoba|ai|stvaran|ziv)|s kim (pricam|razgovaram|se dopisujem)|pricam li sa|da li pricam sa|what are you|are you (a |an )?(bot|robot|human|person|real|ai|machine)|is this (chat |assistant |thing )?(a |an )?(real )?(bot|ai|artificial intelligence|robot|human|person|machine)|(da li je|je li|je l|jel) ovo (neki |neka )?(bot|robot|ai|vestack\w* inteligencij\w*|covek|osoba|masina|program)|am i (talking|speaking|chatting) (to|with)|(da li )?koristi(s|te) (li )?(ai|vestack\w* inteligencij\w*|chatgpt|gpt|claude)|do you use (ai|artificial intelligence|chatgpt|gpt|claude)|(are you|is this|jesi li|da li si) (ti )?(chatgpt|gpt|claude|gemini))\b/;
// "What do you do?": the list of areas.
const OFFER =
  /^(a |i |pa |and |so )?(sta (sve )?(radite|nudite|pravite|mozete|znate|umete)|cime se bavite|koje usluge (nudite|imate|radite)|sta (su|je) (vase|vasa) (usluge|ponuda)|usluge|ponuda|what (do|can) you (do|offer|make|build)|what (services|kind of services) do you (offer|have|provide)|what are your services|services|your services)( sve)?$/;
// "Can I talk to a person?"
const HUMAN =
  /\b(ziv(i|a|og|om)? (osob|covek|agent|operater)|prav(i|a|og|om) (osob|covek)|operater|talk to (a |an )?(person|human|someone|agent)|speak (to|with) (a |an )?(person|human|someone|agent)|real person|human agent|razgovor sa (osobom|covekom|nekim)|da pricam sa (nekim|osobom|covekom)|da razgovaram sa (nekim|osobom|covekom)|pozovite me|call me)\b/;
const PERSON = /(person|human|someone|osob|covek|coveku)/;
// "Who is on the team?", "How many of you are there?"
const TEAM =
  /^(tim|team|vas tim|your team|the team|ljudi|people)$|\b(ko je u (vasem )?timu|ko cini tim|ko su clanovi|clanovi tima|koliko vas (ima|je)|ko (sve )?radi (kod vas|u studiju|u kibnetu)|who is (on|in) (the|your) team|who are the (people|team)|team members|how many of you|how big is (the|your) team|who works (there|here|at kibnet))\b/;
// "How many of you are there?", "Are you just four people?", "Is it one person?", "What if your engineer is away?":
// how big the team is and whether the job hangs on one person. The entry "team-size" says the team is wider than the
// public profiles; without it these fall back to the list of names. "Our developer is on holiday" is about the client's
// own engineer, so "naš", "our" and "my" in front keep it out.
const TEAM_SIZE =
  /\b(koliko vas (ima|je)|kolik[io] (vam )?je (vas )?tim|velicin\w* (vaseg )?tima|samo (vas )?(dvoje|dvojica|troje|trojica|cetvoro|cetiri|\d+)( ljudi| coveka)?|(sve|to|posao|projekat) radi (samo )?jedan covek|jeste li (vi )?jedan covek|da li ste (vi )?jedan covek|how many of you|how big is (the|your) (team|studio|company)|(team|studio|company) size|size of (the|your) (team|studio|company)|(just|only) (one|two|three|four|five|a few|\d+) (people|persons|of you|guys)|one (man|person|woman) (shop|band|show|team|company|studio|operation)|(is it|is this|are you) (just |only )?(one|a single) (person|man|guy|developer|engineer))\b|(?<!\b(nas|nasi|nasa|moj|moji|our|my) )\b(inzenjer\w*|programer\w*|specijalist\w*|engineers?|developers?|specialists?)\b.{0,40}\b(nije dostup\w*|ne bude dostup\w*|nisu dostupni|razboli|bolestan|bolesna|na odmoru|na bolovanju|unavailable|not available|sick|ill|on holiday|on vacation|away)\b/;
// "How many people?" asks about the team only when nothing else is asked with it: "How many people work at Kibnet?",
// not "How many people live in Belgrade?". What is left of the question must be words about the studio.
const HEADCOUNT = /\b(koliko (ljudi|clanova)|how many people)\b/g;
const STUDIO = /^(tim|timu|tima|timom|team|studi\w*|kibnet\w*|firm\w*|company|agenc\w*|radi|rade|radite|zaposlen\w*|employees|staff|projekt\w*|projects?|ukupno|total)$/;
const headcount = (text) => text.search(HEADCOUNT) >= 0 && tokenize(text.replace(HEADCOUNT, ' ')).every((tok) => STUDIO.test(tok));
// "What do you not do?": the stop words would drop the "not".
const NOT_OFFERED =
  /\b(sta ne (radite|nudite|pravite)|sta nije u ponudi|what (do you not|don t you|dont you) (do|offer|make)|what is not (offered|included)|what you (don t|dont|do not) do)\b/;
// "How do I pay you?": about paying the studio, not about payments in the client's own shop.
const PAY_US =
  /\b(kako (se |vam |da |mogu da )*(placa|placam|platim|placamo|platimo)|nacin(i)? placanja|kako (ide|izgleda) (placanje|naplata)|(da li )?primate (li )?(kripto\w*|bitcoin|kartic\w*|paypal|gotovin\w*)|how (do|can|would|should) (i|we) pay( you)?|how to pay|payment (methods?|options?|terms)|do you (accept|take) (crypto\w*|bitcoin|cards?|paypal|cash|card payments?|bank transfers?))\b/;
// "Može li ugovor o radu?", "Can you work under an employment contract?": the form of the contract, which the
// answer about billing covers. "Ugovor" alone is also the NDA, and "rad" is in half the questions, so the pair decides.
const EMPLOYMENT =
  /\b(ugovor\w* o radu|radn\w* odnos\w*|stalni radni|da (vas|te) zaposlimo|employment (contract|agreement)|contract of employment|(hire|employ) you (as|full time|part time)|as (an )?employees?)\b/;
// "What is your hourly rate?": "rate" is no word of ours to search by (in Serbian "na rate" is paying in instalments),
// so the pair is read here.
const HOURLY = /\b(hourly rates?|rates? per hour|per hour|by the hour|day rates?|daily rates?)\b/;
// "What is the price of bitcoin?": what a coin is worth on the market. Not our price and not a service, so nothing
// answers it. "How much does it cost to add bitcoin payments?" names a job and goes on as a price question.
const COIN = '(bitcoin\\w*|bitkoin\\w*|btc|monero|xmr|ethereum|eth|usdt|usdc|kripto\\w*|crypto\\w*|stablecoin\\w*)';
const COIN_PRICE = new RegExp(
  `\\b(price|value|rate|worth|cena|cenu|vrednost|kurs) (of |za )?(a |one |1 |jednog |jedan )?${COIN}\\b|\\b${COIN} (price|value|rate|cena|kurs|vrednost)\\b|\\b(how much is|koliko (vredi|kosta|je)) (a |one |1 |jedan )?${COIN}( (today|now|danas|sada))?$`,
);
// Working hours and weekends: one entry (id "hours"), which says what the studio has decided and nothing more.
const HOURS =
  /\b(radno vreme|radnog vremena|radnim danima|vikend\w*|praznik\w*|working hours|opening hours|business hours|office hours|weekends?|holidays?|what time (are|do) you|do kad radite|od kad radite|kada radite|kad radite|when are you (open|available)|are you open|saturdays?|sundays?|subotom|nedeljom)\b/;
// "Zašto baš vi?", "Why should we choose you?": why the studio, asked as the whole question. "Why" alone decides
// nothing (see ASKING), so "Zašto vi ne radite marketing?" and "Why is AI expensive?" do not land here.
const WHY_US =
  /^(a |i |pa |and |so |but )?(zasto (bas )?(vi|vas|kibnet)( a ne .*| umesto .*)?|zasto (bih|bi|bismo|da) .*(vas|vama)|why (you|kibnet)( and not .*| instead of .*| over .*)?|why (should|would) (i|we) .*you)$/;
// "What is your email?"
const CONTACT =
  /^(kontakt|contact|kontakt podaci|contact details|e ?mail|imejl|mejl|broj telefona|phone number)$|\b(vas|vasa|vase|vasu|your|koji je|koja je|what is|what s|imate li|do you have|dajte mi|daj mi|give me|posaljite mi|send me)\b.{0,24}\b(e ?mail\w*|imejl\w*|mejl\w*|telefon\w*|phone|broj\w*|number|kontakt\w*|contact\w*|adres\w*|address|whatsapp|viber)\b/;
// "I need X", "Do you make X?": the person is asking for a service.
const NEED =
  /\b(treba(ju)? (mi|nam)|potreb(an|na|no|ni|ne) (mi|nam|je|su)|hoc(u|emo)|zelim|zelimo|zeleo bih|zelela bih|trazim|trazimo|zanima (me|nas)|interesuje (me|nas)|napravite|izrad[aiue]|i need|we need|i want|we want|looking for|i would like|we would like|i d like|can you (build|make|create|do|design|set up)|could you (build|make|create|do|design|set up)|do you (build|make|do|offer|design|shoot|edit)|da li (pravite|radite|nudite|snimate|montirate|dizajnirate)|da li se bavite|bavite li se|radite li|pravite li|nudite li|mozete li (da )?(mi |nam )?(napravit|uradit|izradit|podesit|dizajnirat|snimit))/;
const PRICE = /^(price|prices|pricing|cost|costs|much|cen[aeiu]?|cenu|cenama|kosta|kostaju|koliko|kolko|kosti|cenovnik)$/;
const AMOUNT = /^(much|koliko|kolko)$/;
/** True when the message asks what something costs. */
export const asksPrice = (question) => tokenize(question).some((tok) => PRICE.test(tok));
const HOW_LONG = /\b(traje|traju|trajanje|dugo|long|duration)\b/;
// "Koliko puta mogu da tražim izmene?", "How much time do you need?": a count, not a price.
const HOW_MANY =
  /\b(koliko|kolko) (puta|cesto|izmen\w*|revizij\w*|ljudi|clanova|vas|dana|nedelja|meseci|sati|vremena|kadrova|fotografij\w*|slika|klipova|snimaka|strana|stranica|korisnika|jezika)\b|\bhow (many|often)\b|\bhow much (time|longer)\b/;

// "Take me to the contact page", "otvori stranicu sa cenama": a request to open a page. These decide early: the
// words say plainly that a page is wanted, and `pageFor` still refuses anything that does not name one.
const GO_TO =
  /\b(take me (back )?to|bring me (back )?to|go (back )?to|get me to|navigate to|redirect me to|open|link (to|for)|odvedi me (na|do|u)|vodi me (na|do|u)|vrati me na|prebaci me na|idi na|otvori|link (za|do|ka))\b/g;
const PAGE_WORD = /\b(pages?|stranic[aeiu]|stranicom|stran[aeiu]|section|sekcij[aeiu]|odeljak)\b/g;
// "Where is…", "show me…", "gde je…": often about something else ("Where is my invoice?"), so these open a page
// only when nothing in the knowledge base answers the message.
const WHERE_IS =
  /\b(where (is|are)|where (can|do) (i|we) (find|see|read|get)|show me|let me see|pokazi(te)? mi|prikazi(te)? mi|gde (je|su)|gde se nalaz[ei]|gde (mogu|mozemo|da) (da )?(vidim|vidimo|nadjem|nadjemo|procitam|pogledam))\b/g;
// Small words around the name of a page: "the", "your", "sa", "o".
const AROUND = new Set('the an your yours our my me to of for on at in with and please this that na za sa do ka iz vasu vasa vase vas vasoj vasim vasem nasu nasa nase tu taj to mi me te molim ovu ovaj'.split(' '));

const pageWordsOf = new WeakMap();
function pageWords(page) {
  let words = pageWordsOf.get(page);
  if (!words) {
    words = [...new Set(norm(`${page.words} ${page.q}`).split(/[^a-z0-9]+/).filter((w) => w.length >= 2))];
    pageWordsOf.set(page, words);
  }
  return words;
}

/**
 * The page a message asks for, or null. `rest` is the message without the words that ask ("take me to", "page").
 * Every word left must be one of the page's own names, so "open the team page" opens the team page and
 * "open a company for me" opens nothing.
 */
function pageFor(pages, rest) {
  const words = rest.split(' ').filter((w) => w.length >= 2 && !AROUND.has(w));
  if (!words.length || words.length > 4) return null;
  return pages.find((page) => words.every((w) => pageWords(page).some((own) => match(w, own) >= 0.8))) ?? null;
}

const ANSWER = 3;
// A service fits a request when one of its words does, a stem included ("logoa", "logo").
const FIT = 2.7;
const SUGGEST = 1.4;
// From this many telling words on, a question is long: one matched word no longer decides.
const LONG = 4;
// How rare a word must be to decide a short question alone.
const TELLING = 0.7;

/** The entry whose own question is the same as the one asked, small words included ("Šta ne radite?"). */
function titled(kb, text) {
  const asked = [...new Set(text.split(' ').filter(Boolean))];
  if (asked.length < 2) return null;
  let top = null;
  let topScore = 0;
  for (const entry of kb) {
    const title = [...new Set(norm(entry.q).split(/[^a-z0-9]+/).filter(Boolean))];
    if (title.length < 2) continue;
    const shared = asked.filter((w) => title.some((t) => match(w, t) >= 0.9)).length;
    const score = shared / (asked.length + title.length - shared);
    if (score > topScore) [top, topScore] = [entry, score];
  }
  return topScore >= 0.75 ? top : null;
}

/**
 * What the assistant does with one message. It never returns text of its own:
 * only which fixed reply, which entry or which entries to offer.
 *
 * @returns
 *   { kind: 'small', id }            a greeting, thanks, goodbye, "how are you", "ok"
 *   { kind: 'offer' } | { kind: 'human' }
 *   { kind: 'entry', entry, related }
 *   { kind: 'project', entry }       a public project: quote its documentation
 *   { kind: 'page', entry }          a page of the site the message asks to open
 *   { kind: 'unsure', entries, docs } not sure: offer the closest entries; `docs` says
 *                                     whether the public documentation is worth a search first
 */
export function decide(all, question) {
  // The pages of the site are asked for by name and never weighed as answers.
  const pages = all.filter((e) => e.kind === 'page');
  const kb = pages.length ? all.filter((e) => e.kind !== 'page') : all;
  const small = smallTalk(question);
  if (small.id) return { kind: 'small', id: small.id };
  const asked = small.rest;
  const text = norm(asked).replace(/[^a-z0-9]+/g, ' ').trim();
  const find = (id) => kb.find((e) => e.id === id);

  const tokens = tokenize(asked);

  const named = kb.find((e) => names(e, question));
  if (named) return { kind: 'project', entry: named };

  const bare = (re) => text.replace(re, ' ').replace(PAGE_WORD, ' ').replace(/\s+/g, ' ').trim();
  if (text.search(GO_TO) >= 0 || text.search(PAGE_WORD) >= 0) {
    const page = pageFor(pages, bare(GO_TO));
    if (page) return { kind: 'page', entry: page };
  }
  // "Where is the team page?", "pokaži mi usluge": the page, when no entry answers.
  const shown = text.search(WHERE_IS) >= 0 ? pageFor(pages, bare(WHERE_IS)) : null;
  const unsure = (entries, docs) => (shown ? { kind: 'page', entry: shown } : { kind: 'unsure', entries, docs });

  if (SELF.test(text)) {
    const self = find('this-assistant');
    if (self) return { kind: 'entry', entry: self, related: [] };
  }
  if (OFFER.test(text)) return { kind: 'offer' };
  if (HUMAN.test(text)) return { kind: 'human' };
  for (const [asks, id] of [[NOT_OFFERED.test(text), 'not-offered'], [TEAM_SIZE.test(text) || headcount(text), 'team-size'], [TEAM.test(text) || headcount(text), 'team'], [PAY_US.test(text), 'paying-us'], [EMPLOYMENT.test(text) || HOURLY.test(text), 'billing'], [CONTACT.test(text), 'contact'], [WHY_US.test(text), 'why-us']]) {
    const entry = asks && find(id);
    if (entry) return { kind: 'entry', entry, related: [] };
  }
  if (COIN_PRICE.test(text)) return unsure([], false);
  // In a long message "weekend" is a detail of something else ("our booking page was down all weekend").
  if (HOURS.test(text) && tokens.length <= 4) {
    const hours = find('hours');
    return hours ? { kind: 'entry', entry: hours, related: [] } : unsure([], false);
  }
  // The question is, word for word, one the knowledge base already has.
  const exact = titled(kb, text);
  if (exact) return exact.repository ? { kind: 'project', entry: exact } : { kind: 'entry', entry: exact, related: [] };

  const pick = (list, words) => {
    const weights = words.map((tok) => rarity(kb, tok));
    return list
      .map((entry) => ({ entry, ...rate(entry, words, weights) }))
      .filter((r) => r.raw > 0)
      .sort((a, b) => b.weighted - a.weighted || b.raw - a.raw);
  };
  const services = kb.filter((e) => e.kind === 'service');
  // Is the match enough for a direct answer to a question of `n` telling words?
  // One word is enough in a short question ("Radite li SEO?") when it is a telling one: a word many entries
  // share ("telefon", "website") decides only when it is the whole question. In a longer question one word may
  // be there by chance ("Our old app falls over under load" is not about old photographs), so a second sign is
  // needed: another word of the entry. What the answer's own text says does not count: any long text shares
  // a word or two with any long question.
  const enough = (r, n) => r.hits > 0 && (n < LONG ? n === 1 || r.hits > 1 || r.key >= TELLING : r.hits >= 2);

  // "How much is X?" — answer with service X and its price, not the general pricing note.
  // "Koliko" alone means a price only in a short question ("Koliko je sajt?"), not in "Koliko velika firma treba da budem?".
  const subject = tokens.filter((tok) => !PRICE.test(tok));
  const priced = tokens.some((tok) => PRICE.test(tok) && !AMOUNT.test(tok)) || subject.length <= 3;
  if (priced && !HOW_LONG.test(text) && !HOW_MANY.test(text) && subject.length < tokens.length && subject.length) {
    const [top] = pick(services, subject).sort((a, b) => b.raw - a.raw || b.weighted - a.weighted);
    if (top && top.raw >= FIT && enough(top, subject.length)) return { kind: 'entry', entry: top.entry, related: [] };
  }

  // "Radite li Odoo?": the words of the request itself ("radite li", "do you make") are not what is asked for.
  const needs = NEED.test(text);
  const wanted = needs ? tokenize(text.replace(new RegExp(NEED.source, 'g'), ' ')) : [];
  const words = wanted.length ? wanted : tokens;
  const ranked = pick(kb, words);
  // Only the best match can be the answer. When it is not convincing, a weaker one is not either.
  const sure = ranked.filter((r) => r.weighted >= ANSWER);
  const convinced = sure.length > 0 && enough(sure[0], words.length);
  const related = (top, rest) =>
    rest
      .filter((r) => r.weighted >= top.weighted * 0.6 && r.entry.url && r.entry.url !== top.entry.url)
      .slice(0, 3)
      .map((r) => r.entry);

  // "I need a website for a restaurant": the service, before a general answer that also says "website".
  if (needs) {
    // Someone asking for a thing means a service, so one of its words is enough ("a website for my restaurant"),
    // unless the request also names something no entry has a word for ("a game for the phone").
    const strange = wanted.some((tok) => !rarity(kb, tok));
    const fit = wanted.length ? pick(services, wanted).filter((r) => r.raw >= FIT) : [];
    const top = fit[0];
    if (top && (!strange || enough(top, wanted.length)) && (!sure.length || top.weighted >= sure[0].weighted * 0.8))
      return { kind: 'entry', entry: top.entry, related: related(top, fit.slice(1)) };
  }

  const offer = (list) => {
    const seen = new Set();
    return list
      .filter((r) => !r.entry.repository && !seen.has(r.entry.q) && seen.add(r.entry.q))
      .slice(0, 3)
      .map((r) => r.entry);
  };
  // One bare word that fits several entries about equally ("telefon", "sajt"): ask which is meant.
  if (words.length === 1 && sure.length > 1 && !sure[0].entry.repository) {
    const close = sure.filter((r) => r.weighted >= sure[0].weighted * 0.85);
    if (close.length > 1) return unsure(offer(close), false);
  }
  if (convinced) {
    const [top, ...rest] = sure;
    if (top.entry.repository) return { kind: 'project', entry: top.entry };
    return { kind: 'entry', entry: top.entry, related: related(top, rest) };
  }
  if (PERSON.test(text) && tokens.length <= 3) return { kind: 'human' };

  // Worth offering: it matched a telling word, or most of the question.
  const entries = offer(ranked.filter((r) => r.weighted >= SUGGEST && (r.key >= 0.5 || r.hits * 2 > words.length)));
  // One word that fits nothing ("test") is not a question about a project's documentation.
  return unsure(entries, tokens.length >= 2);
}

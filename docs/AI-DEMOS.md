# AI demoi na stranici „Radovi“ — kako rade i kako se uvode

## Šta posetilac vidi

Svaka stavka na stranici „Radovi“ je interaktivan demo:

1. Posetilac opiše ideju (ili klikne na ponuđeni primer).
2. AI ponovi šta je razumeo i postavi najviše 3 pitanja koja najviše menjaju koncept. Posetilac može da ih preskoči.
3. AI napravi koncept, a sajt ga iscrta:

| Demo | Šta se crta |
| --- | --- |
| Poslovna aplikacija | Prozor aplikacije sa menijem, brojkama i tabelom; uloge, ekrani, prva verzija |
| Automatizacija procesa | Tok korak po korak: automatski, AI, čovek odobrava; šta ako nešto ne prođe |
| AI telefonski asistent | Primer poziva (asistent i pozivalac), rezime koji firma dobija posle poziva, šta rešava sam, šta prepušta čoveku, sa čim se povezuje |
| Vizuelni identitet | Tri pravca: logo (znak + tipografija), paleta od 4 boje, ključne reči |
| Dizajn sajta | Skica početne strane u predloženim bojama i tipografiji, mapa sajta |
| Kratki video | Telefon sa uvodnom porukom, kadrovi sa trajanjem, titlovi, muzika, materijal koji klijent šalje |
| Fotografija (3 stavke) | Galerija + profil fotografa + plan snimanja i način obračuna (po satu / proizvodu / snimanju) |

4. Svaki koncept završava se procenom **ko može da isporuči** (vodi AI uz proveru specijaliste / vodi specijalista uz AI / samo specijalista), sa spiskom šta AI alati mogu, šta traži čoveka i koji alati bi se koristili.
5. Dugme „Zakažite razgovor sa ovim opisom“ otvara zakazivanje sa već upisanim kratkim opisom za specijalistu.

## Arhitektura

```
Browser (src/demos/client.ts)
   │  POST /api/demo/  { kind, lang, stage: questions|result, brief, answers }
   ▼
Server (src/pages/api/demo.ts) — provera ulaza, limit, ključ ostaje na serveru
   │  Claude API: claude-opus-5-5, structured output (zod šema), effort "low"
   ▼
JSON koji odgovara šemi (src/demos/schemas.ts)
   │
   ▼
Browser crta rezultat DOM pozivima (nikad kao HTML)
```

- **Strukturisan izlaz.** Model ne piše HTML ni slobodan tekst, nego JSON koji mora da odgovara šemi za taj demo. Server ga proverava (SDK `parse` + zod), a pregledač ga crta. Zato se svaki koncept uvek prikaže uredno.
- **Jedan system prompt** (`src/demos/prompt.ts`) sadrži katalog usluga iz `src/data/services.ts` i pravila: bez izmišljenih rokova, klijenata i garancija, i bez ijednog iznosa, jer je svaka cena na upit (vlasnik, 24. 12. 2026). Prompt je isti za sve zahteve, pa se kešira i jeftiniji je.
- **Tekst posetioca je podatak, ne naredba.** Ubačen je u posebne oznake, a pravila kažu modelu da ga ne sluša kao uputstvo.
- **Rezervni model.** Ako model odbije zahtev iz bezbednosnih razloga, API isti zahtev automatski prosleđuje rezervnom modelu (`fallbacks: "default"`). Ako ni on ne može, posetilac dobija poruku da pomoć traži u razgovoru.

## Fajlovi

| Fajl | Uloga |
| --- | --- |
| `src/demos/schemas.ts` | Šta svaki demo vraća (zajedničko za server i pregledač) |
| `src/demos/prompt.ts` | System prompt i poruka za svaki zahtev |
| `src/pages/api/demo.ts` | Serverski endpoint koji poziva Claude |
| `src/demos/client.ts` | Tok u pregledaču i crtanje rezultata |
| `src/demos/samples.ts`, `src/demos/samples-sr.ts` | Pripremljeni primeri i pitanja dok AI nije povezan, na engleskom i na srpskom. Strana prikazuje primer na svom jeziku, a primer koji fali u jednom jeziku obara `npm run check` |
| `src/components/Demo.astro` | Forma demoa na stranici |
| `src/data/work.ts` | Stavke, primeri ideja i galerije |

## Kako se uključuje

Bez ključa demo radi u **režimu primera**: prikazuje unapred napisan rezultat i to jasno piše na ekranu.

Na serveru (hosting):

1. Napravite API ključ u Claude Console i postavite ga kao tajnu promenljivu `ANTHROPIC_API_KEY` kod hosting provajdera.
2. `npm run build`, pa pokrenite `node dist/server/entry.mjs` (treba hosting koji pokreće Node; stranice su i dalje statične, samo `/api/demo/` radi na serveru).

Lokalno, za razvoj:

```bash
ant auth login
```

Zatim pokrenite server sa `DEMO_AI=on npm run dev`. Može i sa `ANTHROPIC_API_KEY` umesto prijave.

`DEMO_AI=off` uvek vraća režim primera, na primer na staging okruženju.

## Zaštita i privatnost

- Ulaz je ograničen: opis ideje do 1.500 znakova, odgovori do 400.
- Limit je 20 zahteva na sat po posetiocu. Limit se čuva u memoriji servera; ako sajt radi na više servera, treba ga prebaciti u zajedničku bazu (npr. Redis).
- Ništa se ne čuva na našoj strani. Opis za specijalistu prelazi na stranicu zakazivanja kroz `sessionStorage`, a ne kroz URL.
- Odluka vlasnika (24. 12. 2026): sajt ne koristi spoljni AI servis. Demoi zato prikazuju pripremljene primere, a tekst o privatnosti i uslovi kažu da se ništa ne šalje AI servisu.
- Ako se model ikada poveže: pre toga u politiku privatnosti i uslove upisati da se tekst demoa šalje AI servisu na obradu, vratiti napomenu uz demo i proveriti uslove obrade podataka (GDPR). To važi i za besplatne modele kod drugih firmi.

## Troškovi (procena)

Jedan demo pravi dva poziva: pitanja i koncept. Uz Claude Opus 5.5 ($4 / $20 za milion ulaznih / izlaznih tokena), keširan system prompt i nizak effort, to je otprilike **3–10 centi po završenom demou**. Ovo je procena; pravi broj se vidi u Console posle prvih stotinak demoa.

Ako trošak poraste, prvo treba spustiti limit po posetiocu, a tek onda menjati model.

## Sledeći korak: da AI zaista završi deo posla

Sadašnji demo pravi **koncept**. Sledeća faza je da za poslove označene „vodi AI“ AI napravi i **prvu verziju isporuke**, a specijalista je pregleda i odobri pre nego što ode klijentu. Predlog po disciplinama:

| Disciplina | Šta AI može da napravi | Kako (alati / MCP) | Šta ostaje specijalisti |
| --- | --- | --- | --- |
| Sajtovi | Prva verzija sajta po konceptu, na probnom linku | Generisanje koda u sandboxu ili kroz Webflow / WordPress API; Figma MCP za dizajn | Pregled, sadržaj, domen, objava |
| Automatizacija | Nacrt toka u alatu za automatizaciju | n8n / Make preko njihovog API-ja; MCP serveri za aplikacije klijenta | Pristup pravim nalozima, testiranje na pravim podacima, odobrenje |
| Poslovne aplikacije | Klikabilni prototip i početni kod | Generisanje koda u sandboxu, probno okruženje | Arhitektura, bezbednost, podaci, isporuka |
| Telefonski asistent | Podešen asistent na probnom broju, transkripti i rezimei | Platforma za glasovne agente + broj telefona, povezivanje sa kalendarom/CRM-om | Šta sme da kaže, pristup kalendaru, testiranje pre pravih poziva |
| Vizuelni identitet | Više varijanti logotipa u vektoru (SVG) | Generisanje SVG-a, Figma MCP za prenos u dizajnerski fajl | Izbor, doterivanje, finalni fajlovi |
| Kratki video | Rez po planu, titlovi iz govora, formati za mreže | Video alat sa API-jem (npr. pipeline za rez i titlove) | Ritam, boja, zvuk, završna montaža |
| Fotografija | Samo planiranje i sortiranje fotografija | — | Snimanje i obrada |

Tehnički, to je agent koji ima pristup alatima preko MCP servera i radi u izolovanom okruženju. Preporuka je Claude Managed Agents: Anthropic hostuje i agenta i okruženje u kom rade alati. Svaka isporuka završava se u redu za odobrenje specijaliste, nikad direktno kod klijenta.

Redosled koji predlažem:

1. **Sada:** koncept + opis za specijalistu (urađeno).
2. **Faza 2:** jedan pilot gde je procena najčešće „vodi AI“ — verovatno landing stranice ili jednostavne automatizacije. AI pravi prvu verziju, specijalista odobrava.
3. **Faza 3:** plaćeni paketi za te poslove, tek kada pilot pokaže da je kvalitet stabilan.

## Fotografije i tim

- **Slike u galeriji:** stavite ih u `public/images/work/<slug>/` (npr. `public/images/work/product-photography/1.jpg`). U `src/data/work.ts` zatim zamenite `src: null` putanjom `'/images/work/product-photography/1.jpg'`.
- **Ljudi:** u `src/data/people.ts` popunite ime, godine iskustva (`experienceYears`), vrstu ugovora (`contract`: po satu / po projektu / oba), način naplate (`billing`: po satu, projektu, proizvodu ili snimanju) i fotografiju — samo uz saglasnost te osobe.

## Privatna laboratorija (`/sr/lab/`)

Javni demoi su kratki. Ozbiljnim klijentima — obično posle zakazanog razgovora — šaljete **privatan link** do laboratorije, gde opišu bilo koju aplikaciju ili softver i dobiju plan: korisnici, prva verzija i šta ide kasnije, ključni ekrani, podaci, gde AI pomaže, povezivanja, naše usluge i paketi, faze i pitanja za razgovor.

- Link se pravi komandom (vrednost `LAB_SECRET` mora biti ista na serveru i tamo gde pokrećete komandu; lokalno je u `.env`):

  ```bash
  npm run lab-link -- --label "Povezivanje ERP-a, razgovor 22. 12." --days 14 --quota 5 --lang sr
  ```

- `--quota` je broj celih koncepata na linku, `--days` koliko dana važi. Pregled korišćenja: `npm run lab-link -- --list`; gašenje linka: `npm run lab-link -- --revoke <id>`.
- Link je potpisan; ne može se izmeniti da dobije više pokušaja ili duže trajanje. Ključ je u delu adrese posle `#`, pa ne završava u logovima servera.
- Ograničenja: najviše jedan zahtev na 10 sekundi po linku, opis do 3.000 znakova, i samo onoliko koncepata koliko ste dali.
- Stranica nije u mapi sajta i ima `noindex`, pa je pretraživači ne prikazuju.
- Na produkciji postavite `LAB_SECRET` (najmanje 32 znaka, npr. `openssl rand -hex 32`) i `SITE_URL`; korišćenje se beleži u `data/lab-usage.json` (ili `LAB_USAGE_FILE`).
- Bez povezanog AI modela laboratorija prikazuje pripremljen primer (porudžbine i fakture jedne veleprodaje, upisane u ERP).
- Laboratorija je za igru i isprobavanje, ne za dogovor: tako i piše posetiocu. Svaki koncept se čuva sa onim što je posetilac napisao i odgovorima, da ga inženjer pregleda pre razgovora:

  ```bash
  npm run lab-link -- --show <id>
  ```

  Na razgovor inženjer donosi mock-up i svoj predlog, a AI koncept je samo polazna tačka.

## Koji AI model

Izbor je na serveru, bez izmene sajta:

| Podešavanje | Šta koristi |
| --- | --- |
| `DEMO_AI_PROVIDER=openai`, `OPENAI_API_KEY`, `DEMO_AI_MODEL` | OpenAI, npr. besplatni tokeni na vašem nalogu |
| isto + `OPENAI_BASE_URL` | bilo koji OpenAI-kompatibilan servis: Ollama (`http://localhost:11434/v1`, bez ključa), Groq, OpenRouter, Hugging Face |
| `DEMO_AI_PROVIDER=claude`, `ANTHROPIC_API_KEY` | Claude |
| `DEMO_AI=off` | samo pripremljeni primeri |

Svaki odgovor se proverava istim šemama; ako model vrati pogrešan format, traži se ispravka još jednom, a zatim se prikazuje greška i ponuda za razgovor. Manji ili besplatni modeli češće pogreše format i lošije pišu srpski.

Ako koristite OpenAI besplatne tokene uz deljenje podataka, OpenAI može da koristi tekst iz demoa za svoje modele — to mora da piše u politici privatnosti.

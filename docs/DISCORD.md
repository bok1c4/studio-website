# Discord: upiti sa sajta

Sve što posetilac pošalje sa sajta stiže u privatni Discord kanal koji vidi samo tim:

| Odakle | Kako izgleda u Discordu |
|---|---|
| Zakazivanje razgovora (`/sr/book/`) | „Novi zahtev za razgovor“, sa opisom, linkovima i fajlovima |
| Opis iz asistenta na sajtu, planera za dizajn/fotografiju ili AI demoa | isto, preko formulara za zakazivanje; u postu piše gde je opis nastao, a opis iz asistenta ima i svoju oznaku |
| Kontakt formular (`/sr/contact/`) | „Pitanje · ime“, sa temom i porukom |
| Hitan zahtev sa kontakt stranice | „HITNO · ime“, sa telefonom i od kada traje; poziva dežurne i šalje obaveštenje na telefon (`docs/ONCALL.md`) |
| Novi koncept u privatnoj laboratoriji | „Laboratorija · naziv linka“, kratko obaveštenje i `koncept.json`, bez pinga |

Formulari šalju na `/api/brief/` (polje `kind`: `booking` ili `question`). Server proveri polja i fajlove, pa bot objavi post. Laboratorija javlja iz `/api/demo/` posle svakog novog koncepta; ako Discord ne radi, laboratorija radi dalje.

Zahtev za razgovor postaje jedna tema (post u forumu ili nit u tekstualnom kanalu) sa:

- kratkim pregledom: ime, imejl, firma, za firmu ili lično, usluga, željeni termin, jezik razgovora, da li traži predlog pre razgovora
- opisom projekta, tačno kako ga je posetilac napisao
- linkovima (bez pregleda, Discord ih ne otvara)
- spiskom fajlova: šta je pročitano iz svakog, i koji su odbijeni i zašto
- fajlovima koji su prošli proveru (`src/lib/read-files.ts`), smanjenim kako piše u odeljku 5, i jednim `procitano-iz-fajlova.txt` sa tekstom izvučenim iz njih
- za svaki fajl: originalna veličina i veličina posle kompresije

Tekst posetioca i iz fajlova je samo podatak. Bot ga escape-uje (nema markdowna, maskiranih linkova ni pominjanja `@everyone`), a pominjanja su isključena u svakoj poruci. Ako ga kasnije dajete AI modelu, dajte ga kao citat, nikad kao uputstva.

## 1. Napravite bota

1. Otvorite <https://discord.com/developers/applications> i kliknite **New Application**. Ime može biti npr. „Studio bot“.
2. U delu **Bot** kliknite **Reset Token** i kopirajte token. Token ide samo u `.env` na serveru. Ne šaljite ga u čet, imejl ni u git.
3. U istom delu isključite **Public Bot**, da niko drugi ne može da ga doda na svoj server.
4. **Privileged Gateway Intents** ne trebaju (bot ne čita poruke, samo piše).
5. U **OAuth2 → URL Generator** izaberite scope `bot` i ova prava, pa otvorite link i dodajte bota na svoj server:
   - View Channels
   - Send Messages
   - Send Messages in Threads
   - Create Public Threads (za forum i niti u kanalu)
   - Attach Files

Ništa više. Bot ne treba Administrator, Manage Channels, Manage Roles ni Mention Everyone.

## 2. Kanali i uloge

Raspored servera „Kibnet Studio“ od 24. 12. 2026:

| Kategorija | Kanali | Ko vidi | Ko piše |
|---|---|---|---|
| **INFO** | `#dobrodošli`, `#pravila`, `#najave` | svi | samo `@Tim` |
| **SRBIJA** | `#chat-sr`, `#pitanja` (forum), „Razgovor“ (glasovni) | svi | svi |
| **INTERNATIONAL** | `#chat-en`, `#questions` (forum), „Voice“ (glasovni) | svi | svi |
| **TIM** | `#upiti` (forum), `#tim-chat`, „Sastanak“ (glasovni), `#arhiva-proba` | samo `@Tim` i bot | bot otvara teme u `#upiti`, `@Tim` odgovara |

SRBIJA je za klijente iz Srbije i razgovor na srpskom, INTERNATIONAL za strane klijente i razgovor na engleskom. INFO je zajednički: dobrodošlica i pravila su objavljeni na oba jezika, u jednoj poruci po kanalu. Obe sekcije vide svi članovi. `#arhiva-proba` je stari `#general`, sa probnim upitima iz vremena pre foruma.

Uloge, odozgo nadole:

- Uloga bota: dobija je sam. Na nivou servera ima samo **Send Messages**, a ostalo joj daje kategorija TIM.
- `@Osnivač`: samo oznaka, bez prava.
- `@Tim`: svi iz studija i konsultanti koji rade na upitima. Vidi kategoriju TIM, piše u INFO, sme da pravi pozivnice, briše poruke i uređuje teme.
- `@Softver`, `@Dizajn`, `@Video`, `@Foto`: bez prava. Služe da zahtev pinguje ljude koji rade tu oblast (`DISCORD_AREA_ROLE_IDS`).

`@everyone` čita i piše u javnim kanalima, ali ne pravi pozivnice i ne može da pinguje `@everyone`. Za pisanje treba potvrđen imejl na Discord nalogu. Obaveštenja su podrazumevano samo za pominjanja.

Oznake u forumu `#upiti`: po vrsti posta („Zakazivanje“, „Asistent“, „Pitanje“, „Laboratorija“) i po statusu posla („Novo“, „Ponuda poslata“, „U radu“, „Za naplatu“, „Plaćeno“, „Zatvoreno“).

Kako je raspored napravljen: bot je 24. 12. 2026. privremeno dobio **Administrator**, jednokratna skripta je kroz Discord API napravila uloge, kategorije, kanale i oznake, pa mu je pravo odmah skinuto i to je provereno kroz API. Sekcije SRBIJA i INTERNATIONAL vlasnik je napravio ručno. Bot za rad ne treba ništa preko onoga iz odeljka 1.

Novi član tima dobija `@Tim` i ulogu svoje oblasti. Stalna pozivnica za zajednicu još nije napravljena.

Kako da kanal za upite bude privatan:

1. Napravite kategoriju **TIM**. U **Permissions** za `@everyone` isključite **View Channel**.
2. Za `@Tim` uključite **View Channel**, **Send Messages**, **Send Messages in Posts/Threads**.
3. Za ulogu bota uključite **View Channel**, **Send Messages**, **Send Messages in Posts/Threads**, **Create Posts** (u forumu), **Attach Files**.
4. Kanal `#upiti` napravite kao **Forum** u toj kategoriji, sa **Sync permissions**.
5. Po želji u forumu napravite oznake (tags). Sajt koristi one iz spiska iznad.

Može i običan tekstualni kanal umesto foruma: tada bot objavi kratak pregled kao poruku i ispod nje otvori nit sa ostatkom.

## 3. Podešavanja na serveru (`.env`)

U Discordu uključite **User Settings → Advanced → Developer Mode**, pa desnim klikom na kanal / ulogu / oznaku izaberite **Copy ID**.

```
DISCORD_BOT_TOKEN=...             # token iz koraka 1 (obavezno)
DISCORD_BRIEFS_CHANNEL_ID=...     # ID kanala #upiti (obavezno)
DISCORD_BRIEFS_TAG_IDS=...        # ID oznake u forumu, npr. „Novo“; više njih odvojite zarezom (nije obavezno)
DISCORD_BRIEFS_NOTIFY_ROLE_ID=... # ID uloge @Tim, ako želite obaveštenje za svaki upit (nije obavezno)
DISCORD_AREA_ROLE_IDS=...         # uloga po oblasti: software-engineering=ID,design-branding=ID,video-editing=ID,photography=ID (nije obavezno)
DISCORD_UPLOAD_LIMIT_MB=10        # najveći fajl (i zbir fajlova u jednoj poruci) koji bot kači; vidi odeljak 5 (nije obavezno)
DISCORD_LAB_CHANNEL_ID=...        # poseban kanal za laboratoriju; bez njega ide u #upiti (nije obavezno)
DISCORD_TAGS_BOOKING=...          # oznaka za zahteve za razgovor (nije obavezno)
DISCORD_TAGS_ASSISTANT=...        # oznaka za zahteve čiji je opis nastao u asistentu (nije obavezno)
DISCORD_TAGS_QUESTION=...         # oznaka za pitanja sa kontakt stranice (nije obavezno)
DISCORD_TAGS_LAB=...              # oznaka za koncepte iz laboratorije (nije obavezno)
DISCORD_STATUS_TAGS=...           # oznake po statusu: new:ID,offer:ID,working:ID,billing:ID,paid:ID,closed:ID; vidi PAYMENTS.md (nije obavezno)

FILES_SECRET=...                  # nasumičan tekst od bar 32 znaka, za linkove ka velikim fajlovima (vidi odeljak 6)
FILES_DIR=data/uploads            # gde se čuvaju veliki fajlovi (nije obavezno)
FILES_MAX_MB=2048                 # najviše prostora za velike fajlove (nije obavezno)
SITE_URL=https://vas-domen.rs     # adresa sajta za linkove u Discordu (preporučeno)
```

Zahtev za razgovor pinguje ulogu svoje oblasti iz `DISCORD_AREA_ROLE_IDS` (`@Softver`, `@Dizajn`, `@Video`, `@Foto`). Post bez oblasti, npr. pitanje sa kontakt stranice, pinguje ulogu iz `DISCORD_BRIEFS_NOTIFY_ROLE_ID` (`@Tim`). Na serveru „Kibnet Studio“ su od 24. 12. 2026. podešeni kanal `#upiti`, obe vrste uloga, četiri oznake po vrsti posta i šest oznaka po statusu, lokalno i na Railway-u. ID-jevi nisu tajna, ali ne idu u git.

Oznake (tags) važe samo u forumu. Na jedan post idu najviše 5 oznaka: one iz `DISCORD_BRIEFS_TAG_IDS` i oznaka za tu vrstu posta. `FILES_SECRET` napravite ovako: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

Server čita `.env` iz foldera iz kog se pokreće (`node dist/server/entry.mjs`). Promena važi posle restarta. Ako `DISCORD_BOT_TOKEN` ili `DISCORD_BRIEFS_CHANNEL_ID` fale, formular posetiocu kaže da slanje nije uspelo, a u logu servera piše šta fali. Token se nikad ne upisuje u log.

Ako je token negde procureo: u Developer Portalu kliknite **Reset Token**, upišite novi u `.env` i restartujte server.

## 4. Ograničenja

- Do 5 zahteva na sat po posetiocu i 60 na sat za ceo sajt (`src/pages/api/brief.ts`), zajedno za zakazivanje i kontakt. Iznad toga posetilac dobija poruku da pokuša kasnije.
- Do 5 fajlova, 10 MB po fajlu, 25 MB ukupno (isto kao pri čitanju fajlova u asistentu). Veći fajlovi, do 100 MB, idu u Cloudflare R2: [FILES.md](./FILES.md).
- Polje koje ljudi ne vide (`website`) hvata botove: takav zahtev se tiho odbaci.
- Brojanje je u memoriji; ako sajt radi na više servera, treba deljeno skladište (npr. Redis).

## 5. Limiti Discorda i kompresija

Šta piše u Discord dokumentaciji (proveren 19. 12. 2026, <https://docs.discord.com/developers/reference#uploading-files>):

- Limit važi za svaki fajl posebno. Podrazumevano je **20 MiB** za sve, a može biti veći zavisno od Nitra ili nivoa boosta servera. Tačne brojke za nivoe boosta (često se navodi 50 MB na nivou 2 i 100 MB na nivou 3) **nisu proverene**: stranica sa pogodnostima boosta nije bila dostupna, a dokumentacija za programere ih ne navodi. Nije navedeno ni da li boost važi i za botove.
- Ceo zahtev (jedna poruka sa svim fajlovima) može imati najviše 25 MiB. Ovo piše u opisu slanja poruka, ali rečenica nije potvrđena doslovno, pa je smatrajte neproverenom.
- Do 10 fajlova po poruci: **nije provereno** u dokumentaciji, ali bot ionako šalje najviše 10 po poruci.
- Poruka ima najviše 2000 znakova, naziv posta najviše 100 (provereno).

Zato je `DISCORD_UPLOAD_LIMIT_MB` podrazumevano 10: to sigurno prolazi. Kad probate sa pravim botom, možete da ga podignete na 20. Server nikad ne ide preko 24, zbog limita od 25 MiB po zahtevu. Ako je fajl ipak prevelik i Discord ga odbije, u temi piše koji fajl fali.

Pre slanja (`src/lib/compress.ts`):

- **Slike** (PNG, JPEG, WebP): najduža strana najviše 2560 px, kvalitet 82. Slika sa providnošću postaje WebP, ostale JPEG. EXIF, GPS i ostali skriveni podaci se uvek brišu. Ako je original već bio manji, šalje se u istom formatu i veličini, ali opet bez tih podataka.
- **TXT, CSV, MD** veći od 1 MB pakuju se u `.zip`.
- **PDF, Word, Excel** su već kompresovani i idu bez izmena.

## 6. Fajlovi preveliki za Discord

Fajlovi preko 10 MB koje posetilac izabere u formi idu u Cloudflare R2 i opisani su u [FILES.md](./FILES.md). Ovaj odeljak važi za fajl koji je stigao uz zahtev, a bot ga ipak ne može da okači.

Ako je fajl i posle kompresije veći od `DISCORD_UPLOAD_LIMIT_MB`:

1. Server ga sačuva u `data/uploads/<nasumičan id>/` (van `dist/client`, pa ga web server ne deli sam od sebe).
2. U post ide link oblika `https://vas-domen.rs/files/<id>/?e=<rok>&k=<potpis>`. Potpis pravi `FILES_SECRET`, pa link ne može da se pogodi ni da mu se produži rok.
3. Stranica na linku prikazuje PDF u pregledaču koji je ugrađen u browser, sliku direktno, tekst kao običan tekst, a ostalo (Word, Excel, zip) samo za preuzimanje. Stranica se ne kešira, ne indeksira i ne šalje link dalje kao referrer.
4. Posle 30 dana link prestaje da radi i fajl se briše: pri pokretanju servera, na svakih 6 sati dok radi, i ručno ili iz crona sa `node scripts/clean-uploads.mjs`, npr. `0 4 * * *  cd /putanja/do/sajta && node scripts/clean-uploads.mjs`.
5. Kada je folder pun (`FILES_MAX_MB`, podrazumevano 2 GB), novi veliki fajlovi se ne čuvaju, a u postu piše da fajl treba tražiti imejlom.

Bez `FILES_SECRET` ništa se ne čuva: u postu piše koji fajl fali.

Link je ključ: ko ga ima, vidi fajl do isteka roka. Zato ga ne delite van kanala za tim. Ako sajt ide iza nginx-a, prosledite pravu adresu: `proxy_set_header Host $host;` (vidi `astro.config.mjs`, `security.allowedDomains`).

## 7. Provera bez pravog tokena

`scripts/test-brief.mjs` pokreće izgrađen server sa lažnim Discord API-jem i lažnim AI modelom, pa proveri: zahtev sa fajlovima i odbijenim fajlom, smanjivanje slika i brisanje EXIF/GPS, pakovanje velikog CSV-a, opis iz asistenta, veliki fajl sa linkom, istekao, lažan i `..` link, brisanje posle 30 dana, kontakt pitanje, koncept iz laboratorije, bot polje, grešku Discorda, previše zahteva. Veliki fajlovi se u testu čuvaju u privremenom folderu koji se na kraju briše.

```
npm run build
node scripts/test-brief.mjs
```

## Kasnije

- Bot koji radi stalno (gateway), npr. da tim iz Discorda pošalje odgovor posetiocu imejlom.
- Uloga po jeziku, ako svaka sekcija (SRBIJA, INTERNATIONAL) treba da se vidi samo svojim članovima.

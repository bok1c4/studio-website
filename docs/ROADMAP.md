# Plan do objave i posle nje

Cilj: sajt na domenu za oko četiri nedelje, pa fokus na konsultacije, kontakt sa klijentima i marketing. Datumi su predlog i računaju 1, 2. i 7. januar kao neradne dane. Pomerite ih kako vam odgovara.

Oznake: **[mi]** radi tim, **[pravnik]** traži pravni pregled, **[kod]** izmena u ovom repozitorijumu.

## Nedelja 1: 21. do 27. decembar. Osnova

- [ ] **[mi]** GitHub organizacija studija i privatan repozitorijum, ovaj kod prebačen u nju.
- [ ] **[mi]** Konačan naziv studija. Od njega zavise domen, logo, LinkedIn i GitHub.
- [ ] **[mi]** Domen i hosting. Treba server koji pokreće Node 20 (VPS, npr. Hetzner ili domaći provajder), sa HTTPS-om.
- [ ] **[mi]** Podaci o firmi za sajt: pun naziv, PIB, matični broj, adresa, kontakt imejl i telefon. Traži ih Zakon o elektronskoj trgovini.
- [ ] **[mi]** Discord: privatni forum `#upiti` u kategoriji TIM, bot ima pristup, ID kanala u `.env`. Upiti sada idu u `#general`.
- [ ] **[mi]** `FILES_SECRET` u `.env` (bar 32 nasumična znaka), da bi radili linkovi za velike fajlove.
- [ ] **[mi]** Ključ za AI (Anthropic ili OpenAI) sa mesečnim limitom potrošnje kod provajdera.
- [ ] **[kod]** Proba demoa i laboratorije sa pravim modelom. Do sada nije urađena.
- [ ] **[pravnik]** Poslati nacrte: politika privatnosti, uslovi korišćenja, tekstovi o kripto uslugama i SIM paketima.

## Nedelja 2: 28. decembar do 3. januara. Sadržaj

- [ ] **[mi]** Potvrda cena i paketa, sa PDV-om ili bez njega. Posle toga `approved: true` po usluzi.
- [ ] **[mi]** Konsultanti koji su na sajtu od prvog dana: pisana saglasnost za ime, fotografiju i godine iskustva. Vidi „Dodavanje konsultanta“ ispod.
- [ ] **[mi]** Adrese za SimpleX i XMPP u `src/data/channels.ts`, link ka Discord zajednici.
- [ ] **[mi]** Fotografije: tim, oprema, primeri proizvoda (samo uz saglasnost ljudi na slikama).
- [ ] **[mi]** LinkedIn stranica firme i profili konsultanata, sa linkom na sajt.
- [ ] **[mi]** Neko kome je srpski posao pregleda srpski tekst.
- [ ] **[kod]** Cloudflare Turnstile na formularima, fajlovima i demoima (traži besplatan Cloudflare nalog).

## Nedelja 3: 4. do 10. januara. Postavljanje na server

- [ ] **[kod]** Pravi domen u `astro.config.mjs` (`site`) i `SITE_URL`.
- [ ] **[kod]** Konačni tekstovi privatnosti i uslova od pravnika na sajtu, na oba jezika.
- [ ] **[mi]** Server: nginx sa `X-Forwarded-For $remote_addr` i `Host $host`, Node kao servis (systemd ili pm2), automatsko pokretanje posle restarta.
- [ ] **[mi]** Rezervna kopija foldera `data/` i cron za `npm run clean-uploads` jednom dnevno.
- [ ] **[mi]** Probni sajt na poddomenu (npr. `staging.`) sa `robots.txt` koji zabranjuje indeksiranje.
- [ ] **[mi]** Prolazak kroz sve: zakazivanje, kontakt, asistent, fajlovi, demo, laboratorija, oba jezika, obe teme, telefon.

## Nedelja 4: 11. do 17. januara. Objava

- [ ] **[kod]** `site.draft = false`, uklonjene oznake „radna cena“ i traka „Radna verzija“.
- [ ] **[kod]** `robots.txt` dozvoljava indeksiranje, mapa sajta prijavljena u Google Search Console.
- [ ] **[mi]** Discord Developer Portal: linkovi na politiku privatnosti i uslove korišćenja (General Information).
- [ ] **[mi]** Discord zajednica otvorena: pravila, uloge `@Tim` i `@Član`, onboarding.
- [ ] **[mi]** Objava na LinkedIn-u i u Discord zajednici.

## Posle objave

- Kontakt sa klijentima, konsultacije i marketing.
- Kalendar za zakazivanje (Cal.com, Calendly ili Google Calendar). Menja se samo `getAvailability()` u `src/scripts/slots.ts`.
- Discord zajednica preko API-ja: bot za forum i čet (dobrodošlica, uloge, sažeci dugih tema), posle prvih članova.
- Pravi radovi i reference umesto primera, uz pisanu dozvolu klijenata.
- Analitika poseta samo ako zaista treba. Tada ide i baner za kolačiće.

## Dodavanje konsultanta

1. Pisana saglasnost za javni profil: ime, fotografija, godine iskustva, iskustvo koje sme da se pominje.
2. Profil u `src/data/people.ts`: oblast, sistemi na kojima radi (`systems`: `web`, `ai`, `infra`), način naplate.
3. Iskustvo u `src/data/experience.ts` i njegov `id` u `work` kod konsultanta.
4. Discord: uloga `@Tim`, da vidi `#upiti`.
5. GitHub: član organizacije sa pristupom samo repozitorijumima na kojima radi.
6. LinkedIn: povezan sa stranicom firme.

## Šta je već urađeno

Pregled po commit-ovima je u istoriji gita. Ukratko:

- sajt na dva jezika, svetla i tamna tema (sintvejv), pet oblasti usluga sa tabovima i značkama tima
- asistent koji odgovara iz baze znanja i vodi posetioca do opisa za programera
- bezbedno čitanje dokumenata, kompresija slika, linkovi za velike fajlove
- zakazivanje sa terminima posle vremena za pripremu, kontakt formular, slanje na Discord
- AI demoi, vodiči za dizajn i fotografiju, privatna laboratorija sa potpisanim linkovima
- ograničenja broja zahteva i potrošnje, provera porekla zahteva
- pregled koda i ispravke nalaza, prepis teksta da zvuči prirodno

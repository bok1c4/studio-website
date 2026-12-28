# studio-website

Sajt studija Kibnet za IT konsalting i rešenja: softversko inženjerstvo, dizajn, video i fotografija, na srpskom i engleskom.

[![ci](https://github.com/bok1c4/studio-website/actions/workflows/ci.yml/badge.svg)](https://github.com/bok1c4/studio-website/actions/workflows/ci.yml)
[![licenca: MIT](https://img.shields.io/github/license/bok1c4/studio-website?label=licenca)](./LICENSE)
[![verzija](https://img.shields.io/github/v/tag/bok1c4/studio-website?sort=semver&label=verzija)](./CHANGELOG.md)
[![kibnet.rs](https://img.shields.io/website?url=https%3A%2F%2Fkibnet.rs&label=kibnet.rs&up_message=radi&down_message=ne%20radi)](https://kibnet.rs)

`web` · `Astro` `TypeScript` `Node` `Discord API` · status: sajt je živ na <https://kibnet.rs>

> **Jezik** · [English](./README.md) · [Srpski](./README.sr.md)
>
> **Radite na ovome?** Počnite od [STATUS.md](./STATUS.md): šta je gotovo, ko na šta čeka, plan, verzije i deploy.

## Šta je ovo

Prezentacioni sajt studija čiji specijalisti rade kao konsultanti po ugovoru. Posetilac čita o četiri oblasti usluga, vidi ko radi posao, proba AI demoe, pita asistenta, opiše projekat uz njegova pitanja, priloži dokumenta i zakaže besplatan razgovor. Sve što pošalje stiže timu kao objava u privatnom Discord kanalu. Sve cene su na upit, pa sajt ne prikazuje iznose.

Još nije uključeno: linkovi za plaćanje su napravljeni, ali njihova podešavanja nisu popunjena, a termini za dizajn, video i fotografiju su primeri dok se ne poveže taj kalendar.

## Kako radi

```mermaid
flowchart LR
  V(["Posetilac"])
  subgraph S["Node server (Astro)"]
    P["Statične stranice<br/>EN i SR"]
    A["/api/assistant<br/>odgovori iz baze znanja"]
    D["/api/demo, /api/lab<br/>AI demoi, privatna laboratorija"]
    F["/api/files<br/>čita dokumenta u memoriji"]
    K["/api/slots<br/>slobodni termini za razgovor"]
    B["/api/brief<br/>zakazivanje i kontakt"]
    U["/api/upload, /files/id<br/>veliki fajlovi, potpisani linkovi"]
  end
  AI[("AI model<br/>Claude ili OpenAI-kompatibilan")]
  GC[("Google kalendar")]
  R2[("Cloudflare R2")]
  DC[("Discord<br/>privatni kanal")]
  V --> P & A & D & F & K & B
  A & D --> AI
  K --> GC
  B --> DC
  V -. "fajl veći od 10 MB" .-> U
  U --> R2
  DC -. "tim otvara" .-> U
```

- **Stranice** se prave unapred, na srpskom i engleskom, sa svetlom i tamnom temom.
- **Asistent** odgovara iz baze znanja koju build upisuje u `/<lang>/knowledge.json`, pa većini odgovora ne treba AI model. Server pita model samo kada asistent nije siguran, a model sme da odgovori samo iz odlomaka baze znanja koje mu server pošalje. Cenu nikada ne navodi. Ograničenja po posetiocu i po danu su u [docs/ASSISTANT-AI.md](./docs/ASSISTANT-AI.md).
- **Demoi i privatna laboratorija** mogu da pozovu AI model na serveru. Bez ključa, ili uz `DEMO_AI=off`, prikazuju pripremljene primere i to piše na ekranu; tako javni demoi rade na živom sajtu. Privatna laboratorija se otvara samo preko potpisanog linka sa rokom i kvotom.
- **Zakazivanje** nudi radne dane u 10, 13 i 17 časova po beogradskom vremenu, najranije za dva dana. Kada je Google kalendar povezan, zauzeti termini se ne nude. Bez njega na stranici piše da su termini primeri ([docs/CALENDAR.md](./docs/CALENDAR.md)).
- **Fajlovi** se proveravaju po sadržaju, ne po nastavku. Makroi, HTML i programi se odbijaju, a tekst iz fajla se nikada ne tretira kao uputstvo. Sa slika se brišu EXIF i GPS podaci i smanjuju se pre slanja na Discord. Fajl veći od 10 MB ide iz pregledača pravo u Cloudflare R2, gde se čuva 14 dana, a u Discord objavu ide privatni link ([docs/FILES.md](./docs/FILES.md)). Bez R2, fajl prevelik za Discord čuva se na serveru 30 dana iza potpisanog linka.
- **Provera da je posetilac čovek** (Cloudflare Turnstile) čuva formulare i AI putanje kada su njena dva ključa upisana.
- **Plaćanje**: link za plaćanje otvara stranicu sa brojem fakture, iznosom i načinom plaćanja, uplatom na račun ili kriptom preko BTCPay Servera. Sajt nikada ne drži novac ni ključeve ([docs/PAYMENTS.md](./docs/PAYMENTS.md)).
- **Ograničenja** po posetiocu i za ceo sajt, na sat, čuvaju se u memoriji:

| Putanja | Po posetiocu | Ceo sajt |
| --- | --- | --- |
| `/api/assistant/` | 40 | 800 |
| `/api/demo/` | 20 | 300 |
| `/api/files/` | 10 | 200 |
| `/api/upload/` | 6 | 60 |
| `/api/brief/` | 5 | 60 |
| `/api/slots/`, `/api/sources/` | 60 | 2000 |

Ograničenja po posetiocu se vode po adresi posetioca. Iza proxy-ja, proxy mora da upiše pravu adresu u `X-Forwarded-For` i da prosledi host; na Railway-u `server.mjs` uzima adresu iz zaglavlja same platforme.

## Pokretanje

Treba Node 22 ili noviji.

```bash
npm install
cp .env.example .env     # popunite šta vam treba; za pregled ne treba ništa
npm run dev              # http://localhost:4321
npm run check            # provera tipova
npm test                 # build, pa devet test skripti sa lažnim API-jima, bez mreže
npm run build && node scripts/test-pay.mjs   # jedna test skripta; rade nad dist/
npm start                # gotov sajt, kao na serveru (server.mjs)
```

Bez ključeva sve radi u prikaznom režimu: demoi pokazuju pripremljene primere, asistent odgovara samo iz baze znanja, a formulari javljaju da slanje nije podešeno.

Skripte za tim:

```bash
npm run lab-link -- --label "Klijent, datum razgovora"   # privatni link za laboratoriju
npm run pay-link -- --list                                # linkovi za plaćanje; na vrhu skripte piše kako se pravi novi
npm run sync-sources                                      # osvežava asistentovu kopiju odobrenih javnih dokumenata
npm run discord-commands                                  # prijavljuje komande tima na Discordu
npm run indexnow                                          # javlja pretraživačima da su se stranice promenile
```

## Gde je šta

| Šta | Fajl |
| --- | --- |
| Usluge i paketi (EN + SR), bez iznosa | `src/data/services.ts` |
| Tim i konsultanti, za koga su radili | `src/data/people.ts`, `src/data/experience.ts` |
| Radovi i AI demoi | `src/data/work.ts`, `src/demos/`, `src/pages/api/demo.ts` |
| Baza znanja asistenta i reči za pretragu | `src/data/knowledge.ts`, `src/data/searchWords.ts` |
| Asistent: izbor odgovora, AI korak, ograničenja po posetiocu | `src/lib/assistant-match.mjs`, `src/lib/assistant-ai.mjs`, `src/lib/visitor-limits.mjs` |
| Asistent u pregledaču i vođeni opis projekta | `src/scripts/site.ts`, `src/scripts/assistant-brief.ts` |
| Termini i kalendar | `src/lib/slot-grid.ts`, `src/lib/calendar.ts`, `src/pages/api/slots.ts` |
| Kanali za kontakt | `src/data/channels.ts` |
| Alati i logoi („Čime gradimo“) | `src/data/tech.ts` |
| Tekstovi interfejsa (EN + SR) | `src/i18n/ui.ts` |
| Boje, tipografija, raspored, teme | `src/styles/global.css` |
| Naziv firme, kontakt, prekidači za radnu verziju | `src/data/site.ts` |
| Discord objave, kompresija, sačuvani fajlovi, R2 | `src/lib/discord.ts`, `src/lib/compress.ts`, `src/lib/stored-files.mjs`, `src/lib/r2.ts` |
| Linkovi za plaćanje i fakture | `src/lib/payments.ts`, `src/lib/invoices.mjs`, `src/pages/pay/` |
| Podaci za pretraživače | `src/lib/schema.ts`, `src/pages/robots.txt.ts` |
| Podešavanja servera, samo nazivi | `.env.example` |

## Dokumentacija

- [STATUS.md](./STATUS.md): stanje, zadaci vlasnika, plan, verzije, deploy, dodavanje konsultanta
- [CHANGELOG.md](./CHANGELOG.md): promene po verzijama
- [CLAUDE.md](./CLAUDE.md): pravila za rad na ovom repozitorijumu
- [docs/VOICE.md](./docs/VOICE.md): kako sajt zvuči i ista reč za istu stvar na oba jezika (engleski)
- [docs/DISCORD.md](./docs/DISCORD.md): bot, kanali, uloge i podešavanja
- [docs/ONCALL.md](./docs/ONCALL.md): hitni zahtevi, uloga dežurnih i obaveštenje na telefon
- [docs/AI-DEMOS.md](./docs/AI-DEMOS.md): AI demoi, privatna laboratorija i izbor modela
- [docs/ASSISTANT-AI.md](./docs/ASSISTANT-AI.md): AI model u asistentu
- [docs/CALENDAR.md](./docs/CALENDAR.md): slobodni termini iz Google kalendara
- [docs/FILES.md](./docs/FILES.md): veliki fajlovi preko Cloudflare R2
- [docs/PAYMENTS.md](./docs/PAYMENTS.md): linkovi za plaćanje i statusi posla

## CI i deploy

- Svaka izmena ide kroz granu i pull request. Za main treba pregled vlasnika i prolaz provere `ci`.
- `ci` radi na svakom pull requestu i na svakom slanju na main: tipovi, build, devet test skripti i provera ključeva u istoriji.
- `scan` jednom nedeljno proverava ključeve u svim granama i oznakama.
- Sajt radi na Railway-u i objavljuje se iz main-a. Verzije su oznake `vX.Y.Z` na main-u, sa unosom u [CHANGELOG.md](./CHANGELOG.md). Workflow `deploy`, koji oznaku verzije šalje na sopstveni server, isključen je; podešavanje je u [STATUS.md](./STATUS.md#deploy).

## Licenca

Kod u ovom repozitorijumu je pod [MIT licencom](./LICENSE): smete da ga koristite, menjate i gradite na njemu.

Licenca pokriva kod, a ne ono što sajt kaže i prikazuje. Ovo ostaje Kibnetovo, sva prava zadržana:

- ime Kibnet, njegov znak i ikone, i slike za pregled linka (`public/favicon.svg`, fajlovi ikona i `public/og-*.png`);
- tekstovi sajta, a to su tekstovi u `src/data/`, `src/i18n/` i `src/demos/`;
- fotografije ljudi u `public/images/team/` i video snimci u `public/video/`.

Imena i logoi drugih firmi koji se vide na sajtu dolaze iz Simple Icons i ostaju žigovi svojih vlasnika. Fontovi dolaze iz Fontsource paketa, pod njihovim licencama.

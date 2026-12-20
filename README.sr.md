# studio-website

Prezentacioni sajt studija za IT konsalting i rešenja: softversko inženjerstvo (web, AI i automatizacija, infrastruktura i bezbednost), dizajn, video i fotografija. Sajt je na srpskom i engleskom, ima svetlu i tamnu temu, asistenta koji pomaže posetiocu da opiše ideju, AI demoe i zakazivanje razgovora. Upiti stižu timu na Discord.

Ime studija i asistenta je Kibnet (izabrano 19. decembra 2026, umesto Krugbit). Naziv registrovane firme može biti drugačiji.

> **Jezik** · [English](./README.md) · [Srpski](./README.sr.md)
>
> **Radite na ovome?** Počnite od [STATUS.md](./STATUS.md): šta je gotovo, ko na šta čeka, plan, verzije i deploy.

## Pokretanje

Treba Node 20 ili noviji.

```bash
npm install
cp .env.example .env     # pa popunite šta vam treba
npm run dev              # http://localhost:4321
npm run check            # provera tipova
npm test                 # build + testovi slanja na Discord (lažni Discord API)
npm run build            # statične stranice u dist/client, server u dist/server
node --env-file=.env dist/server/entry.mjs   # pokreće gotov sajt sa API-jem
```

Bez ključeva sve radi u prikaznom režimu: demoi pokazuju pripremljene primere, a formulari javljaju da slanje nije podešeno.

## Šta sajt ima

| Deo | Gde je |
| --- | --- |
| Usluge, cene i paketi (EN + SR) | `src/data/services.ts` |
| Tim i konsultanti | `src/data/people.ts` |
| Iskustvo po konsultantu | `src/data/experience.ts` |
| Radovi i AI demoi | `src/data/work.ts`, `src/demos/`, `src/pages/api/demo.ts` |
| Baza znanja asistenta | `src/data/knowledge.ts`, `src/data/searchWords.ts` |
| Asistent i vođeni opis ideje | `src/scripts/site.ts`, `src/scripts/assistant-brief.ts` |
| Kanali za kontakt (imejl, Google Meet, Discord zajednica, mreže) | `src/data/channels.ts` |
| Alati i logoi | `src/data/tech.ts` |
| Tekstovi interfejsa (EN + SR) | `src/i18n/ui.ts` |
| Boje, tipografija, raspored, teme | `src/styles/global.css` |
| Naziv firme, kontakt, prekidači za radnu verziju | `src/data/site.ts` |

## Serverski deo

Stranice su statične. Na serveru rade samo ovi API-ji:

| Putanja | Šta radi | Ograničenje |
| --- | --- | --- |
| `/api/demo/` | AI demoi i privatna laboratorija | 20 na sat po posetiocu, 300 na sat ukupno, telo do 16 KB |
| `/api/files/` | čita priložene dokumente u memoriji, ništa ne čuva | 10 na sat po posetiocu, 200 ukupno, do 5 fajlova i 25 MB |
| `/api/brief/` | zakazivanje i kontakt formular, šalje na Discord | 5 na sat po posetiocu, 60 ukupno |
| `/api/lab/` | provera privatnog linka za laboratoriju | potpisan link sa rokom i kvotom |
| `/files/<id>/` | pregled fajla prevelikog za Discord | potpisan link, fajl se briše posle 30 dana |

Zaštita fajlova: tip se proverava po sadržaju, ne po nastavku. Makroi, HTML, arhive i programi se odbijaju, formule u Excelu se ne izvršavaju, a tekst iz fajla se nikad ne tretira kao uputstvo. Sa slika se pre slanja brišu EXIF i GPS podaci.

Ograničenja broja zahteva čuvaju se u memoriji. Ako sajt radi iza proxy-ja, proxy mora da upisuje pravu adresu posetioca (`proxy_set_header X-Forwarded-For $remote_addr;`) i host (`proxy_set_header Host $host;`).

## Dokumentacija

- [STATUS.md](STATUS.md): stanje, zadaci, plan do objave, verzije i deploy
- [CHANGELOG.md](CHANGELOG.md): promene po verzijama
- [docs/DISCORD.md](docs/DISCORD.md): bot, kanali, uloge i podešavanja
- [docs/AI-DEMOS.md](docs/AI-DEMOS.md): AI demoi, laboratorija i izbor modela
- [.env.example](.env.example): sva podešavanja servera

## Šta je još privremeno

Dok je `site.draft` uključen, sve nepotvrđeno ima žutu oznaku na sajtu:

- naziv i znak studija
- imena, fotografije i godine iskustva konsultanata
- radne cene (`approved: false`)
- imejl studija i stalni link za Discord zajednicu
- podaci o firmi (PIB, matični broj, adresa)
- politika privatnosti i uslovi korišćenja, koji čekaju pravni pregled
- termini u zakazivanju su primeri dok se ne poveže kalendar

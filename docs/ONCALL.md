# Dežurstvo: hitni zahtevi

Kada klijentu padne server ili mu je sajt hakovan, zahtev mora da stigne do nekoga odmah, i noću. Sajt to radi na dva načina u isto vreme:

| Kanal | Šta stiže | Čime |
|---|---|---|
| Discord | Post „HITNO · ime“ u kanalu za upite, sa pozivom uloge dežurnih | bot koji već šalje upite (`docs/DISCORD.md`) |
| Telefon | Obaveštenje najvišeg prioriteta, koje otvara taj post | [ntfy](https://ntfy.sh), besplatno, bez naloga |

Discord je zapis: tu su ime, imejl, telefon, od kada traje i poruka. Obaveštenje na telefon kaže samo da je hitan zahtev stigao i vodi na post. U njemu nema ničega što je posetilac napisao.

## Odakle hitan zahtev dolazi

- **Kontakt stranica** (`/sr/contact/`): dugme „Hitan zahtev“ ili kućica „Hitno je“ u formularu. Tada se pojavljuju polja za telefon i „od kada“, i napomena šta da se ne dira dok se ne javimo.
- **Asistent**: kada pitanje dobije odgovor o hitnoj pomoći ili o hakovanom sajtu, uz odgovor stoji dugme „Pošaljite hitan zahtev“. Ono otvara isti formular sa uključenom kućicom i sa onim što je posetilac već napisao.

Koji odgovori su hitni piše u `src/data/services.ts` (`urgent: true` uz uslugu ili pitanje).

## Šta sajt obećava, a šta ne

Sajt kaže da tim odmah dobija obaveštenje na telefon i da se javljamo čim je inženjer slobodan. **Rok odgovora nije obećan** ni u formularu ni na stranicama usluga. Ako se rok jednom dogovori, menja se tekst u `src/i18n/ui.ts` (`contact.urgentNote`, `contact.urgentSent`) i „Ne uključuje“ kod tri usluge u `src/data/services.ts`.

Ovo ne prati klijentske servere. Javlja kada se klijent sam obrati.

## Podešavanje

### 1. Telefon (ntfy)

1. Instalirajte aplikaciju **ntfy** (Android: Google Play ili F-Droid, iPhone: App Store).
2. Smislite naziv teme: 16 do 64 znaka, slova, cifre, `-` i `_`. Naziv je kao lozinka: ko ga zna, može da čita i šalje na tu temu. Zato neka bude dug i nasumičan, na primer ono što ispiše `openssl rand -hex 16`. Ne šaljite ga u čet, imejl ni u git.
3. U aplikaciji: **Subscribe to topic**, upišite taj naziv. Server ostaje `ntfy.sh`.
4. Svako ko dežura ponovi korake 1 i 3 sa istim nazivom.
5. Android: aplikacija ima po jedan kanal obaveštenja za svaki prioritet. Dugo pritisnite ikonu aplikacije → **Notifications** (ili u aplikaciji **Settings → Channel settings**), pa za kanal najvišeg prioriteta izaberite zvuk i uključite da zaobilazi „Ne uznemiravaj“. iPhone: uputstvo za ntfy ne navodi takvu opciju, pa ostavite zvuk uključen. Na oba telefona pošaljite probni hitan zahtev da vidite kako zvoni.
6. Na serveru (Railway → Variables) dodajte `NTFY_TOPIC` sa tim nazivom.

Tema kraća od 16 znakova se ne koristi, jer bi mogla da se pogodi. Tada u logu piše da je obaveštenje isključeno.

### 2. Discord

```
DISCORD_ONCALL_ROLE_ID=...   # uloga koja se poziva kod hitnog zahteva (nije obavezno)
DISCORD_TAGS_URGENT=...      # oznaka u forumu za hitne zahteve (nije obavezno)
```

Bez `DISCORD_ONCALL_ROLE_ID` poziva se uloga oblasti ili opšta uloga, kao kod običnog upita. Bot sme da pominje ulogu samo ako je u podešavanjima uloge uključeno „Allow anyone to @mention this role“ ili bot ima pravo Mention Everyone; prvo je bolje.

Na telefonu u Discordu uključite obaveštenja za pominjanja na tom serveru.

### 3. Sopstveni ntfy server

Nije potreban. Ako ga jednom postavite, adresa ide u `NTFY_SERVER` (samo `https`).

## Kako radi

1. Formular šalje na `/api/brief/` sa `kind=question` i `urgent=on` (`src/pages/api/brief.ts`).
2. Bot objavi post i pozove dežurne (`src/lib/discord.ts`).
3. Server pošalje obaveštenje (`src/lib/ntfy.ts`) i u post upiše da li je otišlo:
   - „poslato“
   - „nije podešeno“: nema `NTFY_TOPIC`
   - „NIJE poslato“: ntfy nije odgovorio, ili je ovo sedmi hitan zahtev u sat vremena
4. Ako Discord ne radi, posetilac vidi grešku i broj telefona sa sajta, a na telefon stiže obaveštenje da zahtev nije stigao.

## Ograničenja

- Najviše 6 obaveštenja na sat, da niz lažnih zahteva ne zvoni celu noć. Post na Discordu stiže i preko toga.
- Važe i ograničenja formulara: 5 zahteva na sat po posetiocu, 60 za ceo sajt, i provera da je posetilac čovek.
- ntfy.sh čuva poruku do 12 sati da bi stigla i telefonu koji je bio ugašen. Zato u njoj nema podataka o posetiocu.

## Provera

```
npm run build && node scripts/test-brief.mjs
```

Test šalje hitne zahteve lažnom Discordu i lažnom ntfy serveru: poziv uloge, sadržaj obaveštenja, ponašanje bez teme, kada ntfy ne odgovori i kada Discord ne radi.

Na pravom sajtu: pošaljite hitan zahtev sa kontakt stranice i pogledajte da su stigli post i obaveštenje.

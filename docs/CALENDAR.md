# Kalendar: slobodni termini iz Google kalendara

Formular za zakazivanje nudi radne dane u 10, 13 i 17 časova po beogradskom vremenu, najranije za dva dana. Kada je kalendar povezan, server pita Google kada ste zauzeti i te termine ne nudi. Zahtev i dalje stiže na Discord, a termin potvrđujete imejlom i sami šaljete Meet link.

Server samo čita zauzetost. Ne vidi nazive događaja ni učesnike, ništa ne upisuje u kalendar i Google-u ne šalje ništa o posetiocu.

Dok podešavanja ispod nisu upisana, kalendar je isključen i formular prikazuje primer termina, sa napomenom da nisu provereni.

## 1. Koji kalendar se pita

| Oblast zahteva | Podešavanje |
| --- | --- |
| Softversko inženjerstvo, i kada posetilac nije siguran | `CALENDAR_SOFTWARE_IDS` |
| Dizajn i brending, video, fotografija | `CALENDAR_CREATIVE_IDS` |

Svako podešavanje je jedan ID kalendara ili više njih odvojenih zarezom. Sa više kalendara termin se nudi samo kada su svi slobodni.

Jedna oblast može biti povezana, a druga ne: nepovezana prikazuje primer termina.

## 2. Šta posetilac vidi

| Stanje | Kada | Napomena iznad termina |
| --- | --- | --- |
| Slobodni termini | Google je odgovorio | „Ovi termini su trenutno slobodni u našem kalendaru." |
| Primer termina | Kalendar za tu oblast nije povezan | „Primer termina. Kalendar još nije povezan…" |
| Neprovereni termini | Google ne odgovara, ili kalendar nije podeljen sa servisnim nalogom | „Trenutno ne možemo da pročitamo kalendar…" |
| Popunjen kalendar | Nema slobodnog termina u narednih 15 radnih dana | „Kalendar nam je popunjen za naredne tri nedelje…" |

Dan bez slobodnog termina se preskače i nudi se sledeći radni dan, tako da posetilac uvek vidi pet dana.

Termin je slobodan samo ako je slobodan ceo sat od njegovog početka, jer razgovor traje do sat vremena.

## 3. Šta piše u Discord poruci

Kada zahtev stigne, server još jednom pita Google za izabrani sat i u redu „Željeni termin" piše jedno od sledećeg:

- termin je bio slobodan u trenutku slanja,
- PAŽNJA: termin je zauzet (neko ga je zauzeo dok je posetilac popunjavao formular),
- kalendar nije mogao da se pročita, proverite ručno,
- kalendar još nije povezan.

Termin se ne rezerviše. Dva posetioca mogu da izaberu isti slobodan termin pre nego što prvi potvrdite, zato ga odmah upišite u kalendar.

## 4. Podešavanje u Google-u, jednom

Ove korake radi vlasnik naloga. Ključ se ne šalje nikome i ne upisuje u kod, git ni Discord.

1. U Google Cloud konzoli napravite projekat, na primer `kibnet-kalendar`.
2. U projektu uključite „Google Calendar API".
3. Napravite servisni nalog (IAM i administracija, Servisni nalozi). Uloga u projektu mu nije potrebna.
4. Za taj nalog napravite ključ tipa JSON i sačuvajte fajl. Adresa naloga je u fajlu, u polju `client_email`.
5. Svako ko deli svoj kalendar otvara Google kalendar, Podešavanja, svoj kalendar, „Deljenje sa određenim osobama", dodaje adresu servisnog naloga i bira „Prikaz samo podataka o zauzetosti (sakrij detalje)".
6. ID kalendara je na istoj strani, u odeljku „Integrisanje kalendara". Za glavni kalendar to je imejl adresa naloga.

## 5. Podešavanje na serveru

Fajl sa ključem stoji van foldera izdanja, da ga objava ne obriše:

```bash
install -m 600 -o studio -g studio kljuc.json /srv/studio-website/shared/google-calendar.json
```

U `/srv/studio-website/shared/.env`:

```
GOOGLE_CALENDAR_KEY_FILE=/srv/studio-website/shared/google-calendar.json
CALENDAR_SOFTWARE_IDS=<ID kalendara za softver>
CALENDAR_CREATIVE_IDS=<ID kalendara za dizajn, video i fotografiju>
```

Na Railway-u nema `/srv`, pa ključ ide u promenljivu: u Variables dodajte `GOOGLE_CALENDAR_KEY_JSON` i u polje za vrednost nalepite ceo sadržaj JSON fajla, od prve do poslednje vitičaste zagrade. Vrednost može biti i taj sadržaj u base64 (`base64 -w0 kljuc.json`). Ako je ova promenljiva postavljena, `GOOGLE_CALENDAR_KEY_FILE` se ne čita. Fajl sa ključem posle toga obrišite sa računara ili ga čuvajte u menadžeru lozinki.

Posle izmene restartujte servis. Lokalno važi isto, sa putanjom do fajla na vašem računaru i u lokalnom `.env`; fajl sa ključem držite van foldera sajta.

## 6. Provera

```bash
curl -s "https://<domen>/api/slots/?area=software-engineering"
```

`"state":"live"` znači da je kalendar pročitan. `"unchecked"` znači da Google nije odgovorio ili da kalendar nije podeljen sa servisnim nalogom; razlog je u logu servisa, u redu koji počinje sa `calendar:`. `"example"` znači da ključ ili ID kalendara nisu upisani, ili da ključ ne može da se pročita (u logu servisa stoji red koji počinje sa `calendar:` i kaže da li fali fajl ili polje u ključu).

Zatim u svom kalendaru upišite događaj u jedan od ponuđenih termina i posle pet minuta proverite da je nestao iz formulara. Odgovor Google-a se ponovo koristi pet minuta (`CALENDAR_CACHE_SECONDS`).

## 7. Šta nije urađeno

- Server ne pravi događaj, ne šalje pozivnicu i ne pravi Meet link. To radite ručno kada potvrdite termin.
- Radno vreme (10, 13 i 17 časova), praznici i dva dana pripreme su u `src/lib/slot-grid.ts`, isti za sve oblasti.
- Povezivanje je provereno samo sa lažnim Google-om u testu (`scripts/test-calendar.mjs`). Sa pravim nalogom još nije isprobano, pa prvo uradite proveru iz odeljka 6. Posebno treba potvrditi da je deljenje ličnog kalendara sa servisnim nalogom dovoljno da Google vrati zauzetost.

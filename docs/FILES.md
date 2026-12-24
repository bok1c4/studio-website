# Veliki fajlovi: Cloudflare R2

Fajl do 10 MB ide uz zahtev i bot ga kači na Discord ([DISCORD.md](./DISCORD.md)). Veći fajl ne prolazi kroz naš server: pregledač ga šalje pravo u Cloudflare R2, a u Discord post ide privatni link. Ovo je za **prvi uvid u posao** (kratak video kao primer, prezentacija, nekoliko fotografija), ne za radni materijal.

Dok podešavanja ispod nisu upisana, veliki fajlovi su isključeni: forma kaže posetiocu da pošalje link.

## 1. Šta je ograničeno

| Ograničenje | Vrednost | Gde se menja |
| --- | --- | --- |
| Fajlova po zahtevu, malih i velikih zajedno | 5 | `src/lib/upload-rules.ts` |
| Jedan veliki fajl | 100 MB, manje kad se skladište puni (odeljak 6) | `R2_MAX_FILE_MB` |
| Veliki fajlovi u jednom zahtevu | 200 MB | `src/lib/upload-rules.ts` |
| Ukupno u skladištu | 8 GB | `R2_MAX_TOTAL_MB` |
| Koliko se fajl čuva | 14 dana | `R2_KEEP_DAYS` u `src/lib/r2.ts` |
| Dnevno po posetiocu | 400 MB | `src/lib/r2-budget.ts` |
| Dnevno za ceo sajt | 2 GB | `src/lib/r2-budget.ts` |
| Zahteva za slanje velikih fajlova | 6 na sat po posetiocu, 60 na sat za ceo sajt | `src/pages/api/upload.ts` |

Vrste fajlova: dokumenti (PDF, Word, Excel, PowerPoint, CSV, TXT), slike, video (MP4, MOV, WebM, MKV), zvuk (MP3, WAV, M4A), izvorni fajlovi dizajna (PSD, AI, Figma, Sketch, InDesign, EPS) i ZIP. Programi se ne primaju: fajl čiji je početak program briše se iz skladišta, kako god da se zove.

Besplatan plan R2 pokriva 10 GB uskladištenih podataka mesečno, a preuzimanje se ne naplaćuje (<https://developers.cloudflare.com/r2/pricing/>, provereno 23. 12. 2026). Cloudflare nema tvrdi limit potrošnje, pa ga drži naš kod: kada skladište dođe do 8 GB, novi veliki fajlovi se odbijaju i posetilac dobija poruku da podeli link.

## 2. Radni materijal ne ide ovde

Sirovi snimci za montažu, serije fotografija i izvorni fajlovi dizajna dele se preko klijentovog linka (Google Drive, Dropbox, WeTransfer), koji se dogovara na razgovoru. To piše i ispod polja za fajlove u formi.

## 3. Podešavanje u Cloudflare nalogu

Radi ga vlasnik naloga. Ključeve upisujete sami u `.env` na serveru; ne šalju se u poruci, ne idu u kod ni u commit.

1. U Cloudflare kontrolnoj tabli otvorite **R2** i uključite ga. Traži platnu karticu i u besplatnom planu (potvrđeno 23. 12. 2026).
2. Napravite skladište (bucket), na primer `kibnet-briefs`. Ostaje privatno: javni pristup ne uključujte. Ako izaberete jurisdikciju EU, upišite `R2_JURISDICTION=eu`.
3. U podešavanjima skladišta dodajte **CORS** pravilo, da pregledač sme da pošalje fajl sa sajta:

   ```json
   [{ "AllowedOrigins": ["https://vas-domen.rs"], "AllowedMethods": ["PUT"], "AllowedHeaders": ["content-type"], "MaxAgeSeconds": 3600 }]
   ```

4. U istim podešavanjima dodajte pravilo životnog ciklusa (**Object lifecycle rule**) koje briše objekte posle 14 dana. To je druga zaštita; server ih briše i sam (odeljak 5).
5. Napravite **R2 API token** sa dozvolom „Object Read & Write“ samo za to skladište. Dobijate Access Key ID i Secret Access Key.
6. Na serveru u `.env` upišite:

   ```bash
   R2_ACCOUNT_ID=          # ID naloga, piše na R2 stranici
   R2_ACCESS_KEY_ID=
   R2_SECRET_ACCESS_KEY=
   R2_BUCKET=kibnet-briefs
   FILES_SECRET=           # bar 32 nasumična znaka; potpisuje linkove (DISCORD.md, odeljak 3)
   ```

7. Restartujte server i pošaljite probni zahtev sa fajlom većim od 10 MB.

**Isprobano sa pravim R2 nalogom 23. 12. 2026, sa localhosta:** fajl od 12 MB je otišao iz pregledača u R2 i vratio se kroz privatni link. Time je potvrđeno da R2 prihvata adresu u kojoj je potpisana veličina fajla (`content-length`) i da CORS pravilo iz koraka 3 propušta slanje iz pregledača. Testovi (`scripts/test-upload.mjs`) i dalje rade sa lažnim skladištem.

Stanje naloga 23. 12. 2026: skladište `kibnet-briefs` postoji (privatno, lokacija Eastern Europe), CORS pravilo dozvoljava `PUT` sa `http://localhost:4321` i, od 24. 12. 2026, sa Railway adrese sajta i sa `https://kibnet.rs`, pravilo `delete-after-14-days` je uključeno, a u naplati je podešeno upozorenje imejlom na 1 USD (Billing, Budget Alert). API token postoji: četiri `R2_*` podešavanja i `FILES_SECRET` su u lokalnom `.env` i, od 24. 12. 2026, u promenljivama na Railway-u. Sa Railway adrese je proveren samo CORS (probni zahtev pregledača vraća 204), ne i celo slanje fajla.

## 4. Kako radi

1. Forma deli izabrane fajlove: dokumenti i slike do 10 MB idu uz zahtev, ostalo je „veći fajl“.
2. Pri slanju forma traži od `POST /api/upload/` adresu za svaki veći fajl. Server proverava vrstu, veličinu, koliko je skladište puno i (kad je uključen) Turnstile. Adresa važi 30 minuta i samo za prijavljenu veličinu.
3. Pregledač šalje fajl pravo u R2.
4. Forma šalje zahtev na `/api/brief/` sa spiskom poslatog. Server proverava da je baš on odobrio to slanje, da je fajl stigao u prijavljenoj veličini i da nije program.
5. U Discord post ide link oblika `https://vas-domen.rs/files/r2/<id>/?e=<rok>&k=<potpis>`. Link vodi na adresu za preuzimanje koja važi 5 minuta. U Discordu nema adrese skladišta ni ključeva.

Server ne čita sadržaj velikih fajlova (osim prvih 16 bajtova, da odbije programe), pa nisu provereni kao mali: nema provere makroa ni brisanja EXIF podataka. U postu zato piše da ih treba otvarati pažljivo.

## 5. Brisanje

Server briše sve starije od 14 dana pri pokretanju i na svakih 6 sati. Posle 14 dana ni link više ne radi. Link je ključ: ko ga ima, preuzima fajl do isteka roka, pa ga ne delite van kanala za tim.

## 6. Zaštita od prekoračenja besplatnog plana

R2 nema tvrdi limit potrošnje, pa ga drži `src/lib/r2-budget.ts`, pre nego što server izda adresu za slanje:

| Koliko je skladište puno | Najveći fajl | Šta se dešava |
| --- | --- | --- |
| do 50 % (4 GB) | 100 MB | ništa |
| 50 do 80 % | 50 MB | tim dobija post u Discordu |
| 80 do 100 % | 25 MB | tim dobija post u Discordu |
| 100 % (8 GB) | ništa | posetilac dobija poruku da podeli link; tim dobija post |

- U zauzeto se računa i ono što je odobreno a još nije stiglo, 30 minuta od odobrenja. Zato više zahteva odjednom ne može zajedno da pređe limit.
- Jedan posetilac može da pošalje 400 MB dnevno, a ceo sajt 2 GB dnevno. Preko toga dobija poruku da pokuša kasnije.
- Upozorenje stiže najviše jednom dnevno po nivou.
- Brojači su u memoriji i vraćaju se na nulu pri restartu. Sama popunjenost se čita iz skladišta, pa se pri restartu ne gubi.

Operacije: besplatno je milion operacija klase A i deset miliona klase B mesečno. Uz najviše 60 zahteva za slanje na sat, sajt ne može da napravi više od oko 300.000 operacija klase A mesečno (računica, nije mereno).

Poslednja zaštita je upozorenje u Cloudflare naplati na 1 USD. Ono samo javlja imejlom, ne zaustavlja naplatu.

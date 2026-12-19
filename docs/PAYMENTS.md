# Naplata i statusi posla

Fakture se izdaju u programu za fakturisanje (sa knjigovođom). Sajt ne pravi
fakture; on daje klijentu **link za plaćanje** jedne fakture, a timu u
Discordu pokazuje **gde je svaki posao**.

## Kako ide jedan posao

1. Klijent zakaže razgovor; tema stiže u Discord (`#upiti`).
2. U temi posla tim menja status komandom `/status`:
   Novo, Ponuda poslata, U radu, Za naplatu, Plaćeno, Zatvoreno.
3. Kada je posao gotov, izdate fakturu u programu, pa u temi:
   `/naplata broj:2026-014 iznos:24000 valuta:RSD klijent:Fizičko lice svrha:Izrada sajta`.
   Bot pravi link (`https://<domen>/pay/<id>/`), postavlja status
   „Za naplatu“ i upisuje link u temu. Link pošaljete klijentu.
4. Klijent na stranici bira način plaćanja.
5. Uplata kriptom se sama potvrdi (BTCPay javlja sajtu). Za uplatu na račun,
   gotovinu ili PayPal u temi: `/placeno nacin:Uplata na račun`.
   Status postaje „Plaćeno“, a stranica za plaćanje to pokazuje.

Bez Discorda isto radi skripta: `npm run pay-link -- --number 2026-014 --amount 24000 --currency RSD --client person`
(i `--list`, `--paid <id> --method bank`, `--cancel <id>`).

## Šta stranica za plaćanje prikazuje

| Način | Kada | Podešavanje |
| --- | --- | --- |
| IPS QR, uplata u dinarima | iznos u RSD | `PAY_RECIPIENT`, `PAY_ACCOUNT_RSD` (proverava se kontrolni broj) |
| Uplata iz inostranstva | uvek kada je podešeno | `PAY_IBAN`, `PAY_SWIFT`, `PAY_BANK` |
| Kripto (BTCPay) | uvek kada je podešeno | `BTCPAY_*` |
| PayPal | iznos u EUR | `PAY_PAYPAL_ME` |
| Gotovina | samo fizičko lice i RSD | `PAY_CASH_ENABLED=true`, **tek kada je fiskalizacija prijavljena** |

Gotovina se nikad ne nudi firmama. Iznos, svrha i poziv na broj (model 00 +
broj fakture) su već u QR kodu. Šifru plaćanja (podrazumevano 221) potvrdite
sa knjigovođom ili bankom.

Link je jedini ključ do stranice (22 nasumična znaka), pa ga šaljite samo
klijentu. Stranica se ne indeksira i ne čuva podatke o klijentu: samo broj
fakture, iznos, valutu, svrhu i da li plaća firma ili fizičko lice.

## Podešavanje Discord komandi (jednom, kada sajt bude na domenu)

1. Developer Portal → vaša aplikacija → General Information: kopirajte
   **Application ID** i **Public Key** u `.env` kao `DISCORD_APP_ID` i
   `DISCORD_PUBLIC_KEY`. ID servera (desni klik na server → Copy Server ID)
   upišite kao `DISCORD_GUILD_ID`.
2. Restartujte sajt, pa u istom delu portala upišite **Interactions Endpoint
   URL**: `https://<domen>/api/discord/`. Discord ga odmah proveri.
3. `npm run discord-commands` registruje komande na serveru. Vide ih samo
   članovi koji mogu da upravljaju temama (Manage Threads).
4. Ako su upiti u forumu, napravite oznake (Novo, Ponuda poslata, …) i
   njihove ID-jeve upišite u `DISCORD_STATUS_TAGS`. Bez toga status stoji
   na početku naziva teme, npr. „[Za naplatu] …“. Discord dozvoljava dve
   promene naziva teme na deset minuta; poruka o statusu ide uvek.

## BTCPay Server (kripto)

Sopstveni BTCPay Server, sa novčanikom koji je samo vaš: novac ide direktno
vama, sajt nikad ne drži ni novac ni ključeve.

1. U prodavnici (Store) napravite API ključ sa dozvolama „Create invoice“ i
   „View invoices“: `BTCPAY_URL`, `BTCPAY_STORE_ID`, `BTCPAY_API_KEY`.
2. Webhook: `https://<domen>/api/btcpay/`, događaj „Invoice settled“; tajnu
   upišite kao `BTCPAY_WEBHOOK_SECRET`.
3. Za iznose u dinarima izvor kurseva u prodavnici mora da podržava RSD.

## Za knjigovođu

Kibnet je paušalac. Pre prve naplate potvrdite: fiskalni račun za uplate
fizičkih lica (i za gotovinu), SEF za klijente iz javnog sektora, kako se
knjiže kripto uplate u KPO knjigu, i šifru plaćanja za IPS QR.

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
5. Uplata kriptom se sama potvrdi (BTCPay javlja sajtu). Za uplatu na račun
   ili PayPal u temi: `/placeno nacin:Uplata na račun`.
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

Koristimo uplatu na račun, u dinarima i iz inostranstva, i kripto (odluka
vlasnika, 24. decembar 2026). PayPal ostaje isključen dok je
`PAY_PAYPAL_ME` prazan; stranica ga tada ne prikazuje. Ako ga uključite,
vratite PayPal u tekstove o privatnosti i kolačićima (`legal.calls` i
`legal.others` u `src/i18n/ui.ts`).

Gotovinu ne primamo; i fizička lica plaćaju na račun. Iznos, svrha i poziv na broj (model 00 +
broj fakture) su već u QR kodu. Šifru plaćanja (podrazumevano 221) potvrdite
sa knjigovođom ili bankom.

Link je jedini ključ do stranice (22 nasumična znaka), pa ga šaljite samo
klijentu. Stranica se ne indeksira i ne čuva podatke o klijentu: samo broj
fakture, iznos, valutu, svrhu i da li plaća firma ili fizičko lice.

## Koliko koji način košta

Poređenje je urađeno 24. decembra 2026. iz javnih izvora navedenih ispod.
Većina brojki je iz vodiča i blogova, a ne iz zvaničnih cenovnika, i izvori
se međusobno razlikuju. Pre odluke proverite cenovnik svoje banke i ponudu
procesora. Primer je računat na fakturu od 2.000 €.

| Način | Provizija za nas | Na 2.000 € | Napomena |
| --- | --- | --- | --- |
| Uplata na račun u dinarima (IPS QR) | tarifa banke ne navodi naknadu za priliv | 0 € | vođenje računa 250 RSD mesečno |
| Uplata iz inostranstva na devizni račun (SEPA ili SWIFT) | bez naknade po tarifi banke | 0 € | kod SWIFT-a posrednička banka može da odbije svoj trošak |
| Kripto (BTCPay) | 0 % obrađivaču | 0 € | mrežnu naknadu plaća pošiljalac |
| Kartice preko domaće banke ili procesora | 1,5 do 3 % | 30 do 60 € | plus mesečni i godišnji fiksni trošak |
| Payoneer, klijent plaća karticom | 3 do 3,99 % + 0,49 USD | 60 do 80 € | uplata sa računa oko 1 % |
| PayPal | oko 3,4 % + fiksni iznos | oko 68 € | plus konverzija i povlačenje na račun |
| Paddle, Lemon Squeezy, Polar | 5 % + 0,50 USD | oko 100 € | prave se za softver i digitalne proizvode |

Odluka vlasnika (24. decembar 2026): naplaćujemo uplatom na račun firme, a
klijent može da plati i kriptovalutom, preko našeg BTCPay servera. Oba
računa su u Raiffeisen banci: dinarski za klijente iz Srbije, devizni za
klijente iz inostranstva. Kartice i PayPal ne koristimo.

Prva dva reda tabele su iz tarife Raiffeisen banke za preduzetnike sa
godišnjim prihodom do 5.000.000 EUR, sa datumom 5. maj 2026:

- „Prijem novčanih sredstava iz inostranstva na devizni tekući račun, u
  korist deviznog tekućeg računa: bez naknade.“
- Otvaranje i vođenje deviznog tekućeg računa: bez naknade.
- Vođenje platnog računa: 250 RSD mesečno.

To je standardna tarifa. Ako račun ima ugovoren paket, važe uslovi paketa,
pa ih potvrdite u banci. Kod drugih banaka javni izvori navode od 0 do
0,4 % za SEPA priliv i oko 0,5 % za SWIFT.

U praksi:

- Klijent iz EU šalje SEPA uplatu u evrima, ne SWIFT.
- Za SWIFT se unapred dogovara ko snosi troškove banaka, i to piše na
  fakturi. Inače može da stigne manje od fakturisanog.
- Banka traži osnov za priliv iz inostranstva, pa faktura ili ugovor treba
  da budu spremni.
- Uplata na račun se ne potvrđuje sama. Kada novac legne, fakturu označite
  komandom `/placeno`. Kripto uplata se potvrđuje sama.
- Kripto ne nosi procenat obrađivaču, ali BTCPay server treba da radi i da
  se održava, a kako se te uplate vode u knjigama potvrđuje knjigovođa.

Zašto ne kartice i PayPal:

- Fakture su velike. Na 2.000 € kartica odnosi 30 do 60 €, a uplata na račun
  ništa. Firme ionako plaćaju po fakturi.
- Kartice imaju fiksni trošak. Jedan domaći procesor objavljuje minimum od
  49 € mesečno i 380 € godišnje, što se isplati tek uz redovan promet.
- PayPal odnosi oko 3,4 % i traži konverziju i povlačenje na račun.
- Sopstveni servis koji prima kartice nije moguć bez ugovora sa bankom ili
  licenciranim procesorom.

Šta nije potvrđeno:

- Stripe, po izvorima koje smo našli, ne otvara nalog firmi iz Srbije.
  Zvanična lista zemalja nije pročitana.
- Za Wise Business izvori se ne slažu da li firma iz Srbije može da dobije
  podatke za prijem uplata.
- Nije provereno da li Paddle, Lemon Squeezy i Polar dozvoljavaju naplatu
  usluga po meri.
- Naknada za IPS QR u tabeli važi za običnu uplatu na račun, kakvu pravi
  naša strana za plaćanje. Prihvatanje instant plaćanja kao trgovac, po
  ugovoru sa bankom, ima svoju naknadu; međubankarski deo je 0,2 %.

Izvori:

- Tarifa Raiffeisen banke za preduzetnike (5. maj 2026):
  <https://www.raiffeisenbank.rs/content/dam/rbi/retail/eu/rs/common/tarife-i-pregled-usluga/tarife/mala-privreda/rezidenti---preduzetnici/rezidenti-preduzetnici-tarifa-naknade-banke-za-usluge-platnog-prometa-za-preduzetnike-sa-godi%C5%A1njim-prihodom-do-5-000-000-eur/standard-tarifa-preduzetnik-7-v2.pdf.coredownload.pdf>
- NBS, IPS: <https://ips.nbs.rs/sr_lat/trgovci/prihvatanje-instant-placanja-na-internet-prodajnim-mestima>
  i <https://ips.nbs.rs/sr_lat/vise-o-ips-placanjima>
- SEPA naknade po bankama: <https://rs.bloombergadria.com/ekonomija/srbija/103584/sepa-stigla-u-srbiju-ali-cene-ostaju-u-rukama-banaka/news>,
  <https://www.021.rs/info/biznis-i-ekonomija/442501/objavljen-detaljan-cenovnik-usluga-najvecih-domacih-banaka-u-okviru-sepa-sistema>
  i <https://www.press.rs/biznis/domaci-biznis/banke-u-srbiji-uvode-sepa-provizije-od-04-odsto-za-placanja-u-evrima/>
- Kartice: <https://www.wspay.rs/>, <https://natasahartweger.rs/blog/online-naplata-karticama-srbija>
  i <https://digitalcortex.rs/platni-gateway-web-shop-srbija/>
- PayPal: <https://feruvi.rs/blog/paypal-srbija>
- Payoneer: <https://sellergauge.com/guides/payoneer-receiving-fees-explained>
- Wise: <https://wise.com/si/pricing/business/receive> i <https://www.slash.com/blog/wise-business-isnt-available>
- Stripe: <https://osome.com/uk/blog/open-stripe-business-account-serbia> i
  <https://docs.stripe.com/tax/supported-countries/europe/serbia>
- Paddle, Lemon Squeezy, Polar: <https://tiun.io/blog/merchant-of-record-fees-2026>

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

Kibnet je paušalac. Svaka naplata ide uz fakturu i uplatom na račun firme
ili kriptom, pa fiskalni račun nije potreban; gotovinu i PayPal ne primamo.
Pre prve naplate potvrdite još: SEF za klijente iz javnog sektora, kako se
kripto uplate upisuju u KPO knjigu, i šifru plaćanja za IPS QR.

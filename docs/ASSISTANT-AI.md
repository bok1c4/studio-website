# AI model u asistentu

Asistent prvo odgovara sam, iz baze znanja sajta. Molbu da otvori stranicu („odvedi me na kontakt“) rešava sam, bez modela: prikaže šta je na stranici i dugme koje je otvara (`pageFor` u `src/lib/assistant-match.mjs`, spisak stranica u `src/data/pages.ts`). AI model se pita samo kada asistent nije siguran, i tada sme da odgovori samo iz onoga što mu server pošalje: odlomaka baze znanja i spiska naših stranica i usluga. Uključeno je na `kibnet.rs` od 26. 12. 2026. Kako se podešava i isključuje piše dole.

## Kada se model pita

1. Pregledač pošalje poruku na `/api/assistant/`, i uz nju najviše tri pitanja koja je posetilac pre toga postavio u istom razgovoru. Server sam ponovo pokrene isti izbor odgovora (`src/lib/assistant-match.mjs`) za poruku i za svako ranije pitanje, pa posetilac ne može da bira šta model dobija.
2. Model se pita samo ako su sva četiri uslova ispunjena: asistent nije siguran, poruka ima bar tri reči, nije pitanje o ceni, i u bazi znanja postoji bar jedan srodan odlomak (`src/lib/assistant-ai.mjs`). Četvrti uslov ne važi kada posetilac pita šta bi mu odgovaralo („Imam pekaru, šta mi preporučujete?“, `asksAdvice`): tada je spisak usluga dovoljan.
3. Model dobija:
   - pitanje;
   - najviše pet odlomaka za to pitanje i najviše tri odlomka koja je posetilac video kao odgovor na ranija pitanja (`contextFor`), ukupno najviše sedam;
   - spisak stranica i usluga sajta, svaku kao „id | naziv“, bez adresa (`listsFor`);
   - ranija pitanja posetioca, da bi razumeo na šta se pitanje odnosi. Ranije pitanje o ceni se ne šalje.
4. Ako odgovor nije ni u odlomcima ni u spiskovima, model mora da vrati `NE_ZNAM`.
5. Model nikada ne piše adresu. Kada jedna stranica ili usluga najviše pomaže, na kraj dodaje red `LINK: <id>` sa id-jem iz spiska. Server taj red skida (`splitLink`), proverava da je id sa našeg spiska i posetiocu šalje našu adresu i naziv, koje pregledač prikaže kao dugme. Id koji nije sa spiska se odbacuje.
6. Odgovor se ne prikazuje ako sadrži iznos ili valutu, link, imejl ili telefon, ako je na pogrešnom jeziku ili pismu, ili ako je `NE_ZNAM`. Tada posetilac dobija isto što i bez modela: „Da li ste mislili…“ i poziv da zakaže razgovor.

Cene model nikada ne dobija kao pitanje i nikada ne sme da ih navede: sve cene su na upit.

## Ograničenja

| Šta | Koliko |
| --- | --- |
| AI odgovora po posetiocu | 10 na 24 sata, najviše 3 u minutu |
| Dužina poruke | 500 znakova |
| AI odgovora dnevno po servisu | `ASSISTANT_AI_DAILY`, podrazumevano 120 |
| Ranijih pitanja uz poruku | najviše 3, svako do 500 znakova |
| Isto pitanje posle istih ranijih pitanja, u roku od 24 sata | odgovor iz memorije, bez modela |
| Prvi AI odgovor posetioca tog dana | Turnstile provera, ako je Turnstile uključen |

Posetilac se prepoznaje samo po hešu: `HMAC-SHA256(ASSISTANT_SECRET, dan + adresa)`. Adresa se nigde ne upisuje, heš se menja svakog dana, a svaki red se briše posle 24 sata. Ni pitanje ni ranija pitanja se ne čuvaju kao tekst, samo heš uz zapamćen odgovor. Sve je u `data/assistant.sqlite` (`src/lib/visitor-limits.mjs`).

## Servisi

`src/lib/ai-gateway.mjs` redom pokušava podešene servise. Na sledeći prelazi kada je prvi preko ograničenja (429), ne radi (5xx), ima pogrešan ključ ili ne odgovori za 8 sekundi. Na istom servisu se ništa ne ponavlja.

U upotrebi je Cloudflare Workers AI, model `@cf/meta/llama-3.3-70b-instruct-fp8-fast`: besplatno 10.000 Neurona dnevno, do ponoći po UTC. Po cenovniku servisa (pročitan 31. 12. 2026) milion ulaznih tokena troši 26.668 Neurona, a milion izlaznih 204.805. Poruka modelu sada ima 4.600 do 6.100 znakova (pre spiskova i ranijih pitanja imala je 2.000 do 2.500), što je po proceni 1.500 do 2.000 ulaznih tokena, a odgovor najviše oko 100. To je 60 do 75 Neurona po odgovoru, dakle oko 130 do 160 odgovora dnevno. Broj tokena je procenjen iz broja znakova, nije izmeren na servisu. Kada se Neuroni potroše, servis odbija zahteve i asistent radi kao bez modela.

## Podešavanje (vlasnik)

Tekstovi o privatnosti i uslovima već pominju AI model i Cloudflare Workers AI. Posle uključivanja pregledajte 30 probnih pitanja na oba jezika (STATUS.md), i isključite ako odgovori nisu dobri. Rezervni servis (`ASSISTANT_AI_2_*`) ne podešavajte dok nije imenovan u tekstu o privatnosti.

1. Cloudflare > My Profile > API Tokens > Create Token, sa dozvolama **Workers AI: Read** i **Workers AI: Edit**.
2. U Railway > Variables upišite, sami, bez navodnika:
   - `ASSISTANT_AI` = `on`
   - `ASSISTANT_AI_BASE_URL` = `https://api.cloudflare.com/client/v4/accounts/<ID naloga>/ai/v1`
   - `ASSISTANT_AI_KEY` = token iz koraka 1
   - `ASSISTANT_AI_MODEL` = `@cf/meta/llama-3.3-70b-instruct-fp8-fast`
   - `ASSISTANT_SECRET` = nasumičan niz od bar 32 znaka (`openssl rand -hex 32`)
3. Posle deploya `https://kibnet.rs/api/assistant/` vraća `{"enabled":true}`.

Isključivanje: obrišite `ASSISTANT_AI` ili upišite `off`.

## U pregledaču

Asistent pita `/api/assistant/` da li je korak uključen. Ako jeste, za pitanje na koje nema siguran odgovor prikaže „Tražim odgovor…“, pa odgovor uz napomenu da ga je sastavio AI model iz naših tekstova i link za zakazivanje razgovora. Ako je model naveo stranicu ili uslugu, ispod odgovora je dugme koje je otvara. Ranija pitanja pregledač pamti samo dok je stranica otvorena (najviše tri), i pitanje o ceni ne šalje. Ako odgovora nema, nastavlja kao bez modela (`src/scripts/site.ts`, `askModel`).

## Provera

`node scripts/test-assistant-ai.mjs` (posle `npm run build`) proverava sve gore sa lažnim modelom, bez mreže i bez pravih ključeva.

# AI model u asistentu

Asistent prvo odgovara sam, iz baze znanja sajta. AI model se pita samo kada asistent nije siguran, i tada sme da odgovori samo iz odlomaka baze znanja koje mu server pošalje. Uključeno je na `kibnet.rs` od 26. 12. 2026. Kako se podešava i isključuje piše dole.

## Kada se model pita

1. Pregledač pošalje poruku na `/api/assistant/`. Server sam ponovo pokrene isti izbor odgovora (`src/lib/assistant-match.mjs`), pa posetilac ne može da bira šta model dobija.
2. Model se pita samo ako su sva četiri uslova ispunjena: asistent nije siguran, poruka ima bar tri reči, nije pitanje o ceni, i u bazi znanja postoji bar jedan srodan odlomak (`src/lib/assistant-ai.mjs`).
3. Model dobija pitanje i najviše pet odlomaka. Ako odgovor nije u njima, mora da vrati `NE_ZNAM`.
4. Odgovor se ne prikazuje ako sadrži iznos ili valutu, link, imejl ili telefon, ako je na pogrešnom jeziku ili pismu, ili ako je `NE_ZNAM`. Tada posetilac dobija isto što i danas: „Da li ste mislili…“ i poziv da zakaže razgovor.

Cene model nikada ne dobija kao pitanje i nikada ne sme da ih navede: sve cene su na upit.

## Ograničenja

| Šta | Koliko |
| --- | --- |
| AI odgovora po posetiocu | 10 na 24 sata, najviše 3 u minutu |
| Dužina poruke | 500 znakova |
| AI odgovora dnevno po servisu | `ASSISTANT_AI_DAILY`, podrazumevano 120 |
| Isto pitanje u roku od 24 sata | odgovor iz memorije, bez modela |
| Prvi AI odgovor posetioca tog dana | Turnstile provera, ako je Turnstile uključen |

Posetilac se prepoznaje samo po hešu: `HMAC-SHA256(ASSISTANT_SECRET, dan + adresa)`. Adresa se nigde ne upisuje, heš se menja svakog dana, a svaki red se briše posle 24 sata. Pitanje se ne čuva kao tekst, samo njegov heš uz zapamćen odgovor. Sve je u `data/assistant.sqlite` (`src/lib/visitor-limits.mjs`).

## Servisi

`src/lib/ai-gateway.mjs` redom pokušava podešene servise. Na sledeći prelazi kada je prvi preko ograničenja (429), ne radi (5xx), ima pogrešan ključ ili ne odgovori za 8 sekundi. Na istom servisu se ništa ne ponavlja.

Plan je Cloudflare Workers AI, model `@cf/meta/llama-3.3-70b-instruct-fp8-fast`: besplatno 10.000 Neurona dnevno, što je po proceni oko 130 odgovora. Kada se potroše, servis odbija zahteve do ponoći po UTC i asistent radi kao bez modela.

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

Asistent pita `/api/assistant/` da li je korak uključen. Ako jeste, za pitanje na koje nema siguran odgovor prikaže „Tražim odgovor…“, pa odgovor uz napomenu da ga je sastavio AI model iz naših tekstova i link za zakazivanje razgovora. Ako odgovora nema, nastavlja kao bez modela (`src/scripts/site.ts`, `askModel`).

## Provera

`node scripts/test-assistant-ai.mjs` (posle `npm run build`) proverava sve gore sa lažnim modelom, bez mreže i bez pravih ključeva.

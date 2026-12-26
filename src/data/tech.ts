/**
 * Technologies, tools and networks the studio works with, shown as logos.
 *
 * `icon` is a Simple Icons slug (https://simpleicons.org, CC0 SVGs). When a
 * brand has no icon there (OpenAI, Adobe …), the name is shown as text:
 * we do not redraw other companies' logos.
 *
 * These logos say "we build with this", never "partner of" or "endorsed by".
 *
 * The list was cut on 26 Dec 2026 at the owner's request to what is widely
 * known, is on the owner's public CV, runs this site or is named on a service
 * page. Niche tools nobody in the team could vouch for were removed. Add an
 * entry only when someone in the team has worked with it.
 *
 * `what` says in one or two plain sentences what the tool is for; the home page
 * shows it when a visitor opens the tool, with the services that use it
 * (`toolsByService`). `here` is a note on our own use and has to be true of
 * this site or of work the team has done; it never names a client.
 */
import type { Loc } from '../i18n';

export type TechGroup = 'ai' | 'backend' | 'web' | 'data' | 'testing' | 'devops' | 'security' | 'systems' | 'crypto' | 'design' | 'video' | 'photo';

export interface Tech {
  /** Brand names stay as they are; descriptions get both languages. */
  name: string | { en: string; sr: string };
  icon?: string;
  group: TechGroup;
  /** The icon already spells the name, so no text label next to it. */
  wordmark?: boolean;
  /** What it is for. Entries without it (the photography gear) do not open. */
  what?: Loc;
  /** Where we ourselves used it. Only what is true and names no client. */
  here?: Loc;
}

export const tech: Record<string, Tech> = {
  anthropic: {
    name: 'Anthropic Claude', icon: 'anthropic', group: 'ai',
    what: {
      en: 'A family of AI models (Claude) that read, write and reason over text and documents. We use it where the answer has to be careful and follow instructions.',
      sr: 'Porodica AI modela (Claude) koji čitaju, pišu i zaključuju nad tekstom i dokumentima. Koristimo je tamo gde odgovor mora da bude pažljiv i da se drži uputstava.',
    },
  },
  openai: {
    name: 'OpenAI', group: 'ai',
    what: {
      en: 'AI models (GPT) reached through an API, for text, documents, speech and images. A common choice when a tool has to work with many existing services.',
      sr: 'AI modeli (GPT) kojima se pristupa preko API-ja, za tekst, dokumente, govor i slike. Čest izbor kada alat treba da radi sa mnogo postojećih servisa.',
    },
  },
  gemini: {
    name: 'Google Gemini', icon: 'googlegemini', group: 'ai',
    what: {
      en: 'Google’s AI models, for text, images and long documents. A good fit for a business that already works in Google Workspace.',
      sr: 'Google-ovi AI modeli, za tekst, slike i duge dokumente. Odgovaraju firmi koja već radi u Google Workspace-u.',
    },
  },
  mistral: {
    name: 'Mistral AI', icon: 'mistralai', group: 'ai',
    what: {
      en: 'AI models from a European company, as a service or run on your own server. We suggest it when the data has to stay in the EU.',
      sr: 'AI modeli evropske firme, kao servis ili na sopstvenom serveru. Predlažemo ih kada podaci moraju da ostanu u EU.',
    },
  },
  ollama: {
    name: 'Ollama', icon: 'ollama', group: 'ai',
    what: {
      en: 'A tool that runs open AI models on your own computer or server, so the data never leaves it.',
      sr: 'Alat koji pokreće otvorene AI modele na vašem računaru ili serveru, pa podaci ne izlaze iz njega.',
    },
  },
  huggingface: {
    name: 'Hugging Face', icon: 'huggingface', group: 'ai',
    what: {
      en: 'The public library of open AI models. We take a model from it when a job is better done by a small model of your own than by a large paid one.',
      sr: 'Javna biblioteka otvorenih AI modela. Odatle uzimamo model kada posao bolje radi mali sopstveni model nego veliki plaćeni.',
    },
  },
  mcp: {
    name: 'Model Context Protocol', icon: 'modelcontextprotocol', group: 'ai',
    what: {
      en: 'An open standard that lets an AI assistant use your tools and data in a controlled way: it reads an order, checks stock or opens a ticket only where you allow it.',
      sr: 'Otvoreni standard preko kog AI asistent kontrolisano koristi vaše alate i podatke: čita porudžbinu, proverava zalihe ili otvara tiket samo tamo gde mu dozvolite.',
    },
  },
  whisper: {
    name: 'Whisper (speech to text)', group: 'ai',
    what: {
      en: 'A model that turns speech into text, for call summaries, captions and transcripts.',
      sr: 'Model koji govor pretvara u tekst, za sažetke poziva, titlove i transkripte.',
    },
  },
  elevenlabs: {
    name: 'ElevenLabs', icon: 'elevenlabs', group: 'ai',
    what: {
      en: 'A service that makes natural-sounding voice from text, for voice-over in AI video and the voice of a phone assistant.',
      sr: 'Servis koji od teksta pravi prirodan glas, za naraciju u AI videu i glas telefonskog asistenta.',
    },
  },

  python: {
    name: 'Python', icon: 'python', group: 'backend',
    what: {
      en: 'A programming language. We write application logic, automation and data processing in it, and most AI tools are built for it.',
      sr: 'Programski jezik. Njime pišemo logiku aplikacija, automatizacije i obradu podataka, a većina AI alata je pravljena za njega.',
    },
  },
  fastapi: {
    name: 'FastAPI', icon: 'fastapi', group: 'backend',
    what: {
      en: 'A Python framework for APIs, the part of a system other programs talk to. We choose it for fast services with clear documentation.',
      sr: 'Python framework za API-je, deo sistema sa kojim razgovaraju drugi programi. Biramo ga za brze servise sa jasnom dokumentacijom.',
    },
  },
  django: {
    name: 'Django', icon: 'django', group: 'backend',
    what: {
      en: 'A Python framework with users, an admin panel and a database layer built in. It suits business applications that need an admin from day one.',
      sr: 'Python framework sa ugrađenim korisnicima, admin panelom i slojem za bazu. Odgovara poslovnim aplikacijama kojima admin treba od prvog dana.',
    },
  },
  go: {
    name: 'Go', icon: 'go', group: 'backend',
    what: {
      en: 'A programming language for fast services that handle many requests at once and run as one small program.',
      sr: 'Programski jezik za brze servise koji obrađuju mnogo zahteva odjednom i rade kao jedan mali program.',
    },
  },
  node: {
    name: 'Node.js', icon: 'nodedotjs', group: 'backend',
    what: {
      en: 'JavaScript on the server. It suits APIs and real-time features, and one language then covers the browser and the server.',
      sr: 'JavaScript na serveru. Odgovara API-jima i funkcijama u realnom vremenu, a jedan jezik tada pokriva i pregledač i server.',
    },
    here: {
      en: 'The server behind this site’s forms and assistant runs on Node.js.',
      sr: 'Server iza formulara i asistenta na ovom sajtu radi na Node.js-u.',
    },
  },
  typescript: {
    name: 'TypeScript', icon: 'typescript', group: 'backend',
    what: {
      en: 'JavaScript with types. Many mistakes are caught while the code is written, before it reaches your users.',
      sr: 'JavaScript sa tipovima. Mnoge greške se uhvate dok se kod piše, pre nego što stignu do vaših korisnika.',
    },
    here: {
      en: 'This site is written in TypeScript.',
      sr: 'Ovaj sajt je napisan u TypeScript-u.',
    },
  },
  java: {
    name: 'Java', group: 'backend',
    what: {
      en: 'A programming language found in banks, logistics and large company systems. We use it when your system is already built on it.',
      sr: 'Programski jezik koji se sreće u bankama, logistici i velikim poslovnim sistemima. Koristimo ga kada je vaš sistem već na njemu.',
    },
  },
  spring: {
    name: 'Spring Boot', icon: 'springboot', group: 'backend',
    what: {
      en: 'The standard Java framework for business services and APIs.',
      sr: 'Standardni Java framework za poslovne servise i API-je.',
    },
  },
  rust: {
    name: 'Rust', icon: 'rust', group: 'backend',
    what: {
      en: 'A programming language for parts that have to be very fast and safe with memory.',
      sr: 'Programski jezik za delove koji moraju da budu veoma brzi i bezbedni u radu sa memorijom.',
    },
  },
  php: {
    name: 'PHP', icon: 'php', group: 'backend',
    what: {
      en: 'The language behind WordPress and a large part of the web. We use it for work on existing sites and shops.',
      sr: 'Jezik iza WordPress-a i velikog dela weba. Koristimo ga za rad na postojećim sajtovima i prodavnicama.',
    },
  },
  laravel: {
    name: 'Laravel', icon: 'laravel', group: 'backend',
    what: {
      en: 'A PHP framework for web applications, with users, queues and an admin layer ready to use.',
      sr: 'PHP framework za web aplikacije, sa gotovim korisnicima, redovima poslova i admin slojem.',
    },
  },
  nestjs: {
    name: 'NestJS', icon: 'nestjs', group: 'backend',
    what: {
      en: 'A structured Node.js framework for larger back-end systems, where several developers work on the same code.',
      sr: 'Strukturisan Node.js framework za veće backend sisteme, gde na istom kodu radi više programera.',
    },
  },
  express: {
    name: 'Express', icon: 'express', group: 'backend',
    what: {
      en: 'A small Node.js framework for simple APIs and services.',
      sr: 'Mali Node.js framework za jednostavne API-je i servise.',
    },
  },
  graphql: {
    name: 'GraphQL', icon: 'graphql', group: 'backend',
    what: {
      en: 'A way to build an API where the application asks for exactly the data it needs in one request.',
      sr: 'Način da se napravi API u kom aplikacija jednim zahtevom traži tačno one podatke koji joj trebaju.',
    },
  },
  openapi: {
    name: 'OpenAPI', icon: 'openapiinitiative', group: 'backend',
    what: {
      en: 'A standard description of an API. Other teams and systems connect to it from the document, without guessing.',
      sr: 'Standardni opis API-ja. Drugi timovi i sistemi se povezuju na osnovu dokumenta, bez nagađanja.',
    },
  },
  websocket: {
    name: 'WebRTC / WebSockets', icon: 'webrtc', group: 'backend',
    what: {
      en: 'A live connection between the browser and the server, for chat, notifications and screens that update on their own.',
      sr: 'Živa veza između pregledača i servera, za čet, obaveštenja i ekrane koji se sami osvežavaju.',
    },
  },
  postgres: {
    name: 'PostgreSQL', icon: 'postgresql', group: 'backend',
    what: {
      en: 'An open-source database. Our first choice for business data: reliable, with full-text search built in and vector search as an extension.',
      sr: 'Baza podataka otvorenog koda. Naš prvi izbor za poslovne podatke: pouzdana, sa ugrađenom pretragom teksta i vektorskom pretragom kao dodatkom.',
    },
  },
  mysql: {
    name: 'MySQL', icon: 'mysql', group: 'backend',
    what: {
      en: 'A widely used database, common under WordPress and web shops.',
      sr: 'Široko korišćena baza podataka, česta ispod WordPress-a i web prodavnica.',
    },
  },
  sqlite: {
    name: 'SQLite', icon: 'sqlite', group: 'backend',
    what: {
      en: 'A database kept in one file, with no separate server. Good for small applications and data that lives beside the program.',
      sr: 'Baza podataka u jednom fajlu, bez posebnog servera. Dobra za male aplikacije i podatke koji stoje uz sam program.',
    },
    here: {
      en: 'The assistant on this site keeps its copy of our public documents in SQLite.',
      sr: 'Asistent na ovom sajtu čuva kopiju naših javnih dokumenata u SQLite-u.',
    },
  },
  redis: {
    name: 'Redis', icon: 'redis', group: 'backend',
    what: {
      en: 'A very fast in-memory store, for caching, sessions and short queues.',
      sr: 'Veoma brzo skladište u memoriji, za keš, sesije i kratke redove poslova.',
    },
  },
  mongodb: {
    name: 'MongoDB', icon: 'mongodb', group: 'backend',
    what: {
      en: 'A database that stores documents in place of tables. It suits data whose shape changes often.',
      sr: 'Baza koja čuva dokumente umesto tabela. Odgovara podacima čiji se oblik često menja.',
    },
  },
  rabbitmq: {
    name: 'RabbitMQ', icon: 'rabbitmq', group: 'backend',
    what: {
      en: 'A message queue. Systems hand work to each other through it, so nothing is lost when one of them is busy or down.',
      sr: 'Red poruka. Sistemi preko njega predaju posao jedan drugom, pa se ništa ne gubi kada je neki zauzet ili ne radi.',
    },
  },
  prisma: {
    name: 'Prisma', icon: 'prisma', group: 'backend',
    what: {
      en: 'A tool between the code and the database that keeps the two in step and makes changes to the database safer.',
      sr: 'Alat između koda i baze koji ih drži usklađenim i čini izmene baze bezbednijim.',
    },
  },
  firebase: {
    name: 'Firebase', icon: 'firebase', group: 'backend',
    what: {
      en: 'Google’s ready-made back end for apps: sign-in, a database and push notifications without servers of your own.',
      sr: 'Google-ov gotov backend za aplikacije: prijava, baza i push obaveštenja bez sopstvenih servera.',
    },
  },

  react: {
    name: 'React', icon: 'react', group: 'web',
    what: {
      en: 'A library for building interfaces from reusable parts. The most widely used choice for web applications.',
      sr: 'Biblioteka za izradu interfejsa od delova koji se ponovo koriste. Najčešći izbor za web aplikacije.',
    },
  },
  nextjs: {
    name: 'Next.js', icon: 'nextdotjs', group: 'web',
    what: {
      en: 'A React framework for sites and applications that load fast and are found by search engines.',
      sr: 'React framework za sajtove i aplikacije koje se brzo učitavaju i koje pretraživači pronalaze.',
    },
  },
  astro: {
    name: 'Astro', icon: 'astro', group: 'web',
    what: {
      en: 'A framework for fast content sites. Pages are built in advance, so the visitor’s browser has little to do.',
      sr: 'Framework za brze sajtove sa sadržajem. Strane se prave unapred, pa pregledač posetioca ima malo posla.',
    },
    here: {
      en: 'This site is built with Astro.',
      sr: 'Ovaj sajt je napravljen u Astru.',
    },
  },
  angular: {
    name: 'Angular', icon: 'angular', group: 'web',
    what: {
      en: 'A framework for large web applications, common in companies with big internal systems.',
      sr: 'Framework za velike web aplikacije, čest u firmama sa velikim internim sistemima.',
    },
  },
  tailwind: {
    name: 'Tailwind CSS', icon: 'tailwindcss', group: 'web',
    what: {
      en: 'A way to write styles next to the markup, which keeps a design consistent across many screens.',
      sr: 'Način da se stilovi pišu uz sam HTML, što drži dizajn doslednim na mnogo ekrana.',
    },
  },
  vite: {
    name: 'Vite', icon: 'vite', group: 'web',
    what: {
      en: 'A build tool that makes development fast and the finished code small.',
      sr: 'Alat za izgradnju koji ubrzava razvoj i smanjuje gotov kod.',
    },
  },
  wordpress: {
    name: 'WordPress', icon: 'wordpress', group: 'web',
    what: {
      en: 'The most widely used system for sites you edit yourselves. We build on it when the team has to change content without a developer.',
      sr: 'Najrašireniji sistem za sajtove koje sami uređujete. Na njemu gradimo kada tim treba da menja sadržaj bez programera.',
    },
  },
  webflow: {
    name: 'Webflow', icon: 'webflow', group: 'web',
    what: {
      en: 'A visual builder for marketing sites. The design team can change pages without a developer.',
      sr: 'Vizuelni alat za marketinške sajtove. Dizajn tim može da menja strane bez programera.',
    },
  },
  shopify: {
    name: 'Shopify', icon: 'shopify', group: 'web',
    what: {
      en: 'A hosted online shop with payments and stock built in. It suits a shop that wants to sell without servers of its own.',
      sr: 'Gotova online prodavnica sa ugrađenim plaćanjem i zalihama. Odgovara prodavnici koja želi da prodaje bez sopstvenih servera.',
    },
  },
  woocommerce: {
    name: 'WooCommerce', icon: 'woocommerce', group: 'web',
    what: {
      en: 'An online shop inside WordPress. It suits a shop that already has a WordPress site.',
      sr: 'Online prodavnica unutar WordPress-a. Odgovara prodavnici koja već ima WordPress sajt.',
    },
  },
  flutter: {
    name: 'Flutter', icon: 'flutter', group: 'web',
    what: {
      en: 'One codebase for an Android and an iPhone app.',
      sr: 'Jedan kod za Android i iPhone aplikaciju.',
    },
  },
  reactnative: {
    name: 'React Native', group: 'web',
    what: {
      en: 'Mobile apps for Android and iPhone written with React, sharing code with the web application.',
      sr: 'Mobilne aplikacije za Android i iPhone pisane u React-u, koje dele kod sa web aplikacijom.',
    },
  },
  android: {
    name: 'Android', icon: 'android', group: 'web',
    what: {
      en: 'Apps for Android phones and tablets, published on Google Play.',
      sr: 'Aplikacije za Android telefone i tablete, objavljene na Google Play-u.',
    },
  },
  ios: {
    name: 'iPhone (iOS)', icon: 'apple', group: 'web',
    what: {
      en: 'Apps for iPhone and iPad, published on the App Store.',
      sr: 'Aplikacije za iPhone i iPad, objavljene na App Store-u.',
    },
  },
  kotlin: {
    name: 'Kotlin', icon: 'kotlin', group: 'web',
    what: {
      en: 'The language for native Android apps, for when an app needs everything the phone can do.',
      sr: 'Jezik za izvorne Android aplikacije, kada aplikaciji treba sve što telefon može.',
    },
  },
  swift: {
    name: 'Swift', icon: 'swift', group: 'web',
    what: {
      en: 'The language for native iPhone and iPad apps.',
      sr: 'Jezik za izvorne iPhone i iPad aplikacije.',
    },
  },
  supabase: {
    name: 'Supabase', icon: 'supabase', group: 'web',
    what: {
      en: 'A ready-made back end on PostgreSQL: a database, sign-in and file storage. A quick start for a new application.',
      sr: 'Gotov backend na PostgreSQL-u: baza, prijava i skladište fajlova. Brz početak za novu aplikaciju.',
    },
  },

  docker: {
    name: 'Docker', icon: 'docker', group: 'devops',
    what: {
      en: 'Packs an application with everything it needs, so it runs the same on a laptop, in tests and on the server.',
      sr: 'Pakuje aplikaciju sa svim što joj treba, pa radi isto na laptopu, u testovima i na serveru.',
    },
  },
  kubernetes: {
    name: 'Kubernetes', icon: 'kubernetes', group: 'devops',
    what: {
      en: 'Runs many containers across several servers, restarts what fails and adds copies when traffic grows.',
      sr: 'Pokreće mnogo kontejnera na više servera, ponovo diže ono što padne i dodaje kopije kada saobraćaj poraste.',
    },
  },
  terraform: {
    name: 'Terraform', icon: 'terraform', group: 'devops',
    what: {
      en: 'Describes servers and cloud services as code, so an environment can be reviewed, repeated and rebuilt.',
      sr: 'Opisuje servere i cloud servise kao kod, pa okruženje može da se pregleda, ponovi i ponovo podigne.',
    },
  },
  ansible: {
    name: 'Ansible', icon: 'ansible', group: 'devops',
    what: {
      en: 'Sets up and updates servers from a written recipe, the same way every time.',
      sr: 'Podešava i ažurira servere po zapisanom receptu, svaki put na isti način.',
    },
  },
  githubactions: {
    name: 'GitHub Actions', icon: 'githubactions', group: 'devops',
    what: {
      en: 'Runs tests and deployment on every change to the code.',
      sr: 'Pokreće testove i objavljivanje na svaku izmenu koda.',
    },
    here: {
      en: 'Every change to this site is tested by GitHub Actions before it goes live.',
      sr: 'Svaku izmenu ovog sajta GitHub Actions testira pre nego što ode uživo.',
    },
  },
  gitlab: {
    name: 'GitLab CI', icon: 'gitlab', group: 'devops',
    what: {
      en: 'Tests and deployment built into GitLab, for teams that keep their code there.',
      sr: 'Testovi i objavljivanje ugrađeni u GitLab, za timove koji tamo drže kod.',
    },
  },
  grafana: {
    name: 'Grafana', icon: 'grafana', group: 'devops',
    what: {
      en: 'Dashboards for the state of servers and applications, with alerts when something goes wrong.',
      sr: 'Kontrolne table za stanje servera i aplikacija, sa upozorenjima kada nešto krene loše.',
    },
  },
  prometheus: {
    name: 'Prometheus', icon: 'prometheus', group: 'devops',
    what: {
      en: 'Collects measurements from servers and applications over time. Grafana draws them.',
      sr: 'Prikuplja merenja sa servera i aplikacija kroz vreme. Grafana ih prikazuje.',
    },
  },
  opentelemetry: {
    name: 'OpenTelemetry', icon: 'opentelemetry', group: 'devops',
    what: {
      en: 'A standard for following one request through several services, to find where it slows down or fails.',
      sr: 'Standard za praćenje jednog zahteva kroz više servisa, da se nađe gde usporava ili puca.',
    },
  },
  sentry: {
    name: 'Sentry', icon: 'sentry', group: 'devops',
    what: {
      en: 'Reports errors from a live application, with the place in the code and what the user was doing.',
      sr: 'Javlja greške iz žive aplikacije, sa mestom u kodu i onim što je korisnik radio.',
    },
  },
  nginx: {
    name: 'Nginx', icon: 'nginx', group: 'devops',
    what: {
      en: 'A web server and reverse proxy in front of applications. It serves files, handles HTTPS and shares traffic.',
      sr: 'Web server i reverse proxy ispred aplikacija. Služi fajlove, vodi HTTPS i raspoređuje saobraćaj.',
    },
  },
  linux: {
    name: 'Linux', icon: 'linux', group: 'devops',
    what: {
      en: 'The operating system most servers run on.',
      sr: 'Operativni sistem na kom radi većina servera.',
    },
  },
  proxmox: {
    name: 'Proxmox', icon: 'proxmox', group: 'devops',
    what: {
      en: 'Runs several virtual servers on one physical machine in your office or data centre.',
      sr: 'Pokreće više virtuelnih servera na jednoj fizičkoj mašini u vašoj kancelariji ili data centru.',
    },
  },
  cloudflare: {
    name: 'Cloudflare', icon: 'cloudflare', group: 'devops',
    what: {
      en: 'DNS, protection from attacks and a fast network in front of a site.',
      sr: 'DNS, zaštita od napada i brza mreža ispred sajta.',
    },
    here: {
      en: 'The domain, the email forwarding and the assistant’s AI model of this site run through Cloudflare.',
      sr: 'Domen, prosleđivanje imejla i AI model asistenta ovog sajta idu preko Cloudflare-a.',
    },
  },
  aws: {
    name: 'AWS', group: 'devops',
    what: {
      en: 'Amazon’s cloud. We use it when a system needs services only a large cloud has, or when your company is already there.',
      sr: 'Amazonov cloud. Koristimo ga kada sistemu trebaju servisi koje ima samo veliki cloud, ili kada je vaša firma već tamo.',
    },
  },
  azure: {
    name: 'Microsoft Azure', group: 'devops',
    what: {
      en: 'Microsoft’s cloud. The natural choice for a company that works in Microsoft 365.',
      sr: 'Microsoftov cloud. Prirodan izbor za firmu koja radi u Microsoft 365.',
    },
  },
  googlecloud: {
    name: 'Google Cloud', icon: 'googlecloud', group: 'devops',
    what: {
      en: 'Google’s cloud, for applications, data and AI services.',
      sr: 'Google-ov cloud, za aplikacije, podatke i AI servise.',
    },
  },
  hetzner: {
    name: 'Hetzner', icon: 'hetzner', group: 'devops',
    what: {
      en: 'A European hosting company with servers in Germany and Finland. Good value when the data should stay in the EU.',
      sr: 'Evropska hosting firma sa serverima u Nemačkoj i Finskoj. Povoljna kada podaci treba da ostanu u EU.',
    },
  },
  digitalocean: {
    name: 'DigitalOcean', icon: 'digitalocean', group: 'devops',
    what: {
      en: 'A simple cloud for small and medium applications.',
      sr: 'Jednostavan cloud za male i srednje aplikacije.',
    },
  },
  vercel: {
    name: 'Vercel', icon: 'vercel', group: 'devops',
    what: {
      en: 'Hosting for Next.js and other front-end projects, with a preview for every change.',
      sr: 'Hosting za Next.js i druge frontend projekte, sa pregledom svake izmene.',
    },
  },
  uptimekuma: {
    name: 'Uptime Kuma', icon: 'uptimekuma', group: 'devops',
    what: {
      en: 'Checks every minute that a site or service answers, and sends a message when it does not.',
      sr: 'Svakog minuta proverava da li sajt ili servis odgovara i šalje poruku kada ne odgovara.',
    },
  },
  nextcloud: {
    name: 'Nextcloud', icon: 'nextcloud', group: 'devops',
    what: {
      en: 'Your own file storage, calendar and contacts on your server, in place of a public cloud drive.',
      sr: 'Sopstveno skladište fajlova, kalendar i kontakti na vašem serveru, umesto javnog cloud diska.',
    },
  },

  owasp: {
    name: 'OWASP', icon: 'owasp', group: 'security',
    what: {
      en: 'The public lists of the most common security mistakes in web applications. We check our work and yours against them.',
      sr: 'Javne liste najčešćih bezbednosnih grešaka u web aplikacijama. Po njima proveravamo svoj i vaš rad.',
    },
  },
  keycloak: {
    name: 'Keycloak', icon: 'keycloak', group: 'security',
    what: {
      en: 'An open-source sign-in server: one login for several applications, with roles and two-step sign-in.',
      sr: 'Server za prijavu otvorenog koda: jedna prijava za više aplikacija, sa ulogama i prijavom u dva koraka.',
    },
  },
  auth0: {
    name: 'Auth0', icon: 'auth0', group: 'security',
    what: {
      en: 'Sign-in as a service, for when a team does not want to run its own.',
      sr: 'Prijava kao servis, kada tim ne želi da vodi sopstvenu.',
    },
  },
  wireguard: {
    name: 'WireGuard', icon: 'wireguard', group: 'security',
    what: {
      en: 'A fast, modern VPN. It connects offices, servers and people who work from home.',
      sr: 'Brz, moderan VPN. Povezuje kancelarije, servere i ljude koji rade od kuće.',
    },
  },
  letsencrypt: {
    name: 'Let’s Encrypt', icon: 'letsencrypt', group: 'security',
    what: {
      en: 'Free HTTPS certificates that renew on their own.',
      sr: 'Besplatni HTTPS sertifikati koji se sami obnavljaju.',
    },
  },
  protonmail: {
    name: 'Proton Mail', icon: 'protonmail', group: 'security',
    what: {
      en: 'Encrypted email from Switzerland, with your own domain if you want one.',
      sr: 'Šifrovan imejl iz Švajcarske, sa sopstvenim domenom ako ga želite.',
    },
  },
  protonvpn: {
    name: 'Proton VPN', icon: 'protonvpn', group: 'security',
    what: {
      en: 'A VPN from the same company as Proton Mail. You buy the subscription in your own name and we set it up with you.',
      sr: 'VPN iste firme kao Proton Mail. Pretplatu kupujete na svoje ime, a mi ga podešavamo sa vama.',
    },
  },
  mullvad: {
    name: 'Mullvad VPN', icon: 'mullvad', group: 'security',
    what: {
      en: 'A VPN that asks for no email and no personal data. You buy it in your own name.',
      sr: 'VPN koji ne traži imejl ni lične podatke. Kupujete ga na svoje ime.',
    },
  },
  signal: {
    name: 'Signal', icon: 'signal', group: 'security',
    what: {
      en: 'An encrypted messenger for calls and messages.',
      sr: 'Šifrovana aplikacija za pozive i poruke.',
    },
  },
  kali: {
    name: 'Kali Linux', icon: 'kalilinux', group: 'security',
    what: {
      en: 'A Linux system with the tools for security testing. We use it in security reviews.',
      sr: 'Linux sistem sa alatima za bezbednosno testiranje. Koristimo ga u bezbednosnim pregledima.',
    },
  },
  wireshark: {
    name: 'Wireshark', icon: 'wireshark', group: 'security',
    what: {
      en: 'Shows what travels over a network. We use it to find the cause of a network problem or an intrusion.',
      sr: 'Prikazuje šta putuje mrežom. Njime tražimo uzrok problema u mreži ili upada.',
    },
  },

  pytest: {
    name: 'Pytest', icon: 'pytest', group: 'testing',
    what: {
      en: 'Automated tests for Python code.',
      sr: 'Automatski testovi za Python kod.',
    },
  },
  playwright: {
    name: 'Playwright', group: 'testing',
    what: {
      en: 'Drives a real browser in tests: it clicks through the site the way a visitor would.',
      sr: 'Upravlja pravim pregledačem u testovima: klikće kroz sajt kao što bi posetilac.',
    },
    here: {
      en: 'The demo video on our home page is recorded with Playwright.',
      sr: 'Demo video na našoj početnoj strani snimljen je Playwright-om.',
    },
  },
  vitest: {
    name: 'Vitest', icon: 'vitest', group: 'testing',
    what: {
      en: 'Fast automated tests for JavaScript and TypeScript code.',
      sr: 'Brzi automatski testovi za JavaScript i TypeScript kod.',
    },
  },
  jest: {
    name: 'Jest', icon: 'jest', group: 'testing',
    what: {
      en: 'Automated tests for JavaScript, common in React projects.',
      sr: 'Automatski testovi za JavaScript, česti u React projektima.',
    },
  },
  cypress: {
    name: 'Cypress', icon: 'cypress', group: 'testing',
    what: {
      en: 'Browser tests for web applications, with a recording of every step.',
      sr: 'Testovi u pregledaču za web aplikacije, sa snimkom svakog koraka.',
    },
  },
  selenium: {
    name: 'Selenium', icon: 'selenium', group: 'testing',
    what: {
      en: 'Browser automation for tests, common in older and larger systems.',
      sr: 'Automatizacija pregledača za testove, česta u starijim i većim sistemima.',
    },
  },
  postman: {
    name: 'Postman', icon: 'postman', group: 'testing',
    what: {
      en: 'A tool for trying and documenting APIs.',
      sr: 'Alat za isprobavanje i dokumentovanje API-ja.',
    },
  },
  git: {
    name: 'Git', icon: 'git', group: 'testing',
    what: {
      en: 'Keeps the full history of the code: who changed what, when and why.',
      sr: 'Čuva celu istoriju koda: ko je šta promenio, kada i zašto.',
    },
  },
  github: {
    name: 'GitHub', icon: 'github', group: 'testing',
    what: {
      en: 'Where code is kept and reviewed before it is merged.',
      sr: 'Mesto gde se kod čuva i pregleda pre spajanja.',
    },
    here: {
      en: 'The code of this site is kept on GitHub, and every change goes through a review.',
      sr: 'Kod ovog sajta je na GitHubu i svaka izmena prolazi pregled.',
    },
  },

  pandas: {
    name: 'pandas', icon: 'pandas', group: 'data',
    what: {
      en: 'A Python library for tables: cleaning, joining and summarising data from Excel, CSV files and databases.',
      sr: 'Python biblioteka za tabele: čišćenje, spajanje i sažimanje podataka iz Excela, CSV fajlova i baza.',
    },
  },
  numpy: {
    name: 'NumPy', icon: 'numpy', group: 'data',
    what: {
      en: 'The Python library for fast work with numbers, under most data and AI tools.',
      sr: 'Python biblioteka za brz rad sa brojevima, ispod većine alata za podatke i AI.',
    },
  },
  sklearn: {
    name: 'scikit-learn', icon: 'scikitlearn', group: 'data',
    what: {
      en: 'Classic machine learning in Python: forecasts, classification and grouping on your own data.',
      sr: 'Klasično mašinsko učenje u Pythonu: prognoze, klasifikacija i grupisanje na vašim podacima.',
    },
  },
  pytorch: {
    name: 'PyTorch', icon: 'pytorch', group: 'data',
    what: {
      en: 'A library for training and running neural networks.',
      sr: 'Biblioteka za treniranje i pokretanje neuronskih mreža.',
    },
  },
  jupyter: {
    name: 'Jupyter', icon: 'jupyter', group: 'data',
    what: {
      en: 'Notebooks where an analysis is written, run and explained in one place.',
      sr: 'Sveske u kojima se analiza piše, pokreće i objašnjava na jednom mestu.',
    },
  },

  odoo: {
    name: 'Odoo', icon: 'odoo', group: 'systems', wordmark: true,
    what: {
      en: 'An open-source ERP: sales, stock, purchasing, accounting and more in one system. We write custom modules and connect it to other systems.',
      sr: 'ERP otvorenog koda: prodaja, zalihe, nabavka, računovodstvo i ostalo u jednom sistemu. Pišemo module po meri i povezujemo ga sa drugim sistemima.',
    },
    here: {
      en: 'Where a company needed it in Odoo, we wrote custom Odoo modules for the processes it wanted to automate.',
      sr: 'Tamo gde je firmi trebao Odoo, pisali smo Odoo module po meri za procese koje je htela da automatizuje.',
    },
  },
  n8n: {
    name: 'n8n', icon: 'n8n', group: 'systems',
    what: {
      en: 'An automation tool you can host yourself. It connects applications into a flow, with code where a step needs it.',
      sr: 'Alat za automatizaciju koji možete da držite kod sebe. Povezuje aplikacije u tok, sa kodom tamo gde koraku treba.',
    },
  },
  make: {
    name: 'Make', icon: 'make', group: 'systems',
    what: {
      en: 'A visual automation service that connects applications without code. Good for a first version of a flow.',
      sr: 'Vizuelni servis za automatizaciju koji povezuje aplikacije bez koda. Dobar za prvu verziju toka.',
    },
  },
  zapier: {
    name: 'Zapier', icon: 'zapier', group: 'systems',
    what: {
      en: 'The best-known service for connecting applications: when something happens in one, it does a step in another.',
      sr: 'Najpoznatiji servis za povezivanje aplikacija: kada se nešto desi u jednoj, uradi korak u drugoj.',
    },
  },
  sheets: {
    name: 'Google Sheets', icon: 'googlesheets', group: 'systems',
    what: {
      en: 'Spreadsheets many businesses already run on. We read from them, write to them, or move the data out when they are outgrown.',
      sr: 'Tabele na kojima mnoge firme već rade. Čitamo iz njih, upisujemo u njih ili selimo podatke kada ih firma preraste.',
    },
  },
  hubspot: {
    name: 'HubSpot', icon: 'hubspot', group: 'systems',
    what: {
      en: 'A CRM for sales and marketing. We connect it to your site, forms and other systems.',
      sr: 'CRM za prodaju i marketing. Povezujemo ga sa vašim sajtom, formularima i drugim sistemima.',
    },
  },
  notion: {
    name: 'Notion', icon: 'notion', group: 'systems',
    what: {
      en: 'Notes, documents and simple databases for a team. Often the source an internal assistant answers from.',
      sr: 'Beleške, dokumenti i jednostavne baze za tim. Često izvor iz kog interni asistent odgovara.',
    },
  },
  jira: {
    name: 'Jira', icon: 'jira', group: 'systems',
    what: {
      en: 'Task tracking for teams. We connect it to code, support and reports.',
      sr: 'Praćenje zadataka za timove. Povezujemo ga sa kodom, podrškom i izveštajima.',
    },
  },
  slack: {
    name: 'Slack', group: 'systems',
    what: {
      en: 'Team chat. Alerts, approvals and assistant answers can arrive there.',
      sr: 'Timski čet. Tamo mogu da stižu upozorenja, odobrenja i odgovori asistenta.',
    },
  },
  whatsapp: {
    name: 'WhatsApp Business', icon: 'whatsapp', group: 'systems',
    what: {
      en: 'The official way for a business to answer customers on WhatsApp, also through an assistant.',
      sr: 'Zvaničan način da firma odgovara klijentima na WhatsApp-u, i preko asistenta.',
    },
  },
  telegram: {
    name: 'Telegram', icon: 'telegram', group: 'systems',
    what: {
      en: 'A messenger with an open interface for bots: notifications, orders and assistants.',
      sr: 'Aplikacija za poruke sa otvorenim interfejsom za botove: obaveštenja, porudžbine i asistenti.',
    },
  },
  twilio: {
    name: 'Twilio', group: 'systems',
    what: {
      en: 'A service for SMS, phone calls and WhatsApp from your own software.',
      sr: 'Servis za SMS, telefonske pozive i WhatsApp iz vašeg softvera.',
    },
  },
  gcal: {
    name: 'Google Calendar', icon: 'googlecalendar', group: 'systems',
    what: {
      en: 'A calendar with an interface for software. Bookings from a site go straight into it.',
      sr: 'Kalendar sa interfejsom za softver. Zakazivanja sa sajta idu pravo u njega.',
    },
    here: {
      en: 'The free times for a software call on our booking page come from Google Calendar.',
      sr: 'Slobodni termini za razgovor o softveru na našoj strani za zakazivanje dolaze iz Google kalendara.',
    },
  },

  bitcoin: {
    name: 'Bitcoin', icon: 'bitcoin', group: 'crypto',
    what: {
      en: 'Payment in Bitcoin straight to your own wallet. We set up the software and never hold your money or keys.',
      sr: 'Plaćanje u Bitcoinu pravo u vaš novčanik. Mi podešavamo softver i nikada ne držimo vaš novac ni ključeve.',
    },
  },
  lightning: {
    name: 'Lightning', icon: 'lightning', group: 'crypto',
    what: {
      en: 'A network on top of Bitcoin for small payments that arrive in seconds.',
      sr: 'Mreža iznad Bitcoina za male uplate koje stižu za nekoliko sekundi.',
    },
  },
  monero: {
    name: 'Monero', icon: 'monero', group: 'crypto',
    what: {
      en: 'A private cryptocurrency, received straight into your own wallet.',
      sr: 'Privatna kriptovaluta, koja stiže pravo u vaš novčanik.',
    },
  },
  ethereum: {
    name: 'Ethereum', icon: 'ethereum', group: 'crypto',
    what: {
      en: 'A network for payments and stablecoins, received in your own wallet.',
      sr: 'Mreža za plaćanja i stablecoine, koji stižu u vaš novčanik.',
    },
  },
  tether: {
    name: 'USDT', icon: 'tether', group: 'crypto',
    what: {
      en: 'A dollar-pegged stablecoin, for customers who want to pay in crypto without the price moving.',
      sr: 'Stablecoin vezan za dolar, za klijente koji žele da plate kriptom bez promene cene.',
    },
  },
  stripe: {
    name: 'Stripe', icon: 'stripe', group: 'crypto',
    what: {
      en: 'Card payments online, where Stripe is available to your company.',
      sr: 'Plaćanje karticama na internetu, tamo gde je Stripe dostupan vašoj firmi.',
    },
  },
  paypal: {
    name: 'PayPal', icon: 'paypal', group: 'crypto',
    what: {
      en: 'Payments from customers who already have a PayPal account.',
      sr: 'Uplate od klijenata koji već imaju PayPal nalog.',
    },
  },

  figma: {
    name: 'Figma', icon: 'figma', group: 'design',
    what: {
      en: 'The design tool where screens, logos and prototypes are drawn. You see the design in the browser and comment on it.',
      sr: 'Alat u kom se crtaju ekrani, logoi i prototipi. Dizajn vidite u pregledaču i komentarišete ga.',
    },
  },
  photoshop: {
    name: 'Adobe Photoshop', group: 'design',
    what: {
      en: 'Photo editing and retouching, and graphics for social media and print.',
      sr: 'Obrada i retuš fotografija, i grafika za društvene mreže i štampu.',
    },
  },
  illustrator: {
    name: 'Adobe Illustrator', group: 'design',
    what: {
      en: 'Vector drawing, for logos and print that stay sharp at any size.',
      sr: 'Vektorsko crtanje, za logoe i štampu koji ostaju oštri u svakoj veličini.',
    },
  },

  davinci: {
    name: 'DaVinci Resolve', icon: 'davinciresolve', group: 'video',
    what: {
      en: 'Video editing with strong colour and sound tools.',
      sr: 'Video montaža sa jakim alatima za boju i zvuk.',
    },
  },
  premiere: {
    name: 'Adobe Premiere Pro', group: 'video',
    what: {
      en: 'Video editing, common in production teams, so projects are easy to hand over.',
      sr: 'Video montaža, česta u produkcijama, pa se projekti lako predaju.',
    },
  },
  aftereffects: {
    name: 'Adobe After Effects', group: 'video',
    what: {
      en: 'Motion graphics: animated titles, logos and effects.',
      sr: 'Animirana grafika: animirani naslovi, logoi i efekti.',
    },
  },
  ffmpeg: {
    name: 'FFmpeg', icon: 'ffmpeg', group: 'video',
    what: {
      en: 'A command-line tool that converts, cuts and compresses video and sound.',
      sr: 'Alat iz komandne linije koji konvertuje, seče i kompresuje video i zvuk.',
    },
    here: {
      en: 'The videos on this site are cut and compressed with FFmpeg.',
      sr: 'Video snimci na ovom sajtu isečeni su i kompresovani FFmpeg-om.',
    },
  },

  camera: { name: { en: 'Our photographers’ professional cameras and lighting', sr: 'Profesionalni aparati i rasveta naših fotografa' }, group: 'photo' },
  rental: { name: { en: 'Higher-end gear rented when a shoot needs it', sr: 'Bolja oprema, iznajmljena kada snimanje to traži' }, group: 'photo' },
};

export const groupOrder: TechGroup[] = ['backend', 'web', 'devops', 'security', 'testing', 'ai', 'data', 'systems', 'crypto', 'design', 'video', 'photo'];

/** Which logos a service page shows under "What we build with". */
export const toolsByService: Record<string, string[]> = {
  'it-consulting': ['linux', 'protonmail', 'wireguard', 'proxmox', 'nextcloud', 'docker', 'anthropic'],
  'devops-cloud': ['docker', 'kubernetes', 'terraform', 'grafana', 'prometheus', 'ansible', 'githubactions', 'gitlab', 'sentry', 'nginx', 'proxmox', 'hetzner', 'cloudflare', 'googlecloud'],
  'server-care': ['linux', 'ansible', 'nginx', 'docker', 'grafana', 'prometheus', 'uptimekuma', 'wireguard', 'letsencrypt', 'hetzner'],
  'website-care': ['wordpress', 'woocommerce', 'cloudflare', 'letsencrypt', 'nginx', 'uptimekuma'],
  'incident-help': ['linux', 'wordpress', 'cloudflare', 'wireshark', 'nginx'],
  'privacy-setup': ['protonmail', 'protonvpn', 'mullvad', 'signal'],
  security: ['owasp', 'wireguard', 'protonmail', 'letsencrypt', 'kali', 'wireshark'],
  websites: ['wordpress', 'webflow', 'nextjs', 'shopify', 'astro', 'woocommerce', 'stripe', 'paypal'],
  'business-applications': ['python', 'fastapi', 'react', 'postgres', 'laravel', 'django', 'go', 'nextjs', 'redis', 'odoo', 'docker'],
  apps: ['flutter', 'react', 'android', 'ios', 'kotlin', 'swift', 'supabase', 'stripe'],
  'digital-safety': ['protonmail', 'protonvpn', 'mullvad', 'nextcloud'],
  'online-payments': ['paypal', 'bitcoin', 'lightning', 'monero', 'woocommerce', 'shopify'],
  'ai-automation': ['anthropic', 'openai', 'n8n', 'mcp', 'make', 'zapier', 'sheets', 'odoo'],
  chatbots: ['anthropic', 'openai', 'whatsapp', 'telegram', 'gemini', 'mcp', 'twilio'],
  'document-ai': ['anthropic', 'openai', 'mistral', 'sheets', 'odoo'],
  'knowledge-assistant': ['anthropic', 'ollama', 'mcp', 'openai', 'postgres'],
  'personal-ai': ['ollama', 'huggingface', 'mistral', 'linux'],
  'ai-infrastructure': ['ollama', 'huggingface', 'docker', 'linux', 'mcp'],
  'ui-ux-design': ['figma'],
  'graphic-design': ['figma', 'photoshop', 'illustrator'],
  'brand-identity': ['figma', 'illustrator', 'photoshop'],
  'personal-brand': ['figma', 'webflow', 'photoshop'],
  'short-form': ['davinci', 'premiere', 'aftereffects', 'ffmpeg'],
  'long-form': ['davinci', 'premiere', 'ffmpeg'],
  'creator-launch': ['davinci', 'figma', 'premiere'],
  'memory-film': ['davinci', 'premiere'],
  'ai-video': ['elevenlabs', 'davinci', 'openai', 'gemini', 'aftereffects'],
  'promo-edits': ['davinci', 'premiere', 'aftereffects'],
  'photo-restoration': ['photoshop'],
  product: ['camera', 'rental', 'photoshop'],
  'brand-business': ['camera', 'rental', 'photoshop'],
  portraits: ['camera', 'rental', 'photoshop'],
  'events-weddings': ['camera', 'rental', 'photoshop'],
};

/** Logos on each area's tile on the home page. */
export const toolsByFamily: Record<string, string[]> = {
  'software-engineering': ['python', 'nextjs', 'anthropic', 'mcp', 'docker', 'kubernetes'],
  'design-branding': ['figma', 'webflow'],
  'video-editing': ['davinci', 'elevenlabs', 'ffmpeg'],
  photography: [],
};

/**
 * The few logos shown on a service card: tools with a real logo first (no wide wordmarks),
 * so every card shows a tidy row of the same-size icons. A service with no real logo shows none.
 */
export function cardTools(slug: string, n = 4): string[] {
  const all = toolsByService[slug] ?? [];
  const iconic = all.filter((id) => tech[id]?.icon && !tech[id]?.wordmark);
  return iconic.slice(0, n);
}

// A tool named in a list above but missing from `tech` would show as a blank logo: stop the build.
for (const [where, ids] of [...Object.entries(toolsByService), ...Object.entries(toolsByFamily)]) {
  for (const id of ids) if (!tech[id]) throw new Error(`tech.ts: "${id}" (listed under "${where}") is not in the tech list`);
}

/** The services that list a tool, in the order of the lists above. */
export function servicesUsing(id: string): string[] {
  return Object.entries(toolsByService)
    .filter(([, ids]) => ids.includes(id))
    .map(([slug]) => slug);
}

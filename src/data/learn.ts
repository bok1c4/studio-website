import type { Loc } from '../i18n';

/**
 * The "Privacy and anonymity" learning page: plain explanations of privacy
 * tools, for education and research only. Not a service list and not advice.
 */
export interface Topic {
  id: string;
  name: Loc;
  what: Loc;
  why: Loc;
  mind: Loc;
  /** Longer explanation, behind "Read more". */
  more?: Loc[];
}

export const topics: Topic[] = [
  {
    id: 'grapheneos',
    name: { en: 'GrapheneOS', sr: 'GrapheneOS' },
    what: {
      en: 'A version of Android built for privacy and security. It runs on Google Pixel phones and comes without Google services unless you add them.',
      sr: 'Verzija Android-a napravljena za privatnost i bezbednost. Radi na Google Pixel telefonima i dolazi bez Google servisa, osim ako ih sami dodate.',
    },
    why: {
      en: 'Stricter app permissions, separate profiles for different parts of your life, and fast security updates.',
      sr: 'Strože dozvole za aplikacije, odvojeni profili za različite delove života i brza bezbednosna ažuriranja.',
    },
    mind: {
      en: 'Some banking and payment apps work differently or not at all. Installing it erases everything on the phone (unlocking the bootloader resets it to factory settings), so back up your data first.',
      sr: 'Neke bankarske i aplikacije za plaćanje rade drugačije ili ne rade. Instalacija briše sve podatke sa telefona (otključavanje bootloader-a ga vraća na fabrička podešavanja), pa ih prvo sačuvajte.',
    },
    more: [
      {
        en: 'Installation runs from a web page in Chrome or Chromium on a computer, connected to the phone with a USB cable. It unlocks the bootloader, flashes GrapheneOS and locks the bootloader again, so the phone keeps verified boot.',
        sr: 'Instalacija se radi sa veb stranice u Chrome-u ili Chromium-u na računaru, uz telefon povezan USB kablom. Otključava se bootloader, instalira GrapheneOS i bootloader se ponovo zaključava, pa telefon zadržava proveru sistema pri pokretanju.',
      },
      {
        en: 'Google Play can still be installed as an ordinary app in a separate profile, without special access to the system.',
        sr: 'Google Play može da se instalira kao obična aplikacija u posebnom profilu, bez posebnog pristupa sistemu.',
      },
    ],
  },
  {
    id: 'tor',
    name: { en: 'Tor', sr: 'Tor' },
    what: {
      en: 'A network that sends your traffic through three relays run by volunteers, so the site you visit does not see your address and your provider does not see the site.',
      sr: 'Mreža koja vaš saobraćaj šalje preko tri releja koje vode volonteri, pa sajt koji posećujete ne vidi vašu adresu, a vaš provajder ne vidi sajt.',
    },
    why: {
      en: 'Reading and publishing without being tracked, and reaching .onion services that exist only inside Tor.',
      sr: 'Čitanje i objavljivanje bez praćenja, i pristup .onion servisima koji postoje samo unutar Tor-a.',
    },
    mind: {
      en: 'It is slower than a normal connection, and logging in to your own accounts tells the site who you are.',
      sr: 'Sporiji je od obične veze, a prijavom na sopstvene naloge sajtu kažete ko ste.',
    },
    more: [
      {
        en: 'Tor hides where you connect from, not who you are. If you log in, use the same username as elsewhere, or open a downloaded document outside Tor Browser, you can still be identified.',
        sr: 'Tor krije odakle se povezujete, a ne ko ste. Ako se prijavite, koristite isto korisničko ime kao drugde ili otvorite preuzeti dokument van Tor Browser-a, i dalje možete biti prepoznati.',
      },
    ],
  },
  {
    id: 'monero',
    name: { en: 'Monero (XMR)', sr: 'Monero (XMR)' },
    what: {
      en: 'A cryptocurrency where the sender, the receiver and the amount are hidden by default.',
      sr: 'Kriptovaluta kod koje su pošiljalac, primalac i iznos podrazumevano skriveni.',
    },
    why: {
      en: 'Payments that do not leave a public record of who paid whom, unlike Bitcoin, where every transaction is visible.',
      sr: 'Plaćanja koja ne ostavljaju javni trag o tome ko je kome platio, za razliku od Bitcoin-a, gde se vidi svaka transakcija.',
    },
    mind: {
      en: 'Some exchanges do not list it, and the rules for crypto differ by country. Taxes still apply.',
      sr: 'Neke menjačnice ga ne nude, a pravila za kripto se razlikuju od zemlje do zemlje. Porez i dalje važi.',
    },
  },
  {
    id: 'node',
    name: { en: 'Your own node', sr: 'Sopstveni čvor' },
    what: {
      en: 'Your own copy of the Monero or Bitcoin network, running on your computer or a small server, usually on Linux. It can be reachable only over Tor.',
      sr: 'Vaša sopstvena kopija Monero ili Bitcoin mreže, na vašem računaru ili malom serveru, najčešće na Linux-u. Može biti dostupna samo preko Tor-a.',
    },
    why: {
      en: 'Your wallet checks transactions itself instead of asking someone else’s server, which would see your addresses and IP.',
      sr: 'Vaš novčanik sam proverava transakcije, umesto da pita tuđi server koji bi video vaše adrese i IP.',
    },
    mind: {
      en: 'It needs disk space (well over 100 GB), a few days to sync the first time, and a machine that stays on.',
      sr: 'Treba mu prostor na disku (znatno više od 100 GB), nekoliko dana za prvu sinhronizaciju i računar koji je stalno uključen.',
    },
  },
  {
    id: 'wallet',
    name: { en: 'Hardware wallet and recovery phrase', sr: 'Hardverski novčanik i fraza za oporavak' },
    what: {
      en: 'A small device that keeps your crypto keys offline, and a list of words that can restore them if the device is lost.',
      sr: 'Mali uređaj koji čuva vaše kripto ključeve van mreže, i niz reči kojim se ključevi vraćaju ako se uređaj izgubi.',
    },
    why: {
      en: 'Keys never touch a computer that could be infected.',
      sr: 'Ključevi nikada ne dolaze na računar koji bi mogao biti zaražen.',
    },
    mind: {
      en: 'Whoever has the phrase has the money. Keep it on paper or metal, never in a photo, cloud or chat.',
      sr: 'Ko ima frazu, ima i novac. Čuvajte je na papiru ili metalu, nikad na fotografiji, u oblaku ili u poruci.',
    },
  },
  {
    id: 'vpn',
    name: { en: 'Proton, Mullvad and VPN', sr: 'Proton, Mullvad i VPN' },
    what: {
      en: 'Encrypted email, files and passwords (Proton), and a VPN such as Mullvad or Proton VPN, which hides your traffic from your internet provider and your network. Mullvad needs no email: you get an account number and can pay in cash or Monero.',
      sr: 'Šifrovana pošta, fajlovi i lozinke (Proton), i VPN kao što su Mullvad ili Proton VPN, koji vaš saobraćaj krije od internet provajdera i mreže na kojoj ste. Za Mullvad ne treba imejl: dobijate broj naloga i možete platiti gotovinom ili Monerom.',
    },
    why: {
      en: 'Less of your mail and browsing read by companies you never chose.',
      sr: 'Manje vaše pošte i pretraživanja čitaju firme koje niste birali.',
    },
    mind: {
      en: 'A VPN does not make you anonymous: the VPN company sees your traffic instead of your provider.',
      sr: 'VPN vas ne čini anonimnim: umesto provajdera, vaš saobraćaj vidi firma koja pruža VPN.',
    },
    more: [
      {
        en: 'Mullvad keeps no logs of what you do or which address you connected from. That was tested in April 2023: Swedish police came to Mullvad’s office in Gothenburg with a search warrant, as part of a German investigation that had traced an IP address to Mullvad. After Mullvad showed how the service works, the police left without taking anything, because there was no customer data to take.',
        sr: 'Mullvad ne čuva zapise o tome šta radite ni sa koje adrese ste se povezali. To je provereno u aprilu 2023: švedska policija je došla u Mullvad-ovu kancelariju u Geteborgu sa nalogom za pretres, u okviru nemačke istrage u kojoj je jedna IP adresa dovela do Mullvad-a. Pošto im je Mullvad pokazao kako servis radi, policija je otišla bez ičega, jer podataka o korisnicima nije bilo.',
      },
      {
        en: 'A no-logs policy is a promise you cannot check yourself. Events like this one, and independent audits, are the closest thing to proof.',
        sr: 'Politika bez zapisa je obećanje koje sami ne možete da proverite. Ovakvi događaji i nezavisne revizije su najbliže dokazu što postoji.',
      },
    ],
  },
  {
    id: 'killswitch',
    name: { en: 'Kill switch', sr: 'Kill switch' },
    what: {
      en: 'A rule that blocks all internet traffic whenever the VPN tunnel is down, so nothing slips out over your normal connection. Mullvad has it built in (lockdown mode), and it can also be enforced by the firewall and routing on a Linux host.',
      sr: 'Pravilo koje blokira sav internet saobraćaj kad god VPN tunel nije aktivan, da ništa ne izađe preko obične veze. Mullvad ga ima ugrađenog (lockdown režim), a na Linux računaru može se postaviti i kroz firewall i rutiranje.',
    },
    why: {
      en: 'A VPN that drops for ten seconds can reveal your real address. With a kill switch, a drop means no connection instead of an exposed one.',
      sr: 'VPN koji pukne na deset sekundi može da otkrije vašu pravu adresu. Sa kill switch-om, prekid znači da nema veze, a ne da ste izloženi.',
    },
    mind: {
      en: 'It has to be tested, not just switched on: pull the tunnel down on purpose and check that nothing leaves the machine, IPv6 and DNS included.',
      sr: 'Mora da se testira, ne samo da se uključi: namerno spustite tunel i proverite da ništa ne izlazi sa računara, uključujući IPv6 i DNS.',
    },
  },
  {
    id: 'vms',
    name: { en: 'Isolated virtual machines', sr: 'Izolovane virtuelne mašine' },
    what: {
      en: 'Separate computers running inside one physical computer, each on its own private network. The host is connected only through the VPN with a kill switch, so every machine inherits that protection.',
      sr: 'Odvojeni računari koji rade unutar jednog fizičkog računara, svaki na svojoj privatnoj mreži. Domaćin je povezan samo preko VPN-a sa kill switch-om, pa svaka mašina nasleđuje tu zaštitu.',
    },
    why: {
      en: 'Each task gets its own machine: browsing in one, a node in another, keys in a third. A mistake in one does not expose the others.',
      sr: 'Svaki zadatak dobija svoju mašinu: pretraživanje u jednoj, čvor u drugoj, ključevi u trećoj. Greška u jednoj ne otkriva ostale.',
    },
    mind: {
      en: 'It needs a computer with enough memory and disk, and the networks have to be planned before the machines are built.',
      sr: 'Potreban je računar sa dovoljno memorije i diska, a mreže treba isplanirati pre nego što se mašine naprave.',
    },
  },
  {
    id: 'whonix',
    name: { en: 'Whonix', sr: 'Whonix' },
    what: {
      en: 'A pair of virtual machines: a Gateway that sends everything through Tor, and machines behind it that can reach the internet only through that Gateway.',
      sr: 'Par virtuelnih mašina: Gateway koji sve šalje kroz Tor, i mašine iza njega koje internetu mogu da pristupe samo preko tog Gateway-a.',
    },
    why: {
      en: 'Even a program that tries to bypass Tor cannot, because the machine behind the Gateway has no other way out. A node can run there and be reachable only as an onion service.',
      sr: 'Ni program koji pokuša da zaobiđe Tor to ne može, jer mašina iza Gateway-a nema drugi izlaz. Tu može da radi čvor, dostupan samo kao onion servis.',
    },
    mind: {
      en: 'Everything is slower over Tor, and the first sync of a full node takes much longer than on a normal connection.',
      sr: 'Preko Tor-a je sve sporije, a prva sinhronizacija celog čvora traje mnogo duže nego na običnoj vezi.',
    },
  },
  {
    id: 'cold',
    name: { en: 'Offline wallet machine', sr: 'Offline mašina za novčanik' },
    what: {
      en: 'A virtual machine with no network device at all, created offline and never connected. It holds the wallet seed and private key and only signs transactions, which move in and out as files.',
      sr: 'Virtuelna mašina bez ikakvog mrežnog uređaja, napravljena offline i nikada povezana. Na njoj su seed i privatni ključ novčanika i ona samo potpisuje transakcije, koje ulaze i izlaze kao fajlovi.',
    },
    why: {
      en: 'Keys that have never touched the internet cannot be stolen over it. A separate view-only wallet shows the balance without being able to spend.',
      sr: 'Ključevi koji nikada nisu dodirnuli internet ne mogu se ukrasti preko njega. Poseban novčanik samo za pregled pokazuje stanje, a ne može da troši.',
    },
    mind: {
      en: 'Spending takes a few manual steps, and the seed still needs a paper or metal backup outside the computer.',
      sr: 'Slanje traje nekoliko ručnih koraka, a seed i dalje treba sačuvati na papiru ili metalu, van računara.',
    },
    more: [
      {
        en: 'In our lab the vault machine has no network card configured at all. Unsigned transactions come in as files from the view machine, are signed, and go back as files to be sent over Tor.',
        sr: 'U našoj laboratoriji mašina-trezor uopšte nema podešenu mrežnu karticu. Nepotpisane transakcije stižu kao fajlovi sa mašine za pregled, potpišu se i vraćaju kao fajlovi koji se šalju preko Tor-a.',
      },
    ],
  },
  {
    id: 'qubes',
    name: { en: 'Qubes OS', sr: 'Qubes OS' },
    what: {
      en: 'An operating system built around isolation: every part of your work runs in its own virtual machine (a "qube"), with separate qubes for work, banking, browsing and Whonix.',
      sr: 'Operativni sistem zasnovan na izolaciji: svaki deo vašeg rada radi u svojoj virtuelnoj mašini („qube“), sa odvojenim qube-ovima za posao, banku, pretraživanje i Whonix.',
    },
    why: {
      en: 'The same idea as our lab, ready out of the box: a malicious file or site stays trapped in one qube, and qubes without a network can hold keys and documents.',
      sr: 'Ista ideja kao naša laboratorija, spremna odmah: zlonamerni fajl ili sajt ostaje zarobljen u jednom qube-u, a qube-ovi bez mreže mogu da čuvaju ključeve i dokumente.',
    },
    mind: {
      en: 'It needs supported hardware and plenty of memory, and it takes time to learn. Check the hardware list before buying a computer for it.',
      sr: 'Traži podržan hardver i dosta memorije, i treba vremena da se nauči. Proverite listu podržanog hardvera pre kupovine računara za njega.',
    },
  },
];

/** Our own research lab, as an example of how the topics above fit together. */
export const lab = {
  title: { en: 'Example: our research lab', sr: 'Primer: naša laboratorija' },
  intro: {
    en: 'One Linux computer runs four virtual machines, all inside a Mullvad tunnel with a kill switch. The rule everything follows: no machine has both a network connection and the ability to spend, and when the VPN is down, nothing reaches the internet at all.',
    sr: 'Jedan Linux računar pokreće četiri virtuelne mašine, sve unutar Mullvad tunela sa kill switch-om. Pravilo kojeg se sve drži: nijedna mašina nema i pristup mreži i mogućnost da troši, a kada VPN padne, ništa ne stiže do interneta.',
  },
  machines: [
    {
      name: { en: 'Whonix Gateway', sr: 'Whonix Gateway' },
      role: { en: 'The Tor router for the machines behind it, and home of the node’s onion services.', sr: 'Tor ruter za mašine iza njega, i mesto gde su onion servisi čvora.' },
      net: { en: 'Inside the VPN', sr: 'Unutar VPN-a' },
    },
    {
      name: { en: 'xmr-node', sr: 'xmr-node' },
      role: { en: 'The node: the full Monero blockchain and no keys. It cannot spend and cannot see balances.', sr: 'Čvor: ceo Monero blockchain i nijedan ključ. Ne može da troši i ne vidi stanja.' },
      net: { en: 'Tor only', sr: 'Samo Tor' },
    },
    {
      name: { en: 'Whonix Workstation', sr: 'Whonix Workstation' },
      role: { en: 'The view machine: a view-only wallet that sees incoming payments and balance, but cannot spend.', sr: 'Mašina za pregled: novčanik samo za pregled, vidi uplate i stanje, ali ne može da troši.' },
      net: { en: 'Tor only', sr: 'Samo Tor' },
    },
    {
      name: { en: 'xmr-cold', sr: 'xmr-cold' },
      role: { en: 'The vault: holds the seed and signs transactions offline. Files in, signed files out.', sr: 'Trezor: čuva seed i potpisuje transakcije offline. Fajl uđe, potpisan fajl izađe.' },
      net: { en: 'No network device, ever', sr: 'Bez mrežnog uređaja, nikada' },
    },
  ],
  killswitch: {
    en: 'The kill switch is enforced four separate ways (the VM networks are tied to the tunnel device, Mullvad’s own firewall, the routing table, and an internal network with no way out), so a bug in one piece of software does not open it. It was tested by disconnecting the tunnel, killing the VPN service and recording the wire: nothing left the computer.',
    sr: 'Kill switch je postavljen na četiri odvojena načina (mreže virtuelnih mašina vezane su za tunel, Mullvad-ov firewall, tabela rutiranja i interna mreža bez izlaza), pa greška u jednom programu ne može da ga otvori. Testiran je prekidom tunela, gašenjem VPN servisa i snimanjem saobraćaja: ništa nije izašlo sa računara.',
  },
  more: {
    en: 'A detailed step-by-step guide will be published here after review.',
    sr: 'Detaljan vodič korak po korak objavićemo ovde posle pregleda.',
  },
};

/** OPSEC: the habits that keep the tools above from being undone by everyday use. */
export const opsec = {
  title: { en: 'OPSEC', sr: 'OPSEC' },
  intro: {
    en: 'Operational security is about habits, not tools. You can have the cleanest phone in the world, but every login, contact, place and routine adds to a picture of who you are. Most failures are human mistakes, not broken software.',
    sr: 'Operativna bezbednost se tiče navika, a ne alata. Možete imati najčistiji telefon na svetu, ali svaka prijava, kontakt, mesto i navika dodaje deo slike o tome ko ste. Najčešće ne zakaže softver, nego čovek.',
  },
  items: [
    {
      title: { en: 'Keep personal and private apart', sr: 'Odvojite lično od privatnog' },
      short: {
        en: 'Separate machines, accounts and phones for your everyday identity and for anything private. Never mix them.',
        sr: 'Odvojene mašine, nalozi i telefoni za svakodnevni identitet i za sve privatno. Nikada ih ne mešajte.',
      },
      more: {
        en: 'One login from the wrong machine, one shared contact or one reused password is enough to connect the two. This is the most common mistake, which is why separation has to be built into the setup (different devices or virtual machines) instead of relying on memory.',
        sr: 'Dovoljna je jedna prijava sa pogrešne mašine, jedan zajednički kontakt ili jedna ponovljena lozinka da se dva identiteta povežu. To je najčešća greška, zato razdvajanje treba da bude ugrađeno u postavku (različiti uređaji ili virtuelne mašine), a ne da zavisi od pamćenja.',
      },
    },
    {
      title: { en: 'Your footprint builds a profile', sr: 'Digitalni trag gradi profil' },
      short: {
        en: 'The more you use a device, the more it says about you: when it is on, where it moves, who it talks to and how you write.',
        sr: 'Što više koristite uređaj, to on više govori o vama: kada je uključen, gde se kreće, sa kim komunicira i kako pišete.',
      },
      more: {
        en: 'None of these is identifying alone. Together, a schedule, a few places and a writing style are often enough to point to one person. Use a private device only for what it is for, and as little as possible.',
        sr: 'Ništa od ovoga samo po sebi ne otkriva ko ste. Zajedno, raspored, nekoliko mesta i stil pisanja često su dovoljni da upute na jednu osobu. Privatni uređaj koristite samo za ono čemu služi, i što manje.',
      },
    },
    {
      title: { en: 'A separate phone: when it is on', sr: 'Poseban telefon: kada je uključen' },
      short: {
        en: 'A phone connects to the network as soon as it is on, so when and where it is switched on matters as much as what you do with it.',
        sr: 'Telefon se javlja mreži čim se uključi, pa je važno kada i gde je uključen, koliko i šta radite na njemu.',
      },
      more: {
        en: 'Do not carry it switched on next to your personal phone, and do not turn it on at home or at work: two phones that keep showing up together are easy to link. Turn it off, not just to silent, when you are not using it.',
        sr: 'Ne nosite ga uključenog pored ličnog telefona i ne uključujte ga kod kuće ni na poslu: dva telefona koja se stalno pojavljuju zajedno lako je povezati. Kada ga ne koristite, isključite ga, a ne samo utišajte.',
      },
    },
    {
      title: { en: 'The first activation', sr: 'Prvo aktiviranje' },
      short: {
        en: 'Where and over which network a new phone first connects ties it to that place.',
        sr: 'Mesto i mreža preko koje se novi telefon prvi put javi vezuju ga za to mesto.',
      },
      more: {
        en: 'That is why people who need this level of privacy activate a new phone away from their usual places and networks, sometimes with someone else setting it up. The phone is only as clean as its first day.',
        sr: 'Zato oni kojima je potreban ovaj nivo privatnosti aktiviraju novi telefon daleko od mesta i mreža koje inače koriste, ponekad tako što ga neko drugi podesi za njih. Telefon je čist onoliko koliko je bio čist prvog dana.',
      },
    },
    {
      title: { en: 'SIM cards and payment', sr: 'SIM kartice i plaćanje' },
      short: {
        en: 'How you pay for a number can link it to you. Some eSIM providers accept Monero.',
        sr: 'Način plaćanja broja može da ga poveže sa vama. Neki pružaoci eSIM-a primaju Monero.',
      },
      more: {
        en: 'Rules differ by country: in many places a SIM card, prepaid included, has to be registered to a name. Check the rules where you live; nothing here is a reason to break them.',
        sr: 'Pravila se razlikuju od zemlje do zemlje: u mnogim zemljama SIM kartica, pa i prepaid, mora biti registrovana na ime. Proverite propise tamo gde živite; ništa ovde nije razlog da ih prekršite.',
      },
    },
  ],
};

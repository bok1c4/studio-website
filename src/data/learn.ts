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
      en: 'Some banking and payment apps work differently or not at all. Installing it erases the phone.',
      sr: 'Neke bankarske i aplikacije za plaćanje rade drugačije ili ne rade. Instalacija briše telefon.',
    },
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
    name: { en: 'Proton and VPN', sr: 'Proton i VPN' },
    what: {
      en: 'Encrypted email, files and passwords (Proton), and a VPN, which hides your traffic from your internet provider and your network.',
      sr: 'Šifrovana pošta, fajlovi i lozinke (Proton), i VPN, koji vaš saobraćaj krije od internet provajdera i mreže na kojoj ste.',
    },
    why: {
      en: 'Less of your mail and browsing read by companies you never chose.',
      sr: 'Manje vaše pošte i pretraživanja čitaju firme koje niste birali.',
    },
    mind: {
      en: 'A VPN does not make you anonymous: the VPN company sees your traffic instead of your provider.',
      sr: 'VPN vas ne čini anonimnim: umesto provajdera, vaš saobraćaj vidi firma koja pruža VPN.',
    },
  },
];

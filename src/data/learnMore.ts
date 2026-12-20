import type { Loc } from '../i18n';

/**
 * The detail page for each topic on the "Privacy and anonymity" page
 * (/learn/<id>/): key facts, how it is used and good practices. Facts are
 * paraphrased from the Wikipedia articles listed under `sources`, checked
 * December 2026. For educational purposes only.
 */
export interface Source {
  label: string;
  url: string;
}
export interface TopicMore {
  facts: Loc[];
  how: Loc[];
  practices: Loc[];
  sources: Source[];
}

const L = (en: string, sr: string): Loc => ({ en, sr });
const wiki = (title: string, path: string): Source => ({ label: `Wikipedia: ${title}`, url: `https://en.wikipedia.org/wiki/${path}` });

export const learnMore: Record<string, TopicMore> = {
  grapheneos: {
    facts: [
      L('Open source and built on the Android Open Source Project. First released in 2016.', 'Otvorenog koda, napravljen na Android Open Source Project-u. Prvo izdanje 2016.'),
      L('Maintained by the nonprofit GrapheneOS Foundation, founded in Toronto in 2023.', 'Održava ga neprofitna GrapheneOS fondacija, osnovana u Torontu 2023.'),
      L('Runs on Google Pixel phones. It adds a hardened memory allocator and reboots the phone automatically after a period without use (18 hours by default).', 'Radi na Google Pixel telefonima. Dodaje ojačan rad sa memorijom i sam restartuje telefon posle perioda nekorišćenja (podrazumevano 18 sati).'),
      L('It sends no telemetry, so the developers only estimate the number of users from update requests.', 'Ne šalje telemetriju, pa programeri broj korisnika samo procenjuju po zahtevima za ažuriranje.'),
    ],
    how: [
      L('Installed from the official web installer on a computer, with the phone connected by USB.', 'Instalira se preko zvaničnog veb instalera na računaru, uz telefon povezan USB kablom.'),
      L('Separate user profiles keep apps for different parts of life apart; Google Play can live in one profile as an ordinary app.', 'Odvojeni korisnički profili drže aplikacije za različite delove života odvojeno; Google Play može da bude u jednom profilu kao obična aplikacija.'),
      L('The built-in camera removes location and other metadata from photos, and the PDF viewer opens files in a sandbox.', 'Ugrađena kamera uklanja lokaciju i druge metapodatke sa fotografija, a PDF čitač otvara fajlove u izolovanom okruženju.'),
    ],
    practices: [
      L('Buy a supported Pixel and check the device list before buying.', 'Kupite podržan Pixel i proverite listu uređaja pre kupovine.'),
      L('Back up everything first: installation erases the phone.', 'Prvo sačuvajte sve: instalacija briše telefon.'),
      L('Use a strong PIN or passphrase, keep automatic reboot on and install updates as they come.', 'Koristite jak PIN ili lozinku, ostavite automatski restart uključen i instalirajte ažuriranja čim stignu.'),
    ],
    sources: [wiki('GrapheneOS', 'GrapheneOS'), { label: 'grapheneos.org', url: 'https://grapheneos.org/' }],
  },
  tor: {
    facts: [
      L('Based on onion routing, developed in the mid-1990s at the US Naval Research Laboratory.', 'Zasnovan na onion rutiranju, razvijenom sredinom 1990-ih u Pomorskoj istraživačkoj laboratoriji SAD.'),
      L('The first version went live in 2002. The nonprofit Tor Project has maintained it since 2006.', 'Prva verzija je pokrenuta 2002. Od 2006. ga održava neprofitni Tor Project.'),
      L('Traffic passes through volunteer-run relays in layers of encryption, so no single relay sees both who you are and where you go.', 'Saobraćaj prolazi kroz releje koje vode volonteri, u slojevima šifrovanja, pa nijedan relej ne vidi i ko ste i kuda idete.'),
    ],
    how: [
      L('Tor Browser for anonymous browsing.', 'Tor Browser za anonimno pretraživanje.'),
      L('Onion services: sites and servers reachable only inside Tor, without revealing where they run.', 'Onion servisi: sajtovi i serveri dostupni samo unutar Tor-a, bez otkrivanja gde rade.'),
      L('Bridges to reach Tor where it is blocked.', 'Mostovi (bridges) za pristup Tor-u tamo gde je blokiran.'),
    ],
    practices: [
      L('Keep Tor Browser updated and prefer HTTPS: the last relay can see unencrypted traffic.', 'Držite Tor Browser ažurnim i birajte HTTPS: poslednji relej vidi nešifrovan saobraćaj.'),
      L('Do not log in to personal accounts or install extensions in Tor Browser.', 'Ne prijavljujte se na lične naloge i ne instalirajte dodatke u Tor Browser.'),
      L('Someone who can watch both ends of a connection can still match the traffic, so Tor lowers risk rather than removing it.', 'Neko ko vidi oba kraja veze i dalje može da upari saobraćaj, pa Tor smanjuje rizik, ali ga ne uklanja.'),
    ],
    sources: [wiki('Tor (network)', 'Tor_(network)'), { label: 'torproject.org', url: 'https://www.torproject.org/' }],
  },
  monero: {
    facts: [
      L('Launched on 18 April 2014, based on the CryptoNote design.', 'Pokrenut 18. aprila 2014, na osnovu CryptoNote dizajna.'),
      L('Ring signatures hide the sender, stealth addresses hide the receiver and confidential transactions hide the amount. All of it is on by default.', 'Prstenasti potpisi kriju pošiljaoca, skrivene adrese primaoca, a poverljive transakcije iznos. Sve je podrazumevano uključeno.'),
      L('Dandelion++ hides which node a transaction first came from. Mining uses RandomX, made for ordinary processors, and a block comes every 2 minutes.', 'Dandelion++ krije sa kog čvora je transakcija prvo krenula. Rudarenje koristi RandomX, napravljen za obične procesore, a blok stiže na svaka 2 minuta.'),
    ],
    how: [
      L('A wallet (official GUI or CLI, or another open-source wallet) creates a 25-word seed and your addresses.', 'Novčanik (zvanični GUI ili CLI, ili drugi novčanik otvorenog koda) pravi seed od 25 reči i vaše adrese.'),
      L('A view key lets a second wallet see incoming payments without being able to spend.', 'Ključ za pregled omogućava drugom novčaniku da vidi uplate, a da ne može da troši.'),
      L('The wallet talks to a node, ideally your own.', 'Novčanik komunicira sa čvorom, najbolje sopstvenim.'),
    ],
    practices: [
      L('Download wallets only from official sources and check the signatures.', 'Novčanike preuzimajte samo sa zvaničnih izvora i proverite potpise.'),
      L('Write the seed on paper or metal, never in a photo or cloud.', 'Seed zapišite na papir ili metal, nikada na fotografiju ili u oblak.'),
      L('Some large exchanges have stopped listing Monero, and taxes apply as for any other crypto.', 'Neke velike menjačnice su prestale da nude Monero, a porez važi kao za svaku drugu kriptovalutu.'),
    ],
    sources: [wiki('Monero', 'Monero'), { label: 'getmonero.org', url: 'https://www.getmonero.org/' }],
  },
  node: {
    facts: [
      L('A full node downloads and checks the whole blockchain itself, so it does not have to trust anyone.', 'Pun čvor sam preuzima i proverava ceo blockchain, pa ne mora nikome da veruje.'),
      L('A light wallet without its own node asks someone else’s node, which then sees your addresses and IP.', 'Lak novčanik bez sopstvenog čvora pita tuđi čvor, koji tada vidi vaše adrese i IP.'),
      L('A pruned node keeps only part of the old data and needs much less disk space.', 'Skraćen (pruned) čvor čuva samo deo starih podataka i treba mu mnogo manje prostora na disku.'),
    ],
    how: [
      L('The Monero daemon (monerod) runs on Linux on a computer or small server that stays on.', 'Monero servis (monerod) radi na Linux-u, na računaru ili malom serveru koji je stalno uključen.'),
      L('It can be reachable only as a Tor onion service, for your wallets and for other nodes.', 'Može biti dostupan samo kao Tor onion servis, za vaše novčanike i druge čvorove.'),
      L('Your wallets point to it instead of a public node.', 'Vaši novčanici se povezuju na njega umesto na javni čvor.'),
    ],
    practices: [
      L('Keep the full control interface local and give wallets only the restricted one, with a password.', 'Pun kontrolni interfejs držite samo lokalno, a novčanicima dajte ograničeni, sa lozinkom.'),
      L('Keep no keys on the node: it should be a database, not a wallet.', 'Na čvoru ne držite ključeve: treba da bude baza podataka, a ne novčanik.'),
      L('Update it regularly and watch disk space.', 'Redovno ga ažurirajte i pratite prostor na disku.'),
    ],
    sources: [wiki('Cryptocurrency wallet', 'Cryptocurrency_wallet'), { label: 'getmonero.org', url: 'https://www.getmonero.org/' }],
  },
  wallet: {
    facts: [
      L('A wallet holds keys, not coins: the coins stay recorded on the blockchain.', 'Novčanik čuva ključeve, a ne novac: novac ostaje zapisan na blockchain-u.'),
      L('A hardware wallet signs transactions inside the device and sends only the signed result to the computer.', 'Hardverski novčanik potpisuje transakcije unutar uređaja i računaru šalje samo potpisan rezultat.'),
      L('The recovery phrase (usually 12 to 25 words) can rebuild all the keys. It is effectively the private key in readable form.', 'Fraza za oporavak (obično 12 do 25 reči) može da vrati sve ključeve. To je zapravo privatni ključ u čitljivom obliku.'),
    ],
    how: [
      L('The device creates the phrase, you write it down, and the keys never leave the device.', 'Uređaj napravi frazu, vi je zapišete, a ključevi nikada ne napuštaju uređaj.'),
      L('The computer prepares a transaction; you check the address and amount on the device’s screen and confirm there.', 'Računar pripremi transakciju; adresu i iznos proverite na ekranu uređaja i tamo potvrdite.'),
    ],
    practices: [
      L('Buy directly from the maker, never second hand.', 'Kupujte direktno od proizvođača, nikada polovan.'),
      L('Never type the phrase into a computer or phone. Keep it on paper or metal, in a safe place.', 'Frazu nikada ne kucajte u računar ili telefon. Čuvajte je na papiru ili metalu, na sigurnom mestu.'),
      L('Do not rely on a memorised passphrase alone: such "brain wallets" have been guessed and emptied.', 'Ne oslanjajte se samo na zapamćenu lozinku: takvi „brain“ novčanici su pogađani i ispražnjeni.'),
    ],
    sources: [wiki('Cryptocurrency wallet', 'Cryptocurrency_wallet')],
  },
  vpn: {
    facts: [
      L('A VPN carries your traffic through an encrypted tunnel to the provider’s server. Your internet provider sees only the tunnel; the VPN provider sees what goes through it.', 'VPN vodi vaš saobraćaj kroz šifrovan tunel do servera pružaoca. Internet provajder vidi samo tunel; pružalac VPN-a vidi šta kroz njega prolazi.'),
      L('Mullvad, from Gothenburg, Sweden, has run since 2009. Accounts are a number with no email, and it accepts cash and Monero. It uses WireGuard.', 'Mullvad, iz Geteborga u Švedskoj, radi od 2009. Nalog je broj bez imejla, a prima gotovinu i Monero. Koristi WireGuard.'),
      L('Proton, founded in Geneva in 2014, makes Proton Mail, Drive, Pass and Proton VPN (since 2017, open source with an independent audit).', 'Proton, osnovan u Ženevi 2014, pravi Proton Mail, Drive, Pass i Proton VPN (od 2017, otvorenog koda, uz nezavisnu reviziju).'),
    ],
    how: [
      L('Install the provider’s app, turn on the kill switch (Mullvad calls it lockdown mode) and choose a server.', 'Instalirajte aplikaciju pružaoca, uključite kill switch (kod Mullvad-a se zove lockdown režim) i izaberite server.'),
      L('On Android, also turn on "Always-on VPN" and "Block connections without VPN".', 'Na Android-u uključite i „Uvek uključen VPN“ i „Blokiraj veze bez VPN-a“.'),
    ],
    practices: [
      L('A VPN is not anonymity. It moves trust from your provider to the VPN company, so choose one with a record of keeping no logs.', 'VPN nije anonimnost. Poverenje prebacuje sa provajdera na VPN firmu, zato birajte onu koja dokazano ne čuva zapise.'),
      L('Check for DNS and IPv6 leaks after setup.', 'Posle podešavanja proverite da li curi DNS ili IPv6.'),
      L('Prefer WireGuard or OpenVPN; avoid free VPNs that earn from your data.', 'Birajte WireGuard ili OpenVPN; izbegavajte besplatne VPN-ove koji zarađuju na vašim podacima.'),
    ],
    sources: [wiki('Virtual private network', 'Virtual_private_network'), wiki('Mullvad', 'Mullvad'), wiki('Proton AG', 'Proton_AG'), { label: 'Mullvad: search warrant, April 2023', url: 'https://mullvad.net/en/blog/2023/4/20/mullvad-vpn-was-subject-to-a-search-warrant-customer-data-not-compromised/' }],
  },
  killswitch: {
    facts: [
      L('A kill switch blocks traffic whenever the VPN is not connected, instead of falling back to your normal connection.', 'Kill switch blokira saobraćaj kad god VPN nije povezan, umesto da pređe na običnu vezu.'),
      L('In the app it is one setting. On a Linux host it can also be built from the firewall and the routing table, so it holds even if the app fails.', 'U aplikaciji je to jedno podešavanje. Na Linux računaru može se napraviti i od firewall-a i tabele rutiranja, pa radi i ako aplikacija zakaže.'),
    ],
    how: [
      L('Turn on lockdown mode in Mullvad, or "Block connections without VPN" on Android.', 'Uključite lockdown režim u Mullvad-u, ili „Blokiraj veze bez VPN-a“ na Android-u.'),
      L('For virtual machines, let their networks leave the host only through the tunnel device.', 'Za virtuelne mašine, njihove mreže neka izlaze sa računara samo kroz tunel.'),
    ],
    practices: [
      L('Test it: disconnect the VPN on purpose and confirm nothing gets out.', 'Testirajte ga: namerno prekinite VPN i potvrdite da ništa ne izlazi.'),
      L('Check IPv6 and DNS too; they are the usual leaks.', 'Proverite i IPv6 i DNS; to su uobičajena mesta curenja.'),
      L('Recheck after system and kernel updates.', 'Proverite ponovo posle ažuriranja sistema i kernela.'),
    ],
    sources: [wiki('Mullvad', 'Mullvad'), { label: 'mullvad.net', url: 'https://mullvad.net/' }],
  },
  vms: {
    facts: [
      L('A virtual machine is an isolated copy of a computer running inside a real one. The real computer is the host, each VM is a guest.', 'Virtuelna mašina je izolovana kopija računara koja radi unutar pravog. Pravi računar je domaćin, svaka VM je gost.'),
      L('The idea goes back to IBM systems of the 1960s; today Linux has it built in (KVM).', 'Ideja potiče od IBM sistema iz 1960-ih; danas je Linux ima ugrađenu (KVM).'),
    ],
    how: [
      L('One VM per task, each on its own private network.', 'Jedna VM po zadatku, svaka na svojoj privatnoj mreži.'),
      L('Snapshots let you return a machine to a known clean state.', 'Snimci stanja (snapshots) omogućavaju povratak mašine u poznato čisto stanje.'),
    ],
    practices: [
      L('Keep the host minimal and updated: if the host falls, every VM falls with it.', 'Domaćin neka bude minimalan i ažuran: ako padne domaćin, padaju i sve VM.'),
      L('Snapshots are not backups; keep real backups too.', 'Snimci stanja nisu rezervne kopije; pravite i prave rezervne kopije.'),
      L('Do not share folders or the clipboard between machines that should stay apart.', 'Ne delite foldere ni clipboard između mašina koje treba da ostanu odvojene.'),
    ],
    sources: [wiki('Virtual machine', 'Virtual_machine')],
  },
  whonix: {
    facts: [
      L('First released in 2012 (it began as TorBOX). Based on Debian and Kicksecure.', 'Prvo izdanje 2012 (počeo je kao TorBOX). Zasnovan na Debian-u i Kicksecure-u.'),
      L('Two virtual machines: a Gateway that runs Tor and a Workstation that can reach the internet only through it.', 'Dve virtuelne mašine: Gateway na kome radi Tor i Workstation koja internetu može da pristupi samo preko njega.'),
      L('Part of Qubes OS since 2014.', 'Deo Qubes OS-a od 2014.'),
    ],
    how: [
      L('Run the Gateway, then the Workstation; everything the Workstation does goes through Tor.', 'Pokrenite Gateway, pa Workstation; sve što Workstation radi ide kroz Tor.'),
      L('Other machines, such as a node, can sit behind the same Gateway and be offered as onion services.', 'I druge mašine, na primer čvor, mogu biti iza istog Gateway-a i ponuđene kao onion servisi.'),
    ],
    practices: [
      L('Update both machines regularly.', 'Redovno ažurirajte obe mašine.'),
      L('Do not change the Workstation’s network settings to "fix" a slow connection.', 'Ne menjajte mrežna podešavanja Workstation-a da biste „popravili“ sporu vezu.'),
      L('Use one Workstation for one identity.', 'Jednu Workstation koristite za jedan identitet.'),
    ],
    sources: [wiki('Whonix', 'Whonix'), { label: 'whonix.org', url: 'https://www.whonix.org/' }],
  },
  cold: {
    facts: [
      L('An air gap means a computer has no connection to any outside network. It is used for classified networks, stock exchanges and industrial control.', 'Vazdušni procep (air gap) znači da računar nema vezu ni sa jednom spoljnom mrežom. Koristi se za poverljive mreže, berze i industrijske sisteme.'),
      L('Data moves on removable media, which is also how attacks such as Stuxnet crossed air gaps.', 'Podaci se prenose prenosivim medijima, a upravo su tako napadi poput Stuxnet-a prešli vazdušni procep.'),
    ],
    how: [
      L('A VM created without any network device holds the seed.', 'VM napravljena bez ikakvog mrežnog uređaja čuva seed.'),
      L('An unsigned transaction comes in as a file, is signed, and goes out as a file to be sent from another machine.', 'Nepotpisana transakcija uđe kao fajl, potpiše se i izađe kao fajl koji se šalje sa druge mašine.'),
    ],
    practices: [
      L('Remove or disable every network and wireless interface.', 'Uklonite ili isključite svaki mrežni i bežični interfejs.'),
      L('Control what goes in and out: only the files you expect.', 'Kontrolišite šta ulazi i izlazi: samo fajlovi koje očekujete.'),
      L('Updates have to be brought in by hand, so plan for them.', 'Ažuriranja se unose ručno, pa ih isplanirajte.'),
    ],
    sources: [wiki('Air gap (networking)', 'Air_gap_(networking)')],
  },
  qubes: {
    facts: [
      L('First released in 2012; founded by Joanna Rutkowska. Uses the Xen hypervisor.', 'Prvo izdanje 2012; osnivač je Joanna Rutkowska. Koristi Xen hipervizor.'),
      L('Every activity runs in its own qube. Networking and the firewall have their own qubes, and the admin system has no direct network.', 'Svaka aktivnost radi u svom qube-u. Mreža i firewall imaju svoje qube-ove, a administrativni sistem nema direktnu mrežu.'),
      L('Needs a 64-bit processor with virtualization, at least 6 GB of RAM and 32 GB of disk; more is better.', 'Treba mu 64-bitni procesor sa podrškom za virtuelizaciju, najmanje 6 GB RAM-a i 32 GB diska; više je bolje.'),
    ],
    how: [
      L('Separate qubes for work, banking, browsing and Whonix, each with its own colour border.', 'Odvojeni qube-ovi za posao, banku, pretraživanje i Whonix, svaki sa svojom bojom okvira.'),
      L('Disposable qubes for opening attachments and links: destroyed when closed.', 'Jednokratni qube-ovi za otvaranje priloga i linkova: brišu se kada se zatvore.'),
      L('Templates: update once, and every qube based on it gets the update.', 'Šabloni: ažurirate jednom, i svaki qube na njemu dobija ažuriranje.'),
    ],
    practices: [
      L('Check the hardware compatibility list before buying a computer for it.', 'Proverite listu podržanog hardvera pre kupovine računara za njega.'),
      L('Open untrusted files only in disposable qubes.', 'Nepouzdane fajlove otvarajte samo u jednokratnim qube-ovima.'),
      L('Copying between qubes is deliberate and takes getting used to; that is the point.', 'Kopiranje između qube-ova je namerno i treba se navići; to je i poenta.'),
    ],
    sources: [wiki('Qubes OS', 'Qubes_OS'), { label: 'qubes-os.org', url: 'https://www.qubes-os.org/' }],
  },
};

/** OPSEC in general, shown with the OPSEC section. */
export const opsecMore = {
  facts: [
    L('The term comes from the US military during the Vietnam War (Operation Purple Dragon, 1966).', 'Pojam potiče iz američke vojske tokom Vijetnamskog rata (operacija Purple Dragon, 1966).'),
    L('The classic process: decide what information is critical, who would want it, how they could see it, how much that would cost you, and what you change to prevent it.', 'Klasičan proces: odredite koje su informacije ključne, ko bi ih želeo, kako bi mogao da ih vidi, koliko bi vas to koštalo i šta menjate da to sprečite.'),
  ],
  sources: [wiki('Operations security', 'Operations_security')],
};

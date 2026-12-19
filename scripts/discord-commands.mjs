#!/usr/bin/env node
// Registers the team's slash commands (/status, /naplata, /placeno) on the
// studio's Discord server. Run once, and again after changing them.
//
//   npm run discord-commands
//
// Needs in .env: DISCORD_BOT_TOKEN, DISCORD_APP_ID (the application id from
// the Developer Portal) and DISCORD_GUILD_ID (the server id). Then set the
// Interactions Endpoint URL in the portal to https://<domain>/api/discord/
// and DISCORD_PUBLIC_KEY on the server. See docs/PAYMENTS.md.

import '../src/lib/invoices.mjs'; // loads .env

const { DISCORD_BOT_TOKEN: token, DISCORD_APP_ID: app, DISCORD_GUILD_ID: guild } = process.env;
if (!token || !/^\d{17,20}$/.test(app ?? '') || !/^\d{17,20}$/.test(guild ?? '')) {
  console.error('Set DISCORD_BOT_TOKEN, DISCORD_APP_ID and DISCORD_GUILD_ID in .env first.');
  process.exit(1);
}

// Only members who can manage threads see and use the commands.
const MANAGE_THREADS = String(1n << 34n);
const STRING = 3;
const NUMBER = 10;
const choices = (pairs) => Object.entries(pairs).map(([value, name]) => ({ name, value }));

const commands = [
  {
    name: 'status',
    description: 'Postavi status posla u ovoj temi',
    default_member_permissions: MANAGE_THREADS,
    options: [
      {
        type: STRING,
        name: 'faza',
        description: 'Gde je posao',
        required: true,
        choices: choices({ new: 'Novo', offer: 'Ponuda poslata', working: 'U radu', billing: 'Za naplatu', paid: 'Plaćeno', closed: 'Zatvoreno' }),
      },
    ],
  },
  {
    name: 'naplata',
    description: 'Napravi link za plaćanje fakture i označi posao za naplatu',
    default_member_permissions: MANAGE_THREADS,
    options: [
      { type: STRING, name: 'broj', description: 'Broj fakture iz programa za fakturisanje', required: true, max_length: 30 },
      { type: NUMBER, name: 'iznos', description: 'Iznos, npr. 24000 ili 199.50', required: true, min_value: 0.01 },
      { type: STRING, name: 'valuta', description: 'Valuta', required: true, choices: choices({ RSD: 'RSD', EUR: 'EUR' }) },
      { type: STRING, name: 'klijent', description: 'Ko plaća', required: true, choices: choices({ person: 'Fizičko lice', business: 'Firma' }) },
      { type: STRING, name: 'svrha', description: 'Svrha uplate (do 35 znakova)', required: false, max_length: 35 },
      { type: STRING, name: 'jezik', description: 'Jezik stranice za plaćanje', required: false, choices: choices({ sr: 'Srpski', en: 'English' }) },
    ],
  },
  {
    name: 'placeno',
    description: 'Označi otvorene fakture u ovoj temi kao plaćene',
    default_member_permissions: MANAGE_THREADS,
    options: [
      { type: STRING, name: 'nacin', description: 'Kako je plaćeno', required: true, choices: choices({ bank: 'Uplata na račun', cash: 'Gotovina', crypto: 'Kripto', paypal: 'PayPal' }) },
      { type: STRING, name: 'broj', description: 'Samo ova faktura (inače sve otvorene u temi)', required: false, max_length: 30 },
    ],
  },
];

const res = await fetch(`https://discord.com/api/v10/applications/${app}/guilds/${guild}/commands`, {
  method: 'PUT',
  headers: { authorization: `Bot ${token}`, 'content-type': 'application/json' },
  body: JSON.stringify(commands),
});
if (!res.ok) {
  const err = await res.json().catch(() => ({}));
  console.error(`Discord answered ${res.status}${err.code ? ` (code ${err.code}: ${err.message})` : ''}`);
  process.exit(1);
}
console.log(`Registered: ${(await res.json()).map((c) => `/${c.name}`).join(', ')}`);

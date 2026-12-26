#!/usr/bin/env node
// Issue, list or revoke private lab links.
//
//   npm run lab-link -- --label "ERP integration, call 22 Dec" [--days 14] [--quota 5] [--lang sr]
//   npm run lab-link -- --list
//   npm run lab-link -- --revoke <id>
//   npm run lab-link -- --show <id>      what the visitor wrote and every concept, for the engineer
//
// Needs LAB_SECRET (32+ characters) in the environment or in .env, the same
// value the website server uses, and SITE_URL for the printed link.

import fs from 'node:fs';
import { createToken, readConcepts, readUsage, revoke } from '../src/lib/lab-access.mjs';

// lab-access.mjs reads .env itself.

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};

if (args.includes('--list')) {
  const usage = readUsage();
  if (!usage) process.exit(1);
  const rows = Object.entries(usage);
  if (!rows.length) console.log('No link has been used yet.');
  for (const [id, u] of rows) console.log(`${id}  used ${u.used}${u.revoked ? '  REVOKED' : ''}  ${u.label ?? ''}  ${u.last ?? ''}`);
} else if (opt('show')) {
  const doc = readConcepts(opt('show'));
  if (!doc) {
    console.log('No concepts on this link yet.');
  } else {
    console.log(`# ${doc.label}\n`);
    doc.concepts.forEach((c, i) => {
      console.log(`## Concept ${i + 1} — ${c.at} (${c.lang})\n\n### What they wrote\n\n${c.brief}\n`);
      if (c.answers && Object.keys(c.answers).length) {
        console.log('### Their answers\n');
        for (const [q, a] of Object.entries(c.answers)) console.log(`- **${q}** ${a}`);
        console.log('');
      }
      console.log('### AI concept\n\n```json\n' + JSON.stringify(c.concept, null, 2) + '\n```\n');
    });
  }
} else if (opt('revoke')) {
  revoke(opt('revoke'));
  console.log(`Revoked ${opt('revoke')}.`);
} else {
  const label = opt('label');
  if (!label) {
    console.error('Give a --label, e.g. --label "ERP integration, call 22 Dec"');
    process.exit(1);
  }
  const days = Number(opt('days', 14));
  const quota = Number(opt('quota', 5));
  const lang = opt('lang', 'sr');
  const { token, payload } = createToken({ label, days, quota });
  const base = (process.env.SITE_URL || 'http://localhost:4321').replace(/\/$/, '');
  console.log(`Link (${quota} concepts, valid until ${new Date(payload.exp).toLocaleDateString('sr-RS')}, id ${payload.id}):`);
  console.log(`${base}/${lang}/lab/#k=${token}`);
}

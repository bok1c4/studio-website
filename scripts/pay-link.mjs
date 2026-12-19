#!/usr/bin/env node
// Payment links without Discord (the /naplata command does the same in a thread).
//
//   npm run pay-link -- --number 2026-014 --amount 24000 --currency RSD --client person [--purpose "Izrada sajta"] [--lang sr]
//   npm run pay-link -- --list
//   npm run pay-link -- --paid <id> --method bank|cash|crypto|paypal
//   npm run pay-link -- --cancel <id>
//
// Needs SITE_URL in .env for the printed link.

import { createInvoice, listInvoices, markPaid, readInvoice, updateInvoice } from '../src/lib/invoices.mjs';

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const site = (process.env.SITE_URL || 'http://localhost:4321').replace(/\/+$/, '');

try {
  if (args.includes('--list')) {
    const all = listInvoices();
    if (!all.length) console.log('No payment links yet.');
    for (const v of all) console.log(`${v.id}  ${v.number}  ${v.amount.toFixed(2)} ${v.currency}  ${v.client}  ${v.status}${v.paid ? ` (${v.paid.method})` : ''}`);
  } else if (opt('paid')) {
    const v = markPaid(opt('paid'), opt('method'));
    console.log(v ? `Marked paid: ${v.number}` : 'Not changed: unknown id, not open, or method is not bank, cash, crypto or paypal.');
  } else if (opt('cancel')) {
    const v = readInvoice(opt('cancel'));
    console.log(v ? `Cancelled: ${updateInvoice(v.id, { status: 'cancelled' }).number}` : 'Unknown id.');
  } else {
    const v = createInvoice({ number: opt('number'), amount: opt('amount'), currency: opt('currency'), client: opt('client'), purpose: opt('purpose'), lang: opt('lang') });
    console.log(`${site}/pay/${v.id}/`);
  }
} catch (e) {
  console.error(e.message);
  process.exit(1);
}

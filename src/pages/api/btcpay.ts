import type { APIRoute } from 'astro';
import { ourInvoiceId, validWebhook } from '../../lib/btcpay';
import { discordConfig } from '../../lib/discord';
import { markPaid, readInvoice } from '../../lib/invoices.mjs';
import { setStatus } from '../../lib/job-status';
import { readLimited } from '../../lib/limits';

// BTCPay webhook (/api/btcpay/): when a crypto payment is settled, the
// invoice is marked paid and its Discord thread gets the "Plaćeno" status.
// Only requests signed with BTCPAY_WEBHOOK_SECRET are accepted.
export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const body = await readLimited(request, 64 * 1024);
  if (body == null) return new Response('Too large', { status: 413 });
  if (!validWebhook(body, request.headers.get('btcpay-sig'))) return new Response('Bad signature', { status: 401 });

  let event: any;
  try {
    event = JSON.parse(body);
  } catch {
    return new Response('Bad request', { status: 400 });
  }
  if (event?.type !== 'InvoiceSettled') return new Response(null, { status: 204 });

  const id = await ourInvoiceId(event);
  const inv = id ? readInvoice(id) : null;
  if (!inv) return new Response(null, { status: 204 });
  const paid = markPaid(inv.id, 'crypto', event.invoiceId);
  const cfg = discordConfig();
  if (paid && inv.threadId && cfg) {
    await setStatus(cfg, inv.threadId, 'paid', `Plaćeno kriptom preko BTCPay-a: faktura ${inv.number}, ${inv.amount.toFixed(2)} ${inv.currency}.`).catch((e) =>
      console.error(`btcpay: discord status -> ${(e as Error).message}`),
    );
  }
  return new Response(null, { status: 204 });
};

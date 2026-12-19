import type { APIRoute } from 'astro';
import { createCheckout } from '../../../lib/btcpay';
import { env } from '../../../lib/env';
import { readInvoice } from '../../../lib/invoices.mjs';
import { createLimiter } from '../../../lib/limits';

// "Pay with crypto": asks the studio's BTCPay Server for a checkout for this
// invoice and sends the visitor there. A new checkout each time, since
// BTCPay checkouts expire after a few minutes.
export const prerender = false;

const limited = createLimiter({ perVisitor: 10, perHour: 120 });

export const POST: APIRoute = async ({ params, request, clientAddress }) => {
  const inv = readInvoice(params.id);
  if (!inv) return new Response('Not found', { status: 404 });
  const site = new URL(env('SITE_URL') ?? request.url).origin;
  const back = `${site}/pay/${inv.id}/`;
  if (inv.status !== 'open') return Response.redirect(back, 303);
  if (limited(clientAddress)) return Response.redirect(`${back}?crypto=busy`, 303);
  const link = await createCheckout(inv, back);
  return Response.redirect(link ?? `${back}?crypto=busy`, 303);
};

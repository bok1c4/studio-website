/**
 * BTCPay Server (Greenfield API): the studio's own, non-custodial crypto
 * payment server. Payments go straight to the studio's wallet; this site only
 * asks BTCPay for a checkout and hears back when it is paid.
 *
 * Settings: BTCPAY_URL, BTCPAY_STORE_ID, BTCPAY_API_KEY (permission
 * "btcpay.store.cancreateinvoice" and "btcpay.store.canviewinvoices"),
 * BTCPAY_WEBHOOK_SECRET (from the store's webhook, event "Invoice settled").
 */
import crypto from 'node:crypto';
import { env } from './env';
import { payMethods } from './payments';

export async function createCheckout(inv: { id: string; number: string; amount: number; currency: string }, returnUrl: string): Promise<string | null> {
  const bp = payMethods().btcpay;
  if (!bp) return null;
  const res = await fetch(`${bp.url}/api/v1/stores/${encodeURIComponent(bp.storeId)}/invoices`, {
    method: 'POST',
    headers: { authorization: `token ${bp.apiKey}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      amount: inv.amount.toFixed(2),
      currency: inv.currency,
      metadata: { orderId: inv.number, kibnetInvoice: inv.id },
      checkout: { redirectURL: returnUrl, redirectAutomatically: true },
    }),
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);
  if (!res?.ok) {
    console.error(`btcpay: create invoice -> ${res?.status ?? 'no answer'}`);
    return null;
  }
  const data = await res.json().catch(() => null);
  return typeof data?.checkoutLink === 'string' && /^https:\/\//.test(data.checkoutLink) ? data.checkoutLink : null;
}

/** Checks the BTCPay-Sig header ("sha256=<hex>") against the raw body. */
export function validWebhook(body: string, header: string | null) {
  const secret = env('BTCPAY_WEBHOOK_SECRET');
  if (!secret || !header?.startsWith('sha256=')) return false;
  const want = crypto.createHmac('sha256', secret).update(body).digest();
  const got = Buffer.from(header.slice(7), 'hex');
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}

/** Our invoice id for a BTCPay invoice: from the webhook, or asked from BTCPay. */
export async function ourInvoiceId(event: { invoiceId?: string; metadata?: { kibnetInvoice?: string } }): Promise<string | null> {
  if (typeof event.metadata?.kibnetInvoice === 'string') return event.metadata.kibnetInvoice;
  const bp = payMethods().btcpay;
  if (!bp || !event.invoiceId) return null;
  const res = await fetch(`${bp.url}/api/v1/stores/${encodeURIComponent(bp.storeId)}/invoices/${encodeURIComponent(event.invoiceId)}`, {
    headers: { authorization: `token ${bp.apiKey}` },
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);
  const data = res?.ok ? await res.json().catch(() => null) : null;
  return typeof data?.metadata?.kibnetInvoice === 'string' ? data.metadata.kibnetInvoice : null;
}

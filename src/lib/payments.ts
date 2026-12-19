/**
 * Payment settings and the NBS IPS QR code for dinar transfers.
 *
 * Every detail comes from the environment and is filled in by the owner:
 * nothing about the company's accounts is in the code. A method whose
 * settings are missing is simply not offered on the payment page.
 *
 * IPS QR ("NBS IPS QR" standard): text fields separated by "|", read by
 * Serbian banking apps. K:PR payment request, V:01 version, C:1 UTF-8,
 * R recipient account (18 digits), N recipient name, I amount, SF payment
 * code, S purpose, RO reference with its model.
 */
import { env } from './env';

export interface PayMethods {
  recipient?: string;
  /** Dinar account, 18 digits, checked with its control number. */
  accountRsd?: string;
  ipsCode: string;
  iban?: string;
  swift?: string;
  bank?: string;
  paypalMe?: string;
  cash: boolean;
  btcpay?: { url: string; storeId: string; apiKey: string };
}

const digits = (s: string) => s.replace(/\D/g, '');

/** A Serbian account number as 18 digits (bank 3 + account 13 + control 2), or null if the control fails. */
export function normaliseAccount(raw: string): string | null {
  const parts = raw.trim().split('-');
  let d: string;
  if (parts.length === 3) d = parts[0].padStart(3, '0') + parts[1].padStart(13, '0') + parts[2].padStart(2, '0');
  else d = digits(raw);
  if (d.length !== 18) return null;
  const control = 98 - Number((BigInt(d.slice(0, 16)) * 100n) % 97n);
  return control === Number(d.slice(16)) ? d : null;
}

export function payMethods(): PayMethods {
  const account = env('PAY_ACCOUNT_RSD');
  const bp = { url: env('BTCPAY_URL'), storeId: env('BTCPAY_STORE_ID'), apiKey: env('BTCPAY_API_KEY') };
  return {
    recipient: env('PAY_RECIPIENT'),
    accountRsd: account ? (normaliseAccount(account) ?? undefined) : undefined,
    ipsCode: /^\d{3}$/.test(env('PAY_IPS_CODE') ?? '') ? env('PAY_IPS_CODE')! : '221',
    iban: env('PAY_IBAN')?.replace(/\s+/g, '').toUpperCase(),
    swift: env('PAY_SWIFT')?.toUpperCase(),
    bank: env('PAY_BANK'),
    paypalMe: env('PAY_PAYPAL_ME')?.replace(/^https?:\/\/(www\.)?paypal\.me\//, '').replace(/[^A-Za-z0-9]/g, ''),
    cash: env('PAY_CASH_ENABLED') === 'true',
    btcpay: bp.url && bp.storeId && bp.apiKey ? { url: bp.url.replace(/\/+$/, ''), storeId: bp.storeId, apiKey: bp.apiKey } : undefined,
  };
}

/** The account as banks print it: 123-1234567890123-45. */
export const formatAccount = (d: string) => `${d.slice(0, 3)}-${d.slice(3, 16)}-${d.slice(16)}`;

/** Amount the way the IPS QR wants it: RSD1234,50. */
const ipsAmount = (amount: number) => `RSD${amount.toFixed(2).replace('.', ',')}`;

/** Text for the IPS QR code; fields may not contain "|". */
export function ipsText(opts: { account: string; recipient: string; amount: number; code: string; purpose: string; number: string }) {
  const clean = (s: string, max: number) => s.replace(/[|\r\n]+/g, ' ').trim().slice(0, max);
  const ref = digits(opts.number) ? `00${opts.number.replace(/[^0-9-]/g, '').replace(/^-+|-+$/g, '').slice(0, 22)}` : '';
  return [
    'K:PR',
    'V:01',
    'C:1',
    `R:${opts.account}`,
    `N:${clean(opts.recipient, 70)}`,
    `I:${ipsAmount(opts.amount)}`,
    `SF:${opts.code}`,
    `S:${clean(opts.purpose, 35)}`,
    ...(ref ? [`RO:${ref}`] : []),
  ].join('|');
}

/** Which methods this invoice offers, given the settings and who pays. */
export function methodsFor(inv: { currency: string; client: string }, m: PayMethods) {
  return {
    ips: inv.currency === 'RSD' && !!m.accountRsd && !!m.recipient,
    foreign: !!m.iban && !!m.swift && !!m.recipient,
    // Cash only from private persons and only in dinars, once fiscal receipts are set up.
    cash: m.cash && inv.client === 'person' && inv.currency === 'RSD',
    crypto: !!m.btcpay,
    paypal: !!m.paypalMe && inv.currency === 'EUR',
  };
}

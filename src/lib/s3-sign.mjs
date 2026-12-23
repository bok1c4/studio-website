// S3 signature version 4 as a signed address (query-string signing), with
// node:crypto only. Plain JavaScript so scripts/test-upload.mjs can check it
// against the example in the S3 documentation.
import crypto from 'node:crypto';

const enc = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
const hmac = (key, data) => crypto.createHmac('sha256', key).update(data).digest();
const sha = (data) => crypto.createHash('sha256').update(data).digest('hex');

/**
 * A signed address for one S3 request. `headers` are extra headers the request
 * must carry exactly as given.
 * @param {{ host: string, path: string, region: string, accessKey: string, secretKey: string, method: string, query?: Record<string, string>, headers?: Record<string, string>, seconds: number, now?: Date }} o
 */
export function signedUrl(o) {
  const stamp = (o.now ?? new Date()).toISOString().replace(/[-:]|\.\d{3}/g, '');
  const day = stamp.slice(0, 8);
  const scope = `${day}/${o.region}/s3/aws4_request`;
  const signed = { host: o.host };
  for (const [k, v] of Object.entries(o.headers ?? {})) signed[k.toLowerCase()] = String(v).trim();
  const names = Object.keys(signed).sort();
  const all = {
    ...o.query,
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${o.accessKey}/${scope}`,
    'X-Amz-Date': stamp,
    'X-Amz-Expires': String(o.seconds),
    'X-Amz-SignedHeaders': names.join(';'),
  };
  const qs = Object.keys(all)
    .sort()
    .map((k) => `${enc(k)}=${enc(all[k])}`)
    .join('&');
  const path = o.path.split('/').map(enc).join('/');
  const request = [o.method, path, qs, names.map((n) => `${n}:${signed[n]}\n`).join(''), names.join(';'), 'UNSIGNED-PAYLOAD'].join('\n');
  const toSign = ['AWS4-HMAC-SHA256', stamp, scope, sha(request)].join('\n');
  const signingKey = hmac(hmac(hmac(hmac(`AWS4${o.secretKey}`, day), o.region), 's3'), 'aws4_request');
  return `https://${o.host}${path}?${qs}&X-Amz-Signature=${hmac(signingKey, toSign).toString('hex')}`;
}

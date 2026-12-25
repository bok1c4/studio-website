/**
 * Cloudflare Turnstile in the browser. Asks the server once whether it is on;
 * when it is, loads Cloudflare's script only then and gets a fresh token for
 * each request. Most visitors never see anything; when Cloudflare is unsure,
 * a small check appears at the bottom of the screen until it is answered.
 * When Turnstile is off, humanToken() resolves to undefined and nothing loads.
 */

interface TurnstileApi {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  execute(id: string): void;
  reset(id: string): void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let siteKey: Promise<string | null> | null = null;
let api: Promise<TurnstileApi> | null = null;
const widgets = new Map<string, { id: string; box: HTMLElement; waiting: ((token: string | null) => void) | null }>();

function key() {
  siteKey ??= fetch('/api/turnstile/')
    .then((r) => (r.ok ? r.json() : { siteKey: null }))
    .then((d: { siteKey: string | null }) => d.siteKey)
    .catch(() => null);
  return siteKey;
}

function load(): Promise<TurnstileApi> {
  api ??= new Promise((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    const s = document.createElement('script');
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile')));
    s.onerror = () => reject(new Error('turnstile'));
    document.head.append(s);
  });
  return api;
}

function lang() {
  return document.documentElement.lang.startsWith('sr') ? 'sr' : 'en';
}

/**
 * A fresh token for one request, or undefined when Turnstile is off. Rejects
 * when Cloudflare cannot be reached or the check is not passed in time.
 */
export async function humanToken(action: 'brief' | 'files' | 'demo' | 'assistant'): Promise<string | undefined> {
  const sitekey = await key();
  if (!sitekey) return undefined;
  const ts = await load();
  let w = widgets.get(action);
  if (!w) {
    const box = document.createElement('div');
    box.className = 'ts-box';
    box.hidden = true;
    document.body.append(box);
    const entry: { id: string; box: HTMLElement; waiting: ((token: string | null) => void) | null } = { id: '', box, waiting: null };
    entry.id = ts.render(box, {
      sitekey,
      action,
      language: lang(),
      execution: 'execute',
      appearance: 'interaction-only',
      'before-interactive-callback': () => (box.hidden = false),
      'after-interactive-callback': () => (box.hidden = true),
      callback: (token: string) => {
        box.hidden = true;
        entry.waiting?.(token);
        entry.waiting = null;
      },
      'error-callback': () => {
        entry.waiting?.(null);
        entry.waiting = null;
      },
      'expired-callback': () => ts.reset(entry.id),
    });
    widgets.set(action, entry);
    w = entry;
  }
  const widget = w;
  const token = await new Promise<string | null>((resolve) => {
    const timer = setTimeout(() => resolve(null), 60_000);
    widget.waiting = (t) => {
      clearTimeout(timer);
      resolve(t);
    };
    ts.reset(widget.id);
    ts.execute(widget.id);
  });
  widget.box.hidden = true;
  if (!token) throw new Error('challenge');
  return token;
}

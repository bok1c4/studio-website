import { mountDiscovery } from '../scripts/discovery';
import { mountPayGuide } from '../scripts/pay-guide';
import { humanToken } from '../scripts/turnstile';
/**
 * Browser side of the AI demos: collects the idea, asks the server for
 * follow-up questions, then for the concept, and renders the structured
 * result with DOM calls only (model text is never inserted as HTML).
 */
import type { DemoKind, Questions, Result } from './schemas';
import { attachLengthCheck, MIN_GUIDED } from '../scripts/brief-length';

type T = Record<string, any>;
interface Config {
  kind: DemoKind;
  lang: string;
  family: string;
  bookUrl: string;
  slug: string;
  t: T;
  sample: Result;
  sampleQuestions: Questions;
  techLogos?: TechLogos;
}

/* ---------------------------------------------------------------- helpers */
type Child = Node | string | null | undefined | false;
function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, ...children: Child[]) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  for (const c of children) if (c) node.append(c);
  return node;
}
const svgNS = 'http://www.w3.org/2000/svg';
function svg(tag: string, attrs: Record<string, string | number>) {
  const node = document.createElementNS(svgNS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}
const safeHex = (value: string, fallback: string) => (/^#[0-9a-f]{6}$/i.test(value) ? value : fallback);
function list(items: string[], cls = 'checks') {
  return el('ul', cls, ...items.map((i) => el('li', '', i)));
}
function block(title: string, ...children: Child[]) {
  return el('section', 'demo-block', el('h4', '', title), ...children);
}
/** Readable text colour on a given background. */
function inkOn(bg: string) {
  const n = parseInt(bg.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#14161c' : '#fbfaf6';
}

/* -------------------------------------------------------------- renderers */
function renderApp(d: Result<'business-app'>, t: T) {
  const nav = el('nav', 'mock-nav', el('strong', '', d.appName), ...d.screens.map((s, i) => el('span', i === 0 ? 'on' : '', s.name)));
  const kpis = el('div', 'mock-kpis', ...d.kpis.map((k) => el('div', 'mock-kpi', el('span', '', k.label), el('strong', '', k.value))));
  const table = el('table', 'mock-table');
  table.append(el('caption', '', d.table.title));
  const head = el('tr', '', ...d.table.columns.map((c) => el('th', '', c)));
  table.append(el('thead', '', head));
  table.append(el('tbody', '', ...d.table.rows.map((r) => el('tr', '', ...d.table.columns.map((_, i) => el('td', '', r[i] ?? ''))))));
  const win = el('div', 'mock-window', el('div', 'mock-bar', el('i'), el('i'), el('i')), el('div', 'mock-app', nav, el('div', 'mock-main', el('h5', '', d.screens[0]?.name ?? ''), kpis, table)));
  return [
    win,
    el(
      'div',
      'demo-cols',
      block(t.roles, el('ul', 'checks', ...d.roles.map((r) => el('li', '', el('strong', '', r.name), ` — ${r.does}`)))),
      block(t.screens, el('ul', 'checks', ...d.screens.map((s) => el('li', '', el('strong', '', s.name), ` — ${s.purpose}`)))),
      block(t.mvp, list(d.mvp)),
      block(t.later, list(d.later, 'checks checks-minus')),
    ),
  ];
}

function renderWorkflow(d: Result<'workflow'>, t: T) {
  const flow = el('ol', 'flow');
  flow.append(el('li', 'flow-step flow-trigger', el('span', 'flow-kind', t.trigger), el('strong', '', d.trigger)));
  for (const s of d.steps) {
    flow.append(
      el('li', `flow-step flow-${s.kind}`, el('span', 'flow-kind', t.kinds[s.kind] ?? s.kind), el('strong', '', s.name), el('span', 'flow-tool', s.tool), el('p', '', s.detail)),
    );
  }
  return [flow, el('div', 'demo-cols', block(t.exceptions, list(d.exceptions)), block(t.timeSaved, el('p', '', d.timeSaved)))];
}

function renderSolution(d: Result<'solution'>, t: T) {
  const options = el(
    'div',
    'solution-options',
    ...d.options.map((o, i) =>
      el(
        'article',
        i === 0 ? 'solution-option is-top' : 'solution-option',
        i === 0 ? el('span', 'mode mode-ai_led', t.recommended) : null,
        el('h4', '', o.name),
        el('p', '', o.what),
        el('p', 'muted small', o.why),
        el('p', 'solution-meta', el('span', '', `${t.sizeLabel}: ${t.size[o.size] ?? o.size}`), el('span', '', `${t.aiRunsLabel}: ${t.aiRuns[o.aiRuns] ?? o.aiRuns}`)),
      ),
    ),
  );
  const map = el(
    'ul',
    'sys-map',
    ...d.connections.map((c) => el('li', '', el('strong', '', c.from), el('span', 'sys-arrow', '→'), el('strong', '', c.to), el('span', 'muted small', c.what))),
  );
  return [
    el('p', 'solution-problem', el('strong', '', `${t.problem}: `), d.problem),
    options,
    el(
      'div',
      'demo-cols',
      block(t.systems, el('ul', 'checks', ...d.systems.map((s) => el('li', '', el('strong', '', s.name), ` — ${s.role}`)))),
      block(t.connections, map),
    ),
    block(t.firstStep, el('p', '', d.firstStep)),
  ];
}

function renderPayments(d: Result<'payments'>, t: T) {
  const table = el('table', 'mock-table pay-table');
  const head = el('tr', '', ...[t.market, t.methods, t.provider, t.payout].map((h) => el('th', '', h)));
  table.append(el('thead', '', head));
  const body = el('tbody');
  for (const m of d.markets) {
    body.append(
      el('tr', '', el('td', '', el('strong', '', m.region), el('span', 'muted small pay-note', m.note)), el('td', '', m.methods.join(', ')), el('td', '', m.provider), el('td', '', m.payout)),
    );
  }
  table.append(body);
  const crypto = d.crypto.offered
    ? el(
        'div',
        'pay-crypto',
        el('h4', '', t.cryptoH),
        el('p', 'pay-coins', ...d.crypto.coins.map((c) => el('span', 'chip', c))),
        el('p', '', d.crypto.how),
        el('p', '', el('strong', '', `${t.payout}: `), d.crypto.payout),
        el('p', 'muted small', d.crypto.note),
      )
    : null;
  const flow = el('ol', 'flow', ...d.flow.map((step, i) => el('li', `flow-step ${i === 0 ? 'flow-trigger' : 'flow-automatic'}`, el('span', 'flow-kind', String(i + 1)), el('strong', '', step))));
  return [
    el('div', 'mock-window pay-window', table),
    ...(crypto ? [crypto] : []),
    block(t.moneyFlow, flow),
    el('div', 'demo-cols', block(t.requirements, list(d.requirements)), block(t.checks, list(d.checks))),
  ];
}

function renderPhone(d: Result<'phone-assistant'>, t: T) {
  const mins = Math.floor(d.durationSeconds / 60);
  const secs = String(Math.round(d.durationSeconds % 60)).padStart(2, '0');
  const transcript = el('ol', 'call-log');
  for (const turn of d.call) {
    transcript.append(el('li', `call-turn call-${turn.speaker}`, el('span', 'call-who', turn.speaker === 'assistant' ? t.assistantLabel : d.channel === 'chat' ? t.userLabel : t.callerLabel), el('p', '', turn.text)));
  }
  const callCard = el(
    'div',
    'mock-window call-window',
    el('div', 'call-head', el('strong', '', d.businessName), el('span', '', d.channel === 'chat' ? t.chatLabel : `${t.incoming} · ${mins}:${secs}`)),
    el('p', 'call-scenario', d.scenario),
    transcript,
  );
  const s = d.ownerSummary;
  const row = (label: string, value: Child) => el('div', '', el('dt', '', label), el('dd', '', value));
  const urgency = el('span', `urgency urgency-${s.urgency}`, t.urgency[s.urgency] ?? s.urgency);
  const summary = el(
    'aside',
    'owner-card',
    el('p', 'owner-head', el('strong', '', t.ownerSummary)),
    el('dl', '', row(t.caller, s.caller), row(t.reason, s.reason), row(t.outcome, s.outcome), row(t.urgencyLabel, urgency)),
    s.nextSteps.length ? block(t.nextSteps, list(s.nextSteps)) : null,
  );
  return [
    el('div', 'phone-demo', callCard, summary),
    el('div', 'demo-cols', block(t.handles, list(d.handles)), block(t.handsOver, list(d.handsOver)), block(t.connects, list(d.connectsTo))),
  ];
}

function logoCard(dir: Result<'brand-identity'>['directions'][number]) {
  const [bg, primary, accent, neutral] = [
    safeHex(dir.palette[0], '#f5f0e6'),
    safeHex(dir.palette[1], '#0d1a38'),
    safeHex(dir.palette[2], '#1e3fcf'),
    safeHex(dir.palette[3], '#8a8a8a'),
  ];
  const word = dir.letterCase === 'upper' ? dir.wordmark.toUpperCase() : dir.letterCase === 'lower' ? dir.wordmark.toLowerCase() : dir.wordmark;
  const art = svg('svg', { viewBox: '0 0 400 220', role: 'img', 'aria-label': word });
  art.append(svg('rect', { width: 400, height: 220, fill: bg }));
  const sx = 200;
  const sy = 80;
  const shapes: Record<string, () => SVGElement | null> = {
    circle: () => svg('circle', { cx: sx, cy: sy, r: 30, fill: accent }),
    square: () => svg('rect', { x: sx - 26, y: sy - 26, width: 52, height: 52, rx: 6, fill: accent }),
    arc: () => svg('path', { d: `M${sx - 32} ${sy + 18} A32 32 0 0 1 ${sx + 32} ${sy + 18}`, stroke: accent, 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round' }),
    slash: () => svg('path', { d: `M${sx + 12} ${sy - 32} L${sx - 12} ${sy + 32}`, stroke: accent, 'stroke-width': 12, 'stroke-linecap': 'round' }),
    dot: () => svg('circle', { cx: sx, cy: sy, r: 11, fill: accent }),
    none: () => null,
  };
  const mark = shapes[dir.symbol]?.();
  if (mark) art.append(mark);
  const text = svg('text', {
    x: 200,
    y: mark ? 160 : 125,
    'text-anchor': 'middle',
    fill: primary,
    'font-family': dir.type === 'serif' ? "'Newsreader Variable', Georgia, serif" : "'Hanken Grotesk Variable', Arial, sans-serif",
    'font-weight': dir.weight === 'bold' ? 700 : dir.weight === 'light' ? 300 : 450,
    'letter-spacing': dir.letterCase === 'upper' ? 4 : 0,
    'font-size': 34,
  });
  if (word.length > 16) {
    text.setAttribute('textLength', '340');
    text.setAttribute('lengthAdjust', 'spacingAndGlyphs');
  }
  text.textContent = word;
  art.append(text);
  const swatches = el('div', 'swatches', ...[bg, primary, accent, neutral].map((c) => {
    const s = el('span', '', c);
    s.style.background = c;
    s.style.color = inkOn(c);
    return s;
  }));
  return el('article', 'brand-card', el('div', 'brand-art', art), el('h4', '', dir.name), el('p', 'muted small', dir.idea), swatches, el('p', 'small muted', dir.keywords.join(' / ')));
}

function renderBrand(d: Result<'brand-identity'>) {
  return [el('div', 'brand-grid', ...d.directions.slice(0, 3).map(logoCard))];
}

function renderWebsite(d: Result<'website-design'>, t: T) {
  const [bg, ink, accent, surface] = [
    safeHex(d.palette[0], '#ffffff'),
    safeHex(d.palette[1], '#111111'),
    safeHex(d.palette[2], '#1e3fcf'),
    safeHex(d.palette[3], '#f3f3f3'),
  ];
  const page = el('div', 'site-mock');
  page.style.setProperty('--m-bg', bg);
  page.style.setProperty('--m-ink', ink);
  page.style.setProperty('--m-accent', accent);
  page.style.setProperty('--m-accent-ink', inkOn(accent));
  page.style.setProperty('--m-surface', surface);
  page.style.fontFamily = d.type === 'serif' ? "'Newsreader Variable', Georgia, serif" : "'Hanken Grotesk Variable', Arial, sans-serif";
  page.append(el('div', 'site-nav', el('strong', '', d.siteName), el('span', '', ...d.pages.slice(0, 5).map((p) => el('em', '', p)))));
  for (const s of d.sections) {
    const sec = el('div', `site-sec site-${s.kind}`, el('h5', '', s.heading), el('p', '', s.body));
    if (s.kind === 'hero' || s.kind === 'cta') sec.append(el('span', 'site-btn', '→'));
    if (['features', 'gallery', 'pricing', 'team', 'process'].includes(s.kind)) sec.append(el('div', 'site-cards', el('i'), el('i'), el('i')));
    page.append(sec);
  }
  return [el('div', 'mock-window', el('div', 'mock-bar', el('i'), el('i'), el('i')), page), block(t.pages, el('p', '', d.pages.join(' · ')))];
}

/** Seconds as m:ss (or h:mm:ss for long videos). */
function clock(sec: number) {
  const n = Math.max(0, Math.round(sec));
  const h = Math.floor(n / 3600);
  const m = Math.floor((n % 3600) / 60);
  const ss = String(n % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

function renderVideo(d: Result<'short-form-video'>, t: T) {
  const total = Math.max(d.lengthSeconds, d.shots.at(-1)?.end ?? 1);
  // Long videos (YouTube, podcasts) get a landscape frame instead of a phone.
  const wide = total > 90;
  const phone = el(
    'div',
    wide ? 'phone is-wide' : 'phone',
    el('div', 'phone-screen', el('span', 'phone-platform', d.platform), el('strong', 'phone-hook', d.hook), el('span', 'phone-time', `0:00 / ${clock(total)}`)),
  );
  const timeline = el('ol', 'timeline');
  for (const s of d.shots) {
    const li = el('li', '', el('span', 'tl-time', wide ? `${clock(s.start)}–${clock(s.end)}` : `${s.start}–${s.end}s`), el('strong', '', s.visual), s.onScreenText ? el('em', '', `“${s.onScreenText}”`) : null, el('span', 'muted small', s.audio));
    li.style.setProperty('--w', String(Math.max(0.08, (s.end - s.start) / total)));
    timeline.append(li);
  }
  return [
    el('div', wide ? 'video-grid is-wide' : 'video-grid', phone, el('div', '', block(t.shots, timeline))),
    el('div', 'demo-cols', block(t.captions, el('p', '', d.captionStyle)), block(t.music, el('p', '', d.music)), block(t.footage, list(d.footageNeeded))),
  ];
}

function renderPhoto(d: Result<'photo-shoot'>, t: T) {
  return [
    el(
      'div',
      'demo-cols',
      block(t.shots, el('ul', 'checks', ...d.shots.map((s) => el('li', '', el('strong', '', s.name), ` — ${s.notes}`)))),
      block(t.setup, list(d.setup)),
      block(t.deliverables, list(d.deliverables)),
      block(t.pricing, el('p', '', el('strong', '', t.basis[d.pricingBasis] ?? d.pricingBasis)), el('p', 'muted', d.pricingNote)),
    ),
  ];
}

type TechLogos = Record<string, { n: string; u?: string }>;

function techChip(id: string, logos: TechLogos | undefined) {
  const x = logos?.[id];
  const name = x?.n ?? id;
  const chip = el('span', 'logo stack-chip');
  if (x?.u) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', x.u);
    svg.append(use);
    chip.append(svg);
  } else {
    const initials = name
      .replace(/^(Adobe|Microsoft|Apache)\s+/, '')
      .split(/[\s/(.-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('');
    const badge = el('span', 'logo-badge', initials);
    badge.style.cssText = 'width:18px;height:18px;font-size:8px';
    badge.setAttribute('aria-hidden', 'true');
    chip.append(badge);
  }
  chip.append(el('span', 'logo-name', name));
  return chip;
}

let techLogos: TechLogos | undefined;

function renderBlueprint(d: Result<'blueprint'>, t: T, logos: TechLogos | undefined = techLogos) {
  const platform = t.platform?.[d.platform] ?? d.platform;
  const feature = (f: { feature: string; what: string }) => el('li', '', el('strong', '', f.feature), ` — ${f.what}`);
  const screens = el(
    'div',
    'bp-screens',
    ...d.screens.map((s) =>
      el('div', 'bp-screen', el('div', 'bp-screen-bar', el('span', '', s.name), el('small', '', s.forRole)), el('p', 'muted small', s.purpose), el('ul', '', ...s.elements.map((e) => el('li', '', e)))),
    ),
  );
  return [
    el('div', 'bp-product', el('p', '', d.product), el('p', '', el('span', 'mode', platform), ' ', el('span', 'muted', d.platformWhy))),
    el('div', 'demo-cols', ...d.users.map((u) => block(u.role, list(u.needs)))),
    el('div', 'demo-cols', block(t.mvp, el('ul', 'checks', ...d.mvp.map(feature))), block(t.laterH, el('ul', 'checks checks-minus', ...d.later.map(feature)))),
    block(t.screens, screens),
    el(
      'div',
      'demo-cols',
      block(t.dataH, el('ul', 'checks', ...d.data.map((x) => el('li', '', el('strong', '', x.entity), ` — ${x.fields.join(', ')}`)))),
      d.aiParts.length
        ? block(t.aiParts, el('ul', 'checks', ...d.aiParts.map((a) => el('li', '', el('strong', '', a.what), ` (${t.aiRuns?.[a.runs] ?? a.runs}) — ${a.personChecks}`))))
        : null,
      block(t.integrationsH, list(d.integrations)),
    ),
    d.stack?.length
      ? block(
          t.stackH,
          el(
            'div',
            'tstack',
            ...d.stack.map((s) =>
              el('div', 'tstack-row', el('strong', 'stack-layer', s.layer), el('div', 'stack-tech', ...s.tech.map((id) => techChip(id, logos))), el('p', 'muted small stack-why', s.why)),
            ),
          ),
        )
      : null,
    block(
      t.servicesH,
      el(
        'ul',
        'checks',
        ...d.services.map((s) => el('li', '', el('strong', '', s.package ? `${t.serviceName?.[s.slug] ?? s.slug} — ${s.package}` : (t.serviceName?.[s.slug] ?? s.slug)), ` — ${s.why}`)),
      ),
    ),
    block(t.phases, el('ol', 'flow', ...d.phases.map((p, i) => el('li', 'flow-step', el('span', 'flow-n', String(i + 1)), el('div', '', el('strong', '', p.name), el('p', 'muted small', p.what)))))),
    block(t.openQuestionsH, list(d.openQuestions)),
  ].filter(Boolean) as Node[];
}

function renderResult(kind: DemoKind, data: Result, t: T): Node[] {
  switch (kind) {
    case 'blueprint':
      return renderBlueprint(data as Result<'blueprint'>, t);
    case 'solution':
      return renderSolution(data as Result<'solution'>, t);
    case 'payments':
      return renderPayments(data as Result<'payments'>, t);
    case 'business-app':
      return renderApp(data as Result<'business-app'>, t);
    case 'workflow':
      return renderWorkflow(data as Result<'workflow'>, t);
    case 'phone-assistant':
      return renderPhone(data as Result<'phone-assistant'>, t);
    case 'brand-identity':
      return renderBrand(data as Result<'brand-identity'>);
    case 'website-design':
      return renderWebsite(data as Result<'website-design'>, t);
    case 'short-form-video':
      return renderVideo(data as Result<'short-form-video'>, t);
    case 'photo-shoot':
      return renderPhoto(data as Result<'photo-shoot'>, t);
  }
}

/* ------------------------------------------------------------------ flow */
let configuredCache: Promise<boolean> | null = null;
function aiConfigured() {
  configuredCache ??= fetch('/api/demo/')
    .then((r) => (r.ok ? r.json() : { configured: false }))
    .then((j) => Boolean(j.configured))
    .catch(() => false);
  return configuredCache;
}

/** Private lab link token, kept in the URL fragment so it never reaches server logs. */
function labToken() {
  return new URLSearchParams(location.hash.slice(1)).get('k') ?? undefined;
}

export function mountDemo(root: HTMLElement) {
  const cfg: Config = JSON.parse(root.querySelector('[data-demo-config]')!.textContent!);
  techLogos = cfg.techLogos;
  const t = cfg.t;
  const form = root.querySelector<HTMLFormElement>('[data-demo-brief]')!;
  const input = form.querySelector('textarea')!;
  const status = root.querySelector<HTMLElement>('[data-demo-status]')!;
  const qBox = root.querySelector<HTMLElement>('[data-demo-questions]')!;
  const out = root.querySelector<HTMLElement>('[data-demo-result]')!;
  let brief = '';

  root.querySelectorAll<HTMLButtonElement>('[data-idea]').forEach((chip) =>
    chip.addEventListener('click', () => {
      input.value = chip.dataset.idea ?? '';
      checkLength();
      input.focus();
    }),
  );

  const checkLength = attachLengthCheck(input, root.querySelector('[data-brief-count]')!, t.minCount, t.tooShort, t.minOk);

  // Problem discovery: five questions that write the description for the visitor.
  const disc = root.querySelector<HTMLElement>('[data-disc]');
  // A description the guide wrote from the visitor's answers needs a lower minimum.
  let guided = false;
  const afterGuide = () => {
    guided = true;
    checkLength.setMin(MIN_GUIDED);
  };
  if (disc) mountDiscovery(disc, input, afterGuide);
  const pay = root.querySelector<HTMLElement>('[data-pay]');
  if (pay) mountPayGuide(pay, input, afterGuide);

  // Problem-first guide: category → situation → starting text in the field.
  const guide = root.querySelector<HTMLElement>('[data-guide]');
  if (guide) {
    const cats = [...guide.querySelectorAll<HTMLButtonElement>('[data-cat]')];
    const better = guide.querySelector<HTMLElement>('[data-better]')!;
    const betterLink = guide.querySelector<HTMLAnchorElement>('[data-better-link]')!;
    cats.forEach((cat) =>
      cat.addEventListener('click', () => {
        cats.forEach((c) => c.setAttribute('aria-pressed', String(c === cat)));
        guide.querySelectorAll<HTMLElement>('[data-sits]').forEach((box) => (box.hidden = box.dataset.sits !== cat.dataset.cat));
        better.hidden = true;
      }),
    );
    guide.querySelectorAll<HTMLButtonElement>('[data-fill]').forEach((sit) =>
      sit.addEventListener('click', () => {
        guide.querySelectorAll('[data-fill]').forEach((s) => s.classList.toggle('on', s === sit));
        input.value = sit.dataset.fill ?? '';
        checkLength();
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
        if (sit.dataset.betterUrl) {
          betterLink.href = sit.dataset.betterUrl;
          betterLink.textContent = sit.dataset.betterName ?? '';
          better.hidden = false;
        } else better.hidden = true;
      }),
    );
  }

  function setStatus(text: string | null, error = false) {
    status.hidden = !text;
    status.className = error ? 'demo-status notice' : 'demo-status';
    status.textContent = text ?? '';
  }

  async function call(stage: 'questions' | 'result', answers?: Record<string, string>) {
    if (!(await aiConfigured())) {
      await new Promise((r) => setTimeout(r, 600));
      return { sample: true, data: stage === 'questions' ? cfg.sampleQuestions : cfg.sample };
    }
    const turnstile = await humanToken('demo');
    const res = await fetch('/api/demo/', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ kind: cfg.kind, lang: cfg.lang, stage, brief, answers, slug: cfg.slug, token: labToken(), guided, turnstile }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error ?? 'default');
    return { sample: false, data: body.data };
  }

  function busy(on: boolean) {
    root.querySelectorAll<HTMLButtonElement>('button').forEach((b) => (b.disabled = on));
    root.setAttribute('aria-busy', String(on));
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    brief = input.value.trim();
    checkLength();
    if (!input.checkValidity()) {
      setStatus(input.validationMessage, true);
      input.focus();
      return;
    }
    out.hidden = true;
    qBox.hidden = true;
    busy(true);
    setStatus(t.thinking);
    try {
      const { data, sample } = await call('questions');
      showQuestions(data as Questions, sample);
      setStatus(null);
    } catch (e) {
      setStatus(t.errors[(e as Error).message] ?? t.errors.default, true);
    } finally {
      busy(false);
    }
  });

  function showQuestions(q: Questions, sample: boolean) {
    qBox.replaceChildren();
    const f = el('form', 'demo-qform');
    f.append(el('h3', '', t.questionsH));
    if (sample) f.append(el('p', 'notice small', t.sampleNote));
    f.append(el('p', 'muted', q.understood));
    q.questions.slice(0, 3).forEach((question, qi) => {
      const fs = el('fieldset', 'field');
      fs.append(el('legend', 'demo-q', question.question));
      const opts = el('div', 'demo-opts');
      question.options.slice(0, 4).forEach((opt, oi) => {
        const id = `q${qi}-${oi}-${Math.random().toString(36).slice(2, 7)}`;
        const radio = el('input');
        radio.type = 'radio';
        radio.name = `q${qi}`;
        radio.value = opt;
        radio.id = id;
        const label = el('label', 'chip chip-choice', radio, opt);
        label.htmlFor = id;
        opts.append(label);
      });
      const free = el('input', 'demo-free');
      free.type = 'text';
      free.name = `q${qi}-free`;
      free.placeholder = t.other;
      free.maxLength = 300;
      free.setAttribute('aria-label', `${question.question} — ${t.other}`);
      fs.append(opts, free);
      fs.dataset.question = question.question;
      f.append(fs);
    });
    const make = el('button', 'btn btn-primary', t.make);
    make.type = 'submit';
    const skip = el('button', 'btn btn-ghost', t.skip);
    skip.type = 'button';
    f.append(el('div', 'form-actions', make, skip));
    qBox.append(f);
    qBox.hidden = false;
    (f.querySelector('legend') as HTMLElement | null)?.setAttribute('tabindex', '-1');
    f.querySelector<HTMLElement>('h3')?.setAttribute('tabindex', '-1');
    f.querySelector<HTMLElement>('h3')?.focus();

    const collect = () => {
      const answers: Record<string, string> = {};
      f.querySelectorAll<HTMLFieldSetElement>('fieldset').forEach((fs, qi) => {
        const free = fs.querySelector<HTMLInputElement>(`[name="q${qi}-free"]`)?.value.trim();
        const picked = fs.querySelector<HTMLInputElement>(`[name="q${qi}"]:checked`)?.value;
        const answer = free || picked;
        if (answer) answers[(fs.dataset.question ?? `q${qi}`).slice(0, 200)] = answer;
      });
      return answers;
    };
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      draft(collect());
    });
    skip.addEventListener('click', () => draft({}));
  }

  async function draft(answers: Record<string, string>) {
    busy(true);
    setStatus(t.drafting);
    try {
      const { data, sample } = await call('result', answers);
      showResult(data as Result, sample);
      setStatus(null);
    } catch (e) {
      setStatus(t.errors[(e as Error).message] ?? t.errors.default, true);
    } finally {
      busy(false);
    }
  }

  function showResult(d: Result, sample: boolean) {
    qBox.hidden = true;
    out.replaceChildren();
    const head = el('header', 'demo-head', el('p', 'muted small', t.resultH), el('h3', '', d.title), el('p', 'lede', d.summary));
    head.querySelector('h3')!.setAttribute('tabindex', '-1');
    out.append(head, el('p', 'notice small', sample ? t.sampleNote : t.aiNote));
    out.append(...renderResult(cfg.kind, d, t));

    const del = d.delivery;
    out.append(
      el(
        'section',
        'demo-delivery',
        el('h4', '', t.deliveryH),
        el('p', '', el('span', `mode mode-${del.mode}`, t.mode[del.mode] ?? del.mode), ' ', del.summary),
        el('div', 'demo-cols', block(t.aiCanDo, list(del.aiCanDo)), block(t.specialistNeeded, list(del.specialistNeeded)), block(t.tools, list(del.tools, 'checks checks-minus'))),
      ),
    );

    const send = el('a', 'btn btn-primary', t.sendBrief);
    send.href = `${cfg.bookUrl}?service=${encodeURIComponent(cfg.family)}&topic=${encodeURIComponent(`work:${cfg.slug}`)}`;
    send.addEventListener('click', () => {
      // The brief travels in session storage, not in the URL.
      try {
        // A prepared example is about someone else's case, so the visitor's own words go to booking.
        sessionStorage.setItem('demo-brief', sample ? brief : `${d.title}\n\n${d.handoff.brief}\n\n${t.openQ}:\n- ${d.handoff.openQuestions.join('\n- ')}`);
        sessionStorage.setItem('brief-source', 'demo');
      } catch {
        /* storage unavailable: the booking form simply starts empty */
      }
    });
    const again = el('button', 'btn btn-ghost', t.again);
    again.type = 'button';
    again.addEventListener('click', () => {
      out.hidden = true;
      input.focus();
    });
    out.append(
      el('section', 'demo-handoff', el('h4', '', t.handoffH), el('p', '', d.handoff.brief), block(t.openQ, list(d.handoff.openQuestions)), el('div', 'form-actions', send, again)),
    );
    out.hidden = false;
    head.querySelector<HTMLElement>('h3')!.focus();
  }
}

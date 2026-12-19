/**
 * Problem discovery on the demo pages: five short questions, one at a time,
 * then the answers are written into the demo's idea field as an editable description.
 */
interface Config {
  slug: string;
  demos: Record<string, { name: string; url: string }>;
  t: Record<string, string>;
  places: { id: string; says: string }[];
  tasks: Record<string, { id: string; label: string; demo: string }[]>;
  frequencies: { id: string; label: string; perMonth: number }[];
  durations: { id: string; label: string; minutes: number }[];
  sources: { id: string; label: string }[];
  outcomes: { id: string; says: string }[];
}

const fill = (s: string, vars: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export function mountDiscovery(box: HTMLElement, input: HTMLTextAreaElement, afterFill: () => void) {
  const cfg: Config = JSON.parse(box.querySelector('[data-disc-config]')!.textContent!);
  const t = cfg.t;
  const $ = <E extends Element = HTMLElement>(sel: string) => box.querySelector<E>(sel)!;
  const intro = $('[data-disc-intro]');
  const panel = $('[data-disc-panel]');
  const steps = [...box.querySelectorAll<HTMLFieldSetElement>('[data-disc-step]')];
  const back = $<HTMLButtonElement>('[data-disc-back]');
  const next = $<HTMLButtonElement>('[data-disc-next]');
  const bar = $('[data-disc-bar]');
  const count = $('[data-disc-count]');
  const error = $('[data-disc-error]');
  const estimate = $('[data-disc-estimate]');
  const mainBox = $('[data-disc-main]');
  const detail = $<HTMLInputElement>('[data-disc-detail]');
  const other = $<HTMLInputElement>('[data-disc-other]');
  const ready = $('[data-disc-ready]');
  let step = 0;

  const checked = (sel: string) => [...box.querySelectorAll<HTMLInputElement>(`${sel} input:checked`)];
  const place = () => box.querySelector<HTMLInputElement>('[data-disc-step="1"] input[type=radio]:checked')?.value;
  const taskList = () => (place() ? cfg.tasks[place()!] ?? [] : []);
  const chosenTasks = () => {
    const ids = checked(`[data-disc-tasks="${place()}"]`).map((i) => i.value);
    const list = taskList().filter((x) => ids.includes(x.id));
    const extra = other.value.trim();
    return extra ? [...list, { id: 'other', label: extra, demo: '' }] : list;
  };
  const mainTask = () => {
    const id = box.querySelector<HTMLInputElement>('[data-disc-main] input:checked')?.value;
    const all = chosenTasks();
    return all.find((x) => x.id === id) ?? (all.length === 1 ? all[0] : undefined);
  };
  const radio = (name: string) => box.querySelector<HTMLInputElement>(`input[name$="-${name}"]:checked`)?.value;
  const hours = () => {
    const f = cfg.frequencies.find((x) => x.id === radio('often'));
    const d = cfg.durations.find((x) => x.id === radio('long'));
    return f && d ? (f.perMonth * d.minutes) / 60 : null;
  };
  // Items that contain commas themselves are separated with semicolons, so the list stays readable.
  const list = (items: string[]) => {
    if (items.length <= 1) return items.join('');
    if (items.some((x) => x.includes(','))) return items.join('; ');
    return `${items.slice(0, -1).join(', ')} ${t.and} ${items[items.length - 1]}`;
  };

  function show(i: number) {
    step = i;
    steps.forEach((s, k) => (s.hidden = k !== i));
    back.hidden = i === 0;
    next.textContent = i === steps.length - 1 ? t.done : t.next;
    bar.style.width = `${((i + 1) / steps.length) * 100}%`;
    count.textContent = `${t.step} ${i + 1} ${t.of} ${steps.length}`;
    error.hidden = true;
    if (i === 1) box.querySelectorAll<HTMLElement>('[data-disc-tasks]').forEach((g) => (g.hidden = g.dataset.discTasks !== place()));
    if (i === 2) buildMain();
    // Focus the first answer the visitor can see; otherwise the question itself.
    const first = [...steps[i].querySelectorAll<HTMLElement>('input, textarea, select')].find((el) => el.offsetParent !== null);
    const legend = steps[i].querySelector<HTMLElement>('legend');
    if (first) first.focus({ preventScroll: true });
    else if (legend) {
      legend.tabIndex = -1;
      legend.focus({ preventScroll: true });
    }
  }

  function buildMain() {
    const all = chosenTasks();
    const current = box.querySelector<HTMLInputElement>('[data-disc-main] input:checked')?.value;
    mainBox.replaceChildren(
      ...all.map((x, k) => {
        const label = document.createElement('label');
        label.className = 'disc-opt';
        const r = document.createElement('input');
        r.type = 'radio';
        r.name = `${cfg.slug}-main`;
        r.value = x.id;
        // With several tasks the visitor must choose one; a single task is chosen for them.
        r.checked = x.id === current || all.length === 1;
        const span = document.createElement('span');
        span.textContent = x.label.charAt(0).toUpperCase() + x.label.slice(1);
        label.append(r, span);
        return label;
      }),
    );
    mainBox.hidden = all.length < 2;
    const legend = steps[2].querySelector('legend');
    if (legend) legend.textContent = all.length < 2 ? t.q3One : t.q3;
    updateEstimate();
  }

  function updateEstimate() {
    const h = hours();
    estimate.hidden = h === null;
    if (h !== null) estimate.textContent = h < 1 ? t.estimateLow : fill(t.estimate, { h: String(Math.round(h)) });
  }

  function valid(): boolean {
    const need = [
      () => !!place(),
      () => chosenTasks().length > 0,
      () => !!box.querySelector('[data-disc-main] input:checked') && !!radio('often') && !!radio('long'),
      () => true,
      () => !!radio('outcome'),
    ][step];
    const ok = need();
    error.hidden = ok;
    if (!ok) error.textContent = t.pick;
    return ok;
  }

  function write() {
    const p = cfg.places.find((x) => x.id === place())!;
    const all = chosenTasks();
    const main = mainTask();
    const f = cfg.frequencies.find((x) => x.id === radio('often'))!;
    const d = cfg.durations.find((x) => x.id === radio('long'))!;
    const h = hours() ?? 0;
    const srcs = checked('[data-disc-step="4"]').map((i) => i.dataset.label!);
    const out = cfg.outcomes.find((x) => x.id === radio('outcome'))!;
    const parts = [p.says];
    if (detail.value.trim()) parts.push(fill(t.detailSay, { detail: detail.value.trim().replace(/[.\s]+$/, '') }));
    parts.push(fill(t.tasksSay, { list: list(all.map((x) => x.label)) }));
    if (main) {
      const vars = { task: main.label, often: lower(f.label), long: lower(d.label), h: String(Math.round(h)) };
      parts.push(fill(h >= 1 ? t.mainSay : t.mainSayLow, vars));
    }
    if (srcs.length) parts.push(fill(t.sourcesSay, { list: list(srcs) }));
    parts.push(out.says);
    input.value = parts.join(' ');
    input.rows = Math.max(input.rows, 9);
    afterFill();

    panel.hidden = true;
    ready.hidden = false;
    const fit = main?.demo && main.demo !== cfg.slug ? cfg.demos[main.demo] : undefined;
    const fits = $('[data-disc-fits]');
    fits.hidden = !fit;
    if (fit) {
      const a = $<HTMLAnchorElement>('[data-disc-fits-link]');
      a.href = fit.url;
      a.textContent = fit.name;
    }
    input.focus();
    input.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  $('[data-disc-start]').addEventListener('click', () => {
    intro.hidden = true;
    panel.hidden = false;
    ready.hidden = true;
    show(0);
  });
  $('[data-disc-again]').addEventListener('click', () => {
    ready.hidden = true;
    panel.hidden = false;
    show(0);
  });
  $('[data-disc-skip]').addEventListener('click', () => {
    intro.hidden = true;
    input.focus();
  });
  back.addEventListener('click', () => show(Math.max(0, step - 1)));
  next.addEventListener('click', () => {
    if (!valid()) return;
    if (step < steps.length - 1) show(step + 1);
    else write();
  });
  box.querySelectorAll<HTMLInputElement>('[data-disc-step="1"] input[type=radio]').forEach((r) =>
    r.addEventListener('change', () => (detail.placeholder = r.dataset.hint ?? '')),
  );
  box.addEventListener('change', (e) => {
    const target = e.target as HTMLInputElement;
    if (target.name?.endsWith('-often') || target.name?.endsWith('-long')) updateEstimate();
    error.hidden = true;
  });
  // Enter in a text field moves on instead of submitting the demo form.
  box.querySelectorAll<HTMLInputElement>('input[type=text]').forEach((el) =>
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        next.click();
      }
    }),
  );
}

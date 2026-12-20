/**
 * Creative brief (design and photo work pages): reads the answers, updates the
 * live moodboard or shoot plan, and hands the written brief to the booking form.
 */
interface Config {
  kind: 'design' | 'photo';
  family: string;
  bookUrl: string;
  t: Record<string, string>;
  deliverables: Record<string, string>;
  sliders: { id: string; left: string; right: string }[];
  palettes: Record<string, { label: string; colors: string[] }>;
  haves: Record<string, string>;
  deadlines: Record<string, string>;
  types: Record<string, { label: string; unit: string; countLabel: string; count: number }>;
  styles: Record<string, string>;
  locations: Record<string, string>;
  usages: Record<string, { label: string; format: string }>;
  prepare: Record<string, string[]>;
}

const NEUTRAL = ['#2b2f3a', '#8a8f9c', '#d9dbe0', '#f4f4f2'];

export function mountBrief(root: HTMLElement) {
  const cfg: Config = JSON.parse(root.querySelector('[data-brief-config]')!.textContent!);
  const t = cfg.t;
  const form = root.querySelector<HTMLFormElement>('[data-brief-form]')!;
  const $ = <E extends Element = HTMLElement>(sel: string) => root.querySelector<E>(sel)!;
  const val = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value?.trim() ?? '';
  const checked = (name: string) => [...form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)].map((i) => i.value);
  const radio = (name: string) => form.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value ?? '';
  const li = (text: string) => {
    const el = document.createElement('li');
    el.textContent = text;
    return el;
  };
  // The order palettes were picked in, so a third pick drops the oldest.
  let palettePicks: string[] = [];

  function design() {
    const mood = $('[data-mood]');
    const name = val('name');
    $('[data-mood-name]').textContent = name || t.namePh;
    $('[data-mood-symbol]').textContent = (name || 'S').trim().charAt(0).toUpperCase();
    $('[data-mood-what]').textContent = val('what');

    const s = Object.fromEntries(cfg.sliders.map((x) => [x.id, Number(val(x.id) || 2)]));
    // Classic leans serif, modern leans sans; the rest shapes weight, spacing and the symbol.
    mood.style.setProperty('--mood-font', s.era <= 1 ? 'var(--serif)' : s.era >= 3 ? 'var(--sans)' : 'var(--serif)');
    mood.style.setProperty('--mood-body', s.era <= 1 ? 'var(--serif)' : 'var(--sans)');
    mood.style.setProperty('--mood-weight', String([300, 400, 500, 600, 700][s.density]));
    mood.style.setProperty('--mood-track', `${[0, 0.01, 0.03, 0.06, 0.1][s.price]}em`);
    mood.style.setProperty('--mood-radius', `${[4, 10, 18, 28, 50][s.tone]}%`);
    mood.style.setProperty('--mood-rot', `${[0, 0, -3, -6, -10][s.tone]}deg`);

    const picks = palettePicks.filter((id) => checked('palette').includes(id));
    const colors = picks.length ? [...cfg.palettes[picks[0]].colors, ...(picks[1] ? cfg.palettes[picks[1]].colors.slice(0, 2) : [])] : NEUTRAL;
    mood.style.setProperty('--mood-1', colors[0]);
    mood.style.setProperty('--mood-2', colors[1]);
    mood.style.setProperty('--mood-3', colors[2]);
    $('[data-mood-swatches]').replaceChildren(
      ...colors.map((c) => {
        const sw = document.createElement('span');
        sw.style.background = c;
        sw.title = c;
        return sw;
      }),
    );

    $('[data-mood-bars]').replaceChildren(
      ...cfg.sliders.map((x) => {
        const row = document.createElement('div');
        row.className = 'mood-bar';
        const l = document.createElement('span');
        l.textContent = x.left;
        const track = document.createElement('span');
        track.className = 'mood-track';
        const dot = document.createElement('i');
        dot.style.left = `${(s[x.id] / 4) * 100}%`;
        track.append(dot);
        const r = document.createElement('span');
        r.textContent = x.right;
        row.append(l, track, r);
        return row;
      }),
    );

    const make = checked('make').map((id) => cfg.deliverables[id]);
    $('[data-mood-make]').replaceChildren(...(make.length ? make : [t.notYet]).map(li));
  }

  function photo() {
    const type = radio('type') || 'product';
    const info = cfg.types[type];
    const count = Math.max(1, Math.min(500, Number(val('count')) || 1));
    const inType = [...form.querySelectorAll<HTMLInputElement>(`[data-style-for="${type}"] input:checked`)].map((i) => i.value);
    // Serbian counts read as "broj osoba: 4", English as "4 people", so both stay grammatical.
    const amount = document.documentElement.lang.startsWith('sr') ? `${info.unit}: ${count}` : `${count} ${info.unit}`;
    $('[data-plan-type]').textContent = `${info.label} · ${amount}`;
    $('[data-plan-where]').textContent = cfg.locations[radio('where')] ?? '';

    const shots: string[] = [];
    if (type === 'product') {
      inType.forEach((id) => shots.push(`${count} ${t.times} ${cfg.styles[id].toLowerCase()}`));
      if (inType.length) shots.push(t.shotsN.replace('{n}', String(count * inType.length)));
    } else {
      inType.forEach((id) => shots.push(cfg.styles[id]));
    }
    $('[data-plan-shots]').replaceChildren(...(shots.length ? shots : [t.notYet]).map(li));

    const uses = checked('use');
    $('[data-plan-formats-wrap]').hidden = uses.length === 0;
    $('[data-plan-formats]').replaceChildren(...uses.map((u) => li(`${cfg.usages[u].label}: ${cfg.usages[u].format}`)));
    $('[data-plan-prepare]').replaceChildren(...(cfg.prepare[type] ?? []).map(li));
    root.querySelectorAll<HTMLElement>('[data-price-for]').forEach((p) => (p.hidden = p.dataset.priceFor !== type));
    $('[data-plan-consent]').hidden = type === 'product';
  }

  function onTypeChange() {
    const type = radio('type');
    const info = cfg.types[type];
    $('[data-count-label]').textContent = info.countLabel;
    const count = form.elements.namedItem('count') as HTMLInputElement;
    count.value = String(info.count);
    form.querySelectorAll<HTMLElement>('[data-style-for]').forEach((g) => (g.hidden = g.dataset.styleFor !== type));
  }

  function text(): string {
    const lines: string[] = [];
    // Labels are the form's questions; drop their question mark before the colon.
    const add = (label: string, value: string) => value && lines.push(`${label.replace(/\?\s*$/, '')}: ${value}`);
    const when = cfg.deadlines[radio('when')] ?? '';
    if (cfg.kind === 'design') {
      lines.push(t.briefTitle);
      add(t.qMake, checked('make').map((id) => cfg.deliverables[id]).join(', '));
      add(t.qName, val('name'));
      add(t.qWhat, val('what'));
      add(t.qWho, val('who'));
      add(
        t.character,
        cfg.sliders.map((x) => `${x.left}–${x.right} ${val(x.id) || 2}/4`).join('; '),
      );
      add(t.qColors, palettePicks.filter((id) => checked('palette').includes(id)).map((id) => cfg.palettes[id].label).join(', '));
      add(t.qAvoid.replace(/\s*\(.*\)$/, ''), val('avoid'));
      add(t.qHave, checked('have').map((id) => cfg.haves[id]).join(', '));
    } else {
      const type = radio('type');
      lines.push(t.shootTitle);
      const u = cfg.types[type].unit;
      // The same number the shoot plan shows.
      const count = Math.max(1, Math.min(500, Number(val('count')) || 1));
      add(t.qType, `${cfg.types[type].label}, ${document.documentElement.lang.startsWith('sr') ? `${u}: ${count}` : `${count} ${u}`}`);
      add(t.qStyle, [...form.querySelectorAll<HTMLInputElement>(`[data-style-for="${type}"] input:checked`)].map((i) => cfg.styles[i.value]).join(', '));
      add(t.qWhere, cfg.locations[radio('where')] ?? '');
      add(t.qUse, checked('use').map((u) => cfg.usages[u].label).join(', '));
    }
    add(t.qWhen, when);
    const refs = val('refs');
    if (refs) lines.push('', refs);
    return lines.join('\n');
  }

  const render = () => (cfg.kind === 'design' ? design() : photo());
  form.addEventListener('input', render);
  form.addEventListener('change', (e) => {
    const target = e.target as HTMLInputElement;
    if (target.name === 'palette') {
      if (target.checked) {
        palettePicks = [...palettePicks.filter((id) => id !== target.value), target.value];
        while (palettePicks.length > 2) {
          const drop = palettePicks.shift()!;
          const box = form.querySelector<HTMLInputElement>(`input[name="palette"][value="${drop}"]`);
          if (box) box.checked = false;
        }
      } else palettePicks = palettePicks.filter((id) => id !== target.value);
    }
    if (target.name === 'type') onTypeChange();
    render();
  });
  form.addEventListener('submit', (e) => e.preventDefault());

  $<HTMLAnchorElement>('[data-brief-send]').addEventListener('click', () => {
    try {
      sessionStorage.setItem('demo-brief', text());
      // A structured brief is already detailed: the booking form drops its length minimum.
      sessionStorage.setItem('brief-structured', '1');
      sessionStorage.setItem('brief-source', 'planner');
    } catch {
      /* storage unavailable: the booking form still opens */
    }
  });
  render();
}

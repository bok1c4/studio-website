/**
 * The online payments guide on its demo page: one question at a time, then the
 * answers are written into the demo's idea field as an editable description.
 */
interface Step {
  id: string;
  multi: boolean;
  optional: boolean;
  say: string;
  otherSay?: string;
  options: { id: string; says: string }[];
}
interface Config {
  t: Record<string, string>;
  steps: Step[];
  special: Record<string, string>;
}

const fill = (s: string, vars: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');

export function mountPayGuide(box: HTMLElement, input: HTMLTextAreaElement, afterFill: () => void) {
  const cfg: Config = JSON.parse(box.querySelector('[data-pay-config]')!.textContent!);
  const t = cfg.t;
  const $ = <E extends Element = HTMLElement>(sel: string) => box.querySelector<E>(sel)!;
  const intro = $('[data-pay-intro]');
  const panel = $('[data-pay-panel]');
  const ready = $('[data-pay-ready]');
  const back = $<HTMLButtonElement>('[data-pay-back]');
  const next = $<HTMLButtonElement>('[data-pay-next]');
  const error = $('[data-pay-error]');
  const fieldsets = cfg.steps.map((s) => box.querySelector<HTMLFieldSetElement>(`[data-pay-step="${s.id}"]`)!);
  let step = 0;

  const chosen = (i: number) => [...fieldsets[i].querySelectorAll<HTMLInputElement>('input:checked')].map((x) => x.value);
  const otherText = (i: number) => fieldsets[i].querySelector<HTMLInputElement>('[data-pay-other]')?.value.trim().replace(/[.\s]+$/, '') ?? '';
  const list = (items: string[]) => {
    if (items.length <= 1) return items.join('');
    // Answers that already contain a comma or "and" are kept apart with semicolons.
    const joiner = ` ${t.and} `;
    if (items.some((x) => x.includes(',') || x.includes(joiner))) return items.join('; ');
    return `${items.slice(0, -1).join(', ')} ${t.and} ${items[items.length - 1]}`;
  };

  function show(i: number) {
    step = i;
    fieldsets.forEach((f, k) => (f.hidden = k !== i));
    back.hidden = i === 0;
    next.textContent = i === fieldsets.length - 1 ? t.done : t.next;
    $('[data-pay-bar]').style.width = `${((i + 1) / fieldsets.length) * 100}%`;
    $('[data-pay-count]').textContent = `${t.step} ${i + 1} ${t.of} ${fieldsets.length}`;
    error.hidden = true;
    fieldsets[i].querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
  }

  function valid() {
    const s = cfg.steps[step];
    const ok = s.optional || chosen(step).length > 0 || otherText(step).length > 0;
    error.hidden = ok;
    if (!ok) error.textContent = t.pick;
    return ok;
  }

  function write() {
    const parts: string[] = [];
    cfg.steps.forEach((s, i) => {
      const ids = chosen(i);
      // Answers like "not sure" or "none yet" get a sentence of their own.
      const special = ids.filter((id) => cfg.special[id]).map((id) => cfg.special[id]);
      const says = s.options.filter((o) => ids.includes(o.id) && !cfg.special[o.id]).map((o) => o.says);
      if (says.length) parts.push(fill(s.say, { list: list(says) }));
      parts.push(...special);
      const text = otherText(i);
      if (text && s.otherSay) parts.push(fill(s.otherSay, { text }));
    });
    input.value = parts.join(' ');
    input.rows = Math.max(input.rows, 9);
    afterFill();
    panel.hidden = true;
    ready.hidden = false;
    input.focus();
    input.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  // "None yet" and "not sure" exclude the other answers in their question.
  box.addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement;
    error.hidden = true;
    if (el.type !== 'checkbox' || !el.checked) return;
    const group = [...(el.closest('fieldset')?.querySelectorAll<HTMLInputElement>('input[type=checkbox]') ?? [])];
    if (cfg.special[el.value]) group.filter((x) => x !== el).forEach((x) => (x.checked = false));
    else group.filter((x) => cfg.special[x.value]).forEach((x) => (x.checked = false));
  });

  $('[data-pay-start]').addEventListener('click', () => {
    intro.hidden = true;
    panel.hidden = false;
    ready.hidden = true;
    show(0);
  });
  $('[data-pay-again]').addEventListener('click', () => {
    ready.hidden = true;
    panel.hidden = false;
    show(0);
  });
  $('[data-pay-skip]').addEventListener('click', () => {
    intro.hidden = true;
    input.focus();
  });
  back.addEventListener('click', () => show(Math.max(0, step - 1)));
  next.addEventListener('click', () => {
    if (!valid()) return;
    if (step < fieldsets.length - 1) show(step + 1);
    else write();
  });
  box.querySelectorAll<HTMLInputElement>('input[type=text]').forEach((el) =>
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        next.click();
      }
    }),
  );
}

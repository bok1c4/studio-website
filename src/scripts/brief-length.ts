/**
 * Minimum length for project descriptions (booking form and AI demos).
 * A solid paragraph gives the specialist — or the AI — enough to prepare a
 * useful first proposal before any prototype or programming.
 * The demo endpoint checks the same number on the server.
 */
export const MIN_BRIEF = 200;
/** A description written by a guide from the visitor's answers is already structured, so it needs less. */
export const MIN_GUIDED = 60;

/**
 * Shows how many characters are still needed under a textarea, with a
 * progress bar, and makes the field invalid until it is long enough.
 * `countText` uses {left}; `okText` is shown once enough; `shortText` uses {min}.
 */
export function attachLengthCheck(field: HTMLTextAreaElement, counter: HTMLElement, countText: string, shortText: string, okText = '', min = MIN_BRIEF) {
  const fill = (text: string, n: number) =>
    text.replace('{n}', String(n)).replace('{left}', String(Math.max(0, min - n))).replace('{min}', String(min));
  const update = () => {
    const n = field.value.trim().length;
    const ok = n >= min;
    counter.textContent = ok && okText ? okText : fill(countText, n);
    counter.style.setProperty('--fill', String(Math.min(1, n / min)));
    counter.classList.toggle('is-ok', ok);
    field.setCustomValidity(ok || n === 0 ? '' : fill(shortText, n));
    if (n === 0 && field.required) field.setCustomValidity(fill(shortText, 0));
  };
  field.addEventListener('input', update);
  update();
  return Object.assign(update, {
    setMin(next: number) {
      min = next;
      update();
    },
  });
}

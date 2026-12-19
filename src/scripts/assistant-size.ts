/**
 * Lets visitors resize the assistant panel: drag the top-left grip, use the
 * arrow keys on it, or toggle a large size. The size is kept for the visit's
 * later pages in localStorage. Double-click on the grip resets it.
 */
const STORE = 'assistant-size';
const MIN_W = 320;
const MIN_H = 360;
const BIG = { w: 640, h: 760 };
const STEP = 32;

export function setupAssistantSize(panel: HTMLElement) {
  const grip = panel.querySelector<HTMLButtonElement>('[data-assistant-grip]');
  const toggle = panel.querySelector<HTMLButtonElement>('[data-assistant-size]');

  const max = () => ({ w: window.innerWidth - 32, h: window.innerHeight - 112 });
  const clamp = (w: number, h: number) => {
    const m = max();
    return { w: Math.round(Math.min(Math.max(w, MIN_W), m.w)), h: Math.round(Math.min(Math.max(h, MIN_H), m.h)) };
  };

  function apply(size: { w: number; h: number } | null, keep = true) {
    if (size) {
      const s = clamp(size.w, size.h);
      panel.style.setProperty('--assistant-w', `${s.w}px`);
      panel.style.setProperty('--assistant-h', `${s.h}px`);
    } else {
      panel.style.removeProperty('--assistant-w');
      panel.style.removeProperty('--assistant-h');
    }
    if (toggle) {
      const big = !!size && size.w >= BIG.w - 1;
      toggle.setAttribute('aria-pressed', String(big));
      toggle.setAttribute('aria-label', (big ? toggle.dataset.smaller : toggle.dataset.bigger) ?? '');
    }
    if (!keep) return;
    try {
      if (size) localStorage.setItem(STORE, JSON.stringify(clamp(size.w, size.h)));
      else localStorage.removeItem(STORE);
    } catch {
      /* storage may be unavailable; the size still applies on this page */
    }
  }

  try {
    const saved = JSON.parse(localStorage.getItem(STORE) ?? 'null') as { w: number; h: number } | null;
    if (saved && Number.isFinite(saved.w) && Number.isFinite(saved.h)) apply(saved, false);
  } catch {
    /* ignore a broken saved size */
  }

  const current = () => {
    const r = panel.getBoundingClientRect();
    return { w: r.width, h: r.height };
  };

  grip?.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    grip.setPointerCapture(e.pointerId);
    const start = { x: e.clientX, y: e.clientY, ...current() };
    panel.classList.add('is-resizing');
    // The panel is anchored bottom right, so dragging up and left makes it bigger.
    const move = (ev: PointerEvent) => apply({ w: start.w + (start.x - ev.clientX), h: start.h + (start.y - ev.clientY) }, false);
    const up = () => {
      panel.classList.remove('is-resizing');
      grip.removeEventListener('pointermove', move);
      apply(current());
    };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', up, { once: true });
    grip.addEventListener('pointercancel', up, { once: true });
  });

  grip?.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [STEP, 0], ArrowRight: [-STEP, 0], ArrowUp: [0, STEP], ArrowDown: [0, -STEP] }[e.key];
    if (!d) return;
    e.preventDefault();
    const c = current();
    apply({ w: c.w + d[0], h: c.h + d[1] });
  });
  grip?.addEventListener('dblclick', () => apply(null));

  toggle?.addEventListener('click', () => {
    const big = toggle.getAttribute('aria-pressed') === 'true';
    apply(big ? null : BIG);
  });

  // Keep a saved size inside a smaller window.
  window.addEventListener('resize', () => {
    if (panel.style.getPropertyValue('--assistant-w')) apply(current(), false);
  });
}

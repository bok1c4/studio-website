/* Pointer and scroll effects. Extras only: the page works the same without this file. */
import { burst } from './confetti';

const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (!calm && fine) {
  /* Hero: the light and grid follow the pointer, the plates shift a little against it. */
  const hero = document.querySelector<HTMLElement>('.hero');
  const collage = hero?.querySelector<HTMLElement>('.collage');
  if (hero) {
    let frame = 0;
    hero.addEventListener('pointermove', (e) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        hero.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
        hero.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
        collage?.style.setProperty('--mx', (x * 2 - 1).toFixed(3));
        collage?.style.setProperty('--my', (y * 2 - 1).toFixed(3));
      });
    });
    hero.addEventListener('pointerleave', () => {
      collage?.style.setProperty('--mx', '0');
      collage?.style.setProperty('--my', '0');
    });
  }

  /* Cards: where the light sits, and how far a picture tilts. */
  const lit = '.svc-card, .person-card, .svc-panel-team';
  const tilted = 'a.tile, a.work-item';
  let pending = 0;
  document.addEventListener('pointermove', (e) => {
    if (pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      const target = e.target as Element | null;
      const card = target?.closest<HTMLElement>(lit);
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--sx', `${e.clientX - r.left}px`);
        card.style.setProperty('--sy', `${e.clientY - r.top}px`);
      }
      const link = target?.closest<HTMLElement>(tilted);
      const plate = link?.querySelector<HTMLElement>('.plate');
      if (link && plate) {
        const r = plate.getBoundingClientRect();
        const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) - 0.5;
        const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) - 0.5;
        link.style.setProperty('--ty', `${(x * 9).toFixed(2)}deg`);
        link.style.setProperty('--tx', `${(-y * 9).toFixed(2)}deg`);
      }
    });
  });
}

/* Sections below the first screen arrive as the visitor scrolls to them. */
if (!calm && 'IntersectionObserver' in window) {
  const groups = [
    'main .head',
    '.tiles > *',
    '.work-grid > *',
    '.crew > li',
    '.profiles > *',
    '.team-area-head',
    '.svc-panel-team',
    '.price-list',
    '.steps > *',
    '.flow > *',
    '.how-steps > *',
    '.call',
    '.band',
  ];
  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        seen.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  const fold = window.innerHeight * 0.92;
  for (const selector of groups) {
    const row = new Map<Element | null, number>();
    for (const el of document.querySelectorAll<HTMLElement>(selector)) {
      const top = el.getBoundingClientRect().top;
      // Already on screen, or hidden in a closed tab: leave it as it is.
      if (top < fold || el.offsetParent === null) continue;
      const i = row.get(el.parentElement) ?? 0;
      row.set(el.parentElement, i + 1);
      el.style.setProperty('--rv-i', String(Math.min(i, 5)));
      el.classList.add('rv');
      seen.observe(el);
    }
  }
}

/* Team photos come into focus out of a few large pixels, once, when they are in view. */
function pixelIn(img: HTMLImageElement) {
  const box = img.parentElement;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!box || !ctx || !img.naturalWidth) return;
  const frame = box.getBoundingClientRect();
  if (!frame.width || !frame.height) return;
  // The same crop the photo gets from object-fit: cover.
  const scale = Math.max(frame.width / img.naturalWidth, frame.height / img.naturalHeight);
  const sw = frame.width / scale;
  const sh = frame.height / scale;
  const sx = (img.naturalWidth - sw) / 2;
  const sy = (img.naturalHeight - sh) / 2;
  const widths = [6, 10, 16, 26, 44, 80];
  let step = 0;
  const draw = () => {
    canvas.width = widths[step];
    canvas.height = Math.max(1, Math.round((widths[step] * frame.height) / frame.width));
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  };
  canvas.className = 'px-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  draw();
  img.after(canvas);
  const timer = window.setInterval(() => {
    step += 1;
    if (step < widths.length) return draw();
    window.clearInterval(timer);
    canvas.remove();
  }, 110);
}
if (!calm && 'IntersectionObserver' in window) {
  const inFocus = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const img = entry.target as HTMLImageElement;
        inFocus.unobserve(img);
        if (img.complete) pixelIn(img);
        else img.addEventListener('load', () => pixelIn(img), { once: true });
      }
    },
    { threshold: 0.3 },
  );
  for (const img of document.querySelectorAll<HTMLImageElement>('.person-pic img')) inFocus.observe(img);
}

/* A form's "sent" message appearing is the one moment a visitor finishes something here. */
for (const note of document.querySelectorAll<HTMLElement>('[data-sent]')) {
  new MutationObserver(() => {
    if (note.hidden) return;
    const box = note.getBoundingClientRect();
    burst(box.left + box.width / 2, box.top + box.height / 2);
  }).observe(note, { attributes: true, attributeFilter: ['hidden'] });
}

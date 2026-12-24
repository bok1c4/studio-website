/* The 404 page's bug: it wanders, runs from the pointer for a while, and can be caught. */
import { burst } from './confetti';

const bug = document.querySelector<HTMLButtonElement>('[data-bug]');
const hint = document.querySelector<HTMLElement>('[data-bug-hint]');
const fixed = document.querySelector<HTMLElement>('[data-bug-fixed]');
const code = document.querySelector<HTMLElement>('[data-bug-code]');

if (bug && fixed) {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = bug.querySelector<SVGElement>('svg');
  const size = 44;
  let x = 0;
  let y = 0;
  let turn = 0;
  let dodges = 0;
  let restUntil = 0;
  let caught = false;
  let timer = 0;

  /* Where the bug may walk: the window, clear of the header and the assistant button. */
  const bounds = () => ({
    left: 12,
    top: 96,
    right: window.innerWidth - size - 12,
    bottom: window.innerHeight - size - 84,
  });
  const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), Math.max(low, high));

  function moveTo(nx: number, ny: number, speed: number) {
    const b = bounds();
    nx = clamp(nx, b.left, b.right);
    ny = clamp(ny, b.top, b.bottom);
    const distance = Math.hypot(nx - x, ny - y);
    if (distance < 2) return;
    // Head first: the drawing faces up, so add a quarter turn, and take the short way round.
    const facing = (Math.atan2(ny - y, nx - x) * 180) / Math.PI + 90;
    turn += ((((facing - turn) % 360) + 540) % 360) - 180;
    x = nx;
    y = ny;
    bug!.style.transitionDuration = `${Math.max(0.18, distance / speed).toFixed(2)}s`;
    bug!.style.transform = `translate(${x}px, ${y}px)`;
    if (body) body.style.transform = `rotate(${turn}deg)`;
    bug!.classList.add('run');
  }

  function wander() {
    if (caught) return;
    const angle = Math.random() * Math.PI * 2;
    const far = 110 + Math.random() * 170;
    moveTo(x + Math.cos(angle) * far, y + Math.sin(angle) * far, dodges > 6 ? 90 : 190);
    timer = window.setTimeout(wander, 1300 + Math.random() * 1100);
  }

  // Start beside the big "404".
  const start = code?.getBoundingClientRect();
  const b = bounds();
  x = clamp(start ? start.right + 24 : b.right / 2, b.left, b.right);
  y = clamp(start ? start.top + 8 : b.top, b.top, b.bottom);
  bug.style.transform = `translate(${x}px, ${y}px)`;
  bug.hidden = false;
  if (hint) hint.hidden = false;
  bug.addEventListener('transitionend', (event) => {
    if (event.target === bug) bug.classList.remove('run');
  });

  if (!calm) {
    timer = window.setTimeout(wander, 900);
    /* It runs from the pointer, but tires after a few escapes, so it can always be caught. */
    document.addEventListener('pointermove', (event) => {
      if (caught || event.pointerType !== 'mouse' || dodges > 6 || performance.now() < restUntil) return;
      const dx = x + size / 2 - event.clientX;
      const dy = y + size / 2 - event.clientY;
      const near = Math.hypot(dx, dy);
      if (near > 84) return;
      dodges += 1;
      restUntil = performance.now() + 620;
      const lim = bounds();
      let nx = x + (dx / (near || 1)) * 210;
      let ny = y + (dy / (near || 1)) * 210;
      // Cornered: slip sideways along the wall instead of standing still.
      if (nx < lim.left || nx > lim.right) ny += (Math.random() < 0.5 ? -1 : 1) * 200;
      if (ny < lim.top || ny > lim.bottom) nx += (Math.random() < 0.5 ? -1 : 1) * 200;
      window.clearTimeout(timer);
      moveTo(nx, ny, 720);
      timer = window.setTimeout(wander, 1500);
    });
    window.addEventListener('resize', () => moveTo(x, y + 1, 400));
  }

  bug.addEventListener('click', () => {
    if (caught) return;
    caught = true;
    window.clearTimeout(timer);
    const at = bug.getBoundingClientRect();
    burst(at.left + at.width / 2, at.top + at.height / 2);
    bug.classList.add('caught');
    code?.classList.add('fixed');
    if (hint) hint.hidden = true;
    fixed.hidden = false;
    fixed.focus();
    window.setTimeout(() => (bug.hidden = true), calm ? 0 : 320);
  });
}

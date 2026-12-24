/* A short burst of pixel confetti from one point. Used when a form is sent and when the 404 bug is caught. */
export function burst(x: number, y: number) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.className = 'confetti';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  const css = getComputedStyle(document.documentElement);
  const colors = ['--accent', '--accent', '--accent-2', '--ink'].map((name) => css.getPropertyValue(name).trim());
  const bits = Array.from({ length: 96 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 10;
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 5,
      size: 4 * (1 + Math.floor(Math.random() * 3)),
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 55 + Math.random() * 55,
    };
  });

  document.body.append(canvas);
  let age = 0;
  let last = performance.now();
  const tick = (now: number) => {
    const k = Math.min(3, (now - last) / 16.67);
    last = now;
    age += k;
    ctx.clearRect(0, 0, width, height);
    let alive = false;
    for (const bit of bits) {
      if (age > bit.life) continue;
      alive = true;
      bit.vy += 0.34 * k;
      bit.vx *= 1 - 0.015 * k;
      bit.x += bit.vx * k;
      bit.y += bit.vy * k;
      // Near the end a piece blinks out, as on an old screen, instead of fading.
      if (bit.life - age < 16 && Math.floor(age / 3) % 2) continue;
      ctx.fillStyle = bit.color;
      ctx.fillRect(Math.round(bit.x / 4) * 4, Math.round(bit.y / 4) * 4, bit.size, bit.size);
    }
    if (alive) requestAnimationFrame(tick);
    else canvas.remove();
  };
  requestAnimationFrame(tick);
}

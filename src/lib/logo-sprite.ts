/**
 * Every brand logo the site shows, drawn once in /logos.svg and referenced
 * from pages with <use>. Inlining each logo cost ~830 KB on the home page;
 * the shared file is downloaded once and cached for every page.
 */
import { createHash } from 'node:crypto';
import * as icons from 'simple-icons';
import { tech } from '../data/tech';
import { experience } from '../data/experience';

type Icon = { path: string; hex: string };
const all = icons as unknown as Record<string, Icon | undefined>;

export function iconFor(slug: string | undefined): Icon | null {
  if (!slug) return null;
  return all[`si${slug.charAt(0).toUpperCase()}${slug.slice(1)}`] ?? null;
}

/** Brand colour, or the text colour for very dark marks so they stay visible in dark mode. */
export function fillFor(hex: string) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.28 ? 'currentColor' : `#${hex}`;
}

const slugs = [
  ...new Set([
    ...Object.values(tech).map((t) => t.icon),
    ...experience.map((e) => e.logo),
  ]),
].filter((s): s is string => !!s && !!iconFor(s));

export const spriteSvg = `<svg xmlns="http://www.w3.org/2000/svg"><defs>${slugs
  .map((s) => {
    const i = iconFor(s)!;
    return `<path id="si-${s}" d="${i.path}" fill="${fillFor(i.hex)}"/>`;
  })
  .join('')}</defs></svg>`;

const version = createHash('sha256').update(spriteSvg).digest('hex').slice(0, 10);

/** The <use> reference for a logo, or null when the sprite has no such logo. */
export const spriteHref = (slug: string | undefined) =>
  slug && slugs.includes(slug) ? `/logos.svg?v=${version}#si-${slug}` : null;

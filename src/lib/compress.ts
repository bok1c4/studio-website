/**
 * Makes files smaller before they go to Discord.
 *
 * - Images (PNG, JPEG, WebP): longest side at most 2560 px, re-encoded at
 *   quality 82 (WebP when the image has transparency, JPEG otherwise). EXIF,
 *   GPS and other metadata are always removed: an image is never passed on
 *   as it came. When the original was already smaller, the same format is
 *   re-encoded at full size instead, still without metadata.
 * - Text, CSV and Markdown over 1 MB are packed into a .zip.
 * - PDF, Word and Excel are already compressed and are passed on unchanged.
 */
import { zipSync } from 'fflate';
import type { ReadResult } from './read-files';

export const IMAGE_MAX_SIDE = 2560;
export const IMAGE_QUALITY = 82;
export const ZIP_TEXT_OVER = 1024 * 1024;

export interface Prepared {
  filename: string;
  type: string;
  bytes: Uint8Array;
  originalSize: number;
  /** What was done: 'image' (resized/re-encoded), 'zip', or 'none'. */
  change: 'image' | 'zip' | 'none';
}

const MIME: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  zip: 'application/zip',
};

/** A file name without folders or odd characters, keeping only a short base. */
function baseName(name: string) {
  return (
    name
      .split(/[\\/]/)
      .pop()!
      .replace(/\.[^.]{1,8}$/, '')
      .replace(/[^\p{L}\p{N} ._-]/gu, '_')
      .replace(/^[.\s]+/, '')
      .slice(0, 80) || 'fajl'
  );
}

function imageFormat(bytes: Uint8Array): 'png' | 'jpg' | 'webp' {
  if (bytes[0] === 0x89) return 'png';
  if (bytes[0] === 0xff) return 'jpg';
  return 'webp';
}

async function shrinkImage(bytes: Uint8Array) {
  const sharp = (await import('sharp')).default;
  // limitInputPixels refuses images that would decode into gigabytes.
  const load = () => sharp(bytes, { limitInputPixels: 60_000_000, failOn: 'error' }).rotate();
  const meta = await load().metadata();
  const resized = load().resize({ width: IMAGE_MAX_SIDE, height: IMAGE_MAX_SIDE, fit: 'inside', withoutEnlargement: true });
  const small = meta.hasAlpha
    ? { ext: 'webp' as const, bytes: await resized.webp({ quality: IMAGE_QUALITY }).toBuffer() }
    : { ext: 'jpg' as const, bytes: await resized.jpeg({ quality: IMAGE_QUALITY, mozjpeg: true }).toBuffer() };
  if (small.bytes.length < bytes.length) return small;
  // Already small: keep the original format and size, only without metadata.
  const format = imageFormat(bytes);
  const same = load();
  const clean =
    format === 'png' ? await same.png({ compressionLevel: 9 }).toBuffer() : format === 'jpg' ? await same.jpeg({ quality: 95, mozjpeg: true }).toBuffer() : await same.webp({ lossless: true }).toBuffer();
  return clean.length < small.bytes.length ? { ext: format, bytes: clean } : small;
}

/** Prepares one checked file for sending. Only call it for files with result.ok. */
export async function prepareFile(r: ReadResult, bytes: Uint8Array): Promise<Prepared | null> {
  const base = baseName(r.name);
  const originalSize = bytes.length;
  if (r.kind === 'image') {
    try {
      const out = await shrinkImage(bytes);
      return { filename: `${base}.${out.ext}`, type: MIME[out.ext], bytes: new Uint8Array(out.bytes), originalSize, change: 'image' };
    } catch {
      // An image the encoder cannot open is not passed on with its metadata.
      return null;
    }
  }
  if (r.kind === 'text') {
    const original = (r.name.match(/\.([a-z0-9]{1,5})$/i)?.[1] ?? '').toLowerCase();
    const ext = ['csv', 'md'].includes(original) ? original : 'txt';
    if (bytes.length > ZIP_TEXT_OVER) {
      const zipped = zipSync({ [`${base}.${ext}`]: bytes }, { level: 9 });
      return { filename: `${base}.zip`, type: MIME.zip, bytes: zipped, originalSize, change: 'zip' };
    }
    return { filename: `${base}.${ext}`, type: 'text/plain; charset=utf-8', bytes, originalSize, change: 'none' };
  }
  if (r.kind === 'pdf' || r.kind === 'docx' || r.kind === 'xlsx') {
    return { filename: `${base}.${r.kind}`, type: MIME[r.kind], bytes, originalSize, change: 'none' };
  }
  return null;
}

export const kb = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

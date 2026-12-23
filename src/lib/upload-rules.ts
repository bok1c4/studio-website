/**
 * Rules for large files that go straight from the browser to object storage
 * (src/lib/r2.ts), shared by the booking form and the server. The server is
 * the one that decides; the form only uses these to say so earlier.
 */

/** Files up to this size take the normal road: read on the server and posted to Discord. */
export const DIRECT_MAX = 10 * 1024 * 1024;
/**
 * Limit for one large file. This is for a first brief (a reference clip, a
 * presentation, a few photos), not for working material: raw footage and
 * design sources are shared later through the client's own link.
 * The server can lower or raise it with R2_MAX_FILE_MB.
 */
export const LARGE_MAX = 100 * 1024 * 1024;
/** Limit for all large files in one request. */
export const LARGE_TOTAL = 200 * 1024 * 1024;
/** Files in one request, small and large together. */
export const MAX_FILES = 5;

/** What a large file may be, by extension. Programs and scripts are never accepted. */
export const LARGE_EXTENSIONS = [
  'pdf', 'docx', 'xlsx', 'pptx', 'csv', 'txt', 'md',
  'png', 'jpg', 'jpeg', 'webp', 'gif', 'heic', 'tif', 'tiff',
  'mp4', 'mov', 'webm', 'mkv', 'mp3', 'wav', 'm4a',
  'psd', 'ai', 'fig', 'sketch', 'indd', 'eps',
  'zip',
];

export const extensionOf = (name: string) => (name.includes('.') ? name.split('.').pop()!.toLowerCase() : '');
export const largeAllowed = (name: string) => LARGE_EXTENSIONS.includes(extensionOf(name));

/**
 * Reads documents a visitor attaches to their project description, on the
 * server and in memory only: nothing is written to disk and nothing in a file
 * is ever run. The visitor sees what was read from each file, so they can
 * check it before anything is sent to the studio.
 *
 * Safety rules:
 * - The type comes from the file's first bytes, never from its name.
 * - Only PDF, Word (.docx), Excel (.xlsx), CSV/TXT/Markdown and PNG/JPEG/WebP
 *   are accepted. Macro-enabled Office files, HTML, SVG, archives and
 *   programs are refused.
 * - Office files are zip archives: their unpacked size is checked before
 *   reading, so a small file cannot expand into gigabytes.
 * - Every read has a time limit, and the text kept per file is capped.
 * - Text from a file is data. When it is later given to an AI model it must
 *   be passed as quoted material, never as instructions.
 */
import { unzipSync } from 'fflate';

export const LIMITS = {
  files: 5,
  fileBytes: 10 * 1024 * 1024,
  totalBytes: 25 * 1024 * 1024,
  unzippedBytes: 60 * 1024 * 1024,
  textChars: 20_000,
  previewChars: 400,
  timeoutMs: 10_000,
};

export type FileKind = 'pdf' | 'docx' | 'xlsx' | 'text' | 'image';

export interface ReadResult {
  name: string;
  size: number;
  ok: boolean;
  kind?: FileKind;
  /** Why a file was refused or could not be read (a short code). */
  error?: 'too_big' | 'unsupported' | 'macros' | 'unreadable' | 'timeout' | 'empty';
  pages?: number;
  sheets?: string[];
  words?: number;
  /** True when the text was cut at LIMITS.textChars. */
  truncated?: boolean;
  preview?: string;
  text?: string;
}

/** A display-safe file name: no folders, no control characters, at most 120 characters. */
export function cleanName(name: string) {
  const base = name.split(/[\\/]/).pop() ?? 'file';
  const clean = base.replace(/[\u0000-\u001f\u007f<>"`]/g, '').trim();
  return (clean || 'file').slice(0, 120);
}

const starts = (b: Uint8Array, sig: number[], at = 0) => sig.every((v, i) => b[at + i] === v);

/** What the bytes are, or null when the file is not one we accept. */
export function sniff(bytes: Uint8Array): FileKind | 'zip' | null {
  if (starts(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) return 'pdf'; // %PDF-
  if (starts(bytes, [0x50, 0x4b, 0x03, 0x04])) return 'zip'; // docx / xlsx, checked further
  if (starts(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image'; // PNG
  if (starts(bytes, [0xff, 0xd8, 0xff])) return 'image'; // JPEG
  if (starts(bytes, [0x52, 0x49, 0x46, 0x46]) && starts(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return 'image'; // WebP
  if (isPlainText(bytes)) return 'text';
  return null;
}

/** UTF-8 text with no NUL bytes, that does not look like HTML or SVG. */
function isPlainText(bytes: Uint8Array) {
  if (bytes.includes(0)) return false;
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, 64 * 1024));
  } catch {
    return false;
  }
  return !/^\s*(<!doctype|<html|<svg|<\?xml|<script)/i.test(text);
}

/** Lists a zip's entries and their unpacked sizes without unpacking anything. */
function zipEntries(bytes: Uint8Array) {
  const entries: { name: string; size: number }[] = [];
  unzipSync(bytes, {
    filter: (f) => {
      entries.push({ name: f.name, size: f.originalSize });
      return false;
    },
  });
  return entries;
}

function withTimeout<T>(work: Promise<T>): Promise<T> {
  return Promise.race([
    work,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), LIMITS.timeoutMs)),
  ]);
}

function finish(result: ReadResult, raw: string): ReadResult {
  const text = raw.replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (!text) return { ...result, ok: true, words: 0, error: 'empty' };
  const truncated = text.length > LIMITS.textChars;
  return {
    ...result,
    ok: true,
    words: text.split(/\s+/).filter(Boolean).length,
    truncated,
    preview: text.slice(0, LIMITS.previewChars),
    text: text.slice(0, LIMITS.textChars),
  };
}

async function readPdf(bytes: Uint8Array, base: ReadResult) {
  const { getDocumentProxy, extractText } = await import('unpdf');
  // PDF.js 4.6 (in unpdf 0.12, which runs on Node 20). Scripts inside a PDF are never evaluated.
  const pdf = await getDocumentProxy(new Uint8Array(bytes), { isEvalSupported: false });
  const { totalPages, text } = await extractText(pdf, { mergePages: true });
  return finish({ ...base, kind: 'pdf', pages: totalPages }, text);
}

async function readDocx(bytes: Uint8Array, base: ReadResult) {
  const mammoth = (await import('mammoth')).default;
  const { value } = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
  return finish({ ...base, kind: 'docx' }, value);
}

async function readXlsx(bytes: Uint8Array, base: ReadResult) {
  const ExcelJS = (await import('exceljs')).default;
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(Buffer.from(bytes) as unknown as ArrayBuffer);
  const sheets: string[] = [];
  const lines: string[] = [];
  book.eachSheet((sheet) => {
    sheets.push(sheet.name);
    lines.push(`# ${sheet.name}`);
    sheet.eachRow({ includeEmpty: false }, (row) => {
      const cells = (row.values as unknown[]).slice(1).map((v) => cellText(v));
      lines.push(cells.join('\t'));
    });
  });
  return finish({ ...base, kind: 'xlsx', sheets }, lines.join('\n'));
}

/** A cell as plain text; formulas show their last saved result, never run. */
function cellText(v: unknown): string {
  if (v == null) return '';
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'object') {
    const o = v as { result?: unknown; text?: unknown; richText?: { text: string }[] };
    if (o.richText) return o.richText.map((r) => r.text).join('');
    if (o.text != null) return String(o.text);
    if (o.result != null) return cellText(o.result);
    return '';
  }
  return String(v);
}

/** Reads one file. Never throws: a failure comes back as { ok: false, error }. */
export async function readFile(name: string, bytes: Uint8Array): Promise<ReadResult> {
  const base: ReadResult = { name: cleanName(name), size: bytes.length, ok: false };
  if (bytes.length > LIMITS.fileBytes) return { ...base, error: 'too_big' };
  if (bytes.length === 0) return { ...base, error: 'empty' };

  let kind = sniff(bytes);
  if (kind === 'zip') {
    let entries: { name: string; size: number }[];
    try {
      entries = zipEntries(bytes);
    } catch {
      return { ...base, error: 'unreadable' };
    }
    if (entries.reduce((sum, e) => sum + e.size, 0) > LIMITS.unzippedBytes) return { ...base, error: 'too_big' };
    if (entries.some((e) => /vbaProject\.bin$/i.test(e.name))) return { ...base, error: 'macros' };
    if (entries.some((e) => e.name === 'word/document.xml')) kind = 'docx';
    else if (entries.some((e) => e.name === 'xl/workbook.xml')) kind = 'xlsx';
    else return { ...base, error: 'unsupported' };
  }
  if (!kind) return { ...base, error: 'unsupported' };
  if (kind === 'image') return { ...base, ok: true, kind: 'image' };

  try {
    if (kind === 'text') return finish({ ...base, kind: 'text' }, new TextDecoder('utf-8').decode(bytes));
    if (kind === 'pdf') return await withTimeout(readPdf(bytes, base));
    if (kind === 'docx') return await withTimeout(readDocx(bytes, base));
    return await withTimeout(readXlsx(bytes, base));
  } catch (err) {
    return { ...base, kind, error: err instanceof Error && err.message === 'timeout' ? 'timeout' : 'unreadable' };
  }
}

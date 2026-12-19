export interface StoredMeta {
  name: string;
  type: string;
  size: number;
  created: number;
  expires: number;
}
export const KEEP_DAYS: number;
export function filesDir(): string;
export function filesSecret(): string | null;
export function usedBytes(): number;
export function storeFile(file: { name: string; type: string; bytes: Uint8Array }): { id: string; path: string; expires: number } | null;
export function openFile(id: unknown, e: unknown, k: unknown): { id: string; dir: string; meta: StoredMeta } | null;
export function cleanOldFiles(now?: number): number;
export function startCleaning(): void;

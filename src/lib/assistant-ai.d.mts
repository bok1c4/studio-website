import type { Decision, KEntry } from './assistant-match.mjs';
export const MAX_QUESTION: number;
export const UNKNOWN: string;
export function eligible(decision: Decision, question: string): boolean;
export function notesFor(kb: KEntry[], decision: Decision, question: string): KEntry[];
export function buildPrompt(lang: 'en' | 'sr', question: string, entries: Pick<KEntry, 'q' | 'a'>[]): { system: string; user: string };
export function languageOf(text: string): 'en' | 'sr' | null;
export function guard(raw: unknown, lang: 'en' | 'sr'): string | null;

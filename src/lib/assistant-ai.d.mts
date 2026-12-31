import type { Decision, KEntry } from './assistant-match.mjs';
export const MAX_QUESTION: number;
export const UNKNOWN: string;
export function eligible(decision: Decision, question: string): boolean;
export function notesFor(kb: KEntry[], decision: Decision, question: string): KEntry[];
export const MAX_EARLIER: number;
export function asksAdvice(question: string): boolean;
export function contextFor(kb: KEntry[], history: string[] | undefined): { earlier: string[]; entries: KEntry[] };
export function listsFor(kb: KEntry[]): { pages: KEntry[]; services: KEntry[] };
export function buildPrompt(
  lang: 'en' | 'sr',
  question: string,
  entries: Pick<KEntry, 'q' | 'a'>[],
  more?: { earlier?: string[]; pages?: Pick<KEntry, 'id' | 'q'>[]; services?: Pick<KEntry, 'id' | 'q'>[] },
): { system: string; user: string };
export function splitLink(raw: unknown, ids: Set<string>): { text: string; id: string | null };
export function languageOf(text: string): 'en' | 'sr' | null;
export function guard(raw: unknown, lang: 'en' | 'sr'): string | null;

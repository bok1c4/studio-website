import type { ApprovedSource } from './approved-sources.mjs';
export interface SourcePassage {
  repository: string;
  path: string;
  heading: string;
  text: string;
  firstLine: number;
  lastLine: number;
  commit: string;
  checkedAt: string;
  /** The exact lines at the exact commit. */
  url: string;
}
export interface SourceAnswer {
  matched: boolean;
  results: SourcePassage[];
}
export interface RefreshResult {
  repository: string;
  status: 'updated' | 'new revision' | 'unchanged' | 'removed' | 'failed';
  commit?: string;
  error?: string;
}
export function sourcesFile(): string;
export function passages(markdown: string): { heading: string; body: string; first: number; last: number }[];
export function refreshSources(sources?: ApprovedSource[]): Promise<RefreshResult[]>;
export function searchSources(question: string, repository?: string): SourceAnswer;
export function sourcesStatus(): { documents: number; checkedAt: string | null };
export function keepFresh(): Promise<void>;

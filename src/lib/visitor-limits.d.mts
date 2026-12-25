export function assistantFile(): string;
export type Take = { ok: true; left: number } | { ok: false; reason: 'minute' | 'day'; retryAfter: number };
export function createVisitorLimits(options: { secret: string; file?: string; now?: () => number; perDay?: number; perMinute?: number }): {
  visitorKey(address: string | undefined): string;
  usedToday(address: string | undefined): number;
  take(address: string | undefined): Take;
  refund(address: string | undefined): void;
  questionKey(lang: string, normalizedQuestion: string, version?: string): string;
  cached(questionKey: string): string | null;
  remember(questionKey: string, answer: string): void;
  rows(): { uses: unknown[]; answers: unknown[] };
  close(): void;
};

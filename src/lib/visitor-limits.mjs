// How many AI answers one visitor may get, and a short memory of answers
// already given, for the site assistant.
//
// A visitor is known only by a keyed hash of their address:
//   HMAC-SHA256(ASSISTANT_SECRET, "<UTC day>|<address>")
// The address itself is never written anywhere. The day is part of the hash,
// so the same visitor has a different key every day and the keys of two days
// cannot be linked. Every row carries the time it expires (24 hours) and is
// deleted after that.
//
// File: ASSISTANT_DB (default ./data/assistant.sqlite), outside dist/client.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

const DAY = 24 * 60 * 60 * 1000;
const MINUTE = 60 * 1000;

export const assistantFile = () => path.resolve(process.env.ASSISTANT_DB || 'data/assistant.sqlite');

/**
 * @param {{ secret: string, file?: string, now?: () => number, perDay?: number, perMinute?: number }} options
 *   `file` may be ':memory:' (tests).
 */
export function createVisitorLimits({ secret, file = assistantFile(), now = Date.now, perDay = 10, perMinute = 3 }) {
  if (!secret || secret.length < 16) throw new Error('ASSISTANT_SECRET must be at least 16 characters');
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const db = new Database(file, { timeout: 3000 });
  if (file !== ':memory:') fs.chmodSync(file, 0o600);
  db.exec(`
    CREATE TABLE IF NOT EXISTS uses (visitor TEXT NOT NULL, at INTEGER NOT NULL, expires_at INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS uses_visitor ON uses (visitor, at);
    CREATE TABLE IF NOT EXISTS answers (question TEXT PRIMARY KEY, answer TEXT NOT NULL, expires_at INTEGER NOT NULL);
  `);
  const q = {
    sweepUses: db.prepare('DELETE FROM uses WHERE expires_at <= ?'),
    sweepAnswers: db.prepare('DELETE FROM answers WHERE expires_at <= ?'),
    since: db.prepare('SELECT COUNT(*) AS n, MIN(at) AS first FROM uses WHERE visitor = ? AND at > ?'),
    add: db.prepare('INSERT INTO uses (visitor, at, expires_at) VALUES (?, ?, ?)'),
    drop: db.prepare('DELETE FROM uses WHERE rowid = (SELECT rowid FROM uses WHERE visitor = ? ORDER BY at DESC LIMIT 1)'),
    get: db.prepare('SELECT answer FROM answers WHERE question = ? AND expires_at > ?'),
    put: db.prepare('INSERT OR REPLACE INTO answers (question, answer, expires_at) VALUES (?, ?, ?)'),
  };

  const hmac = (text) => crypto.createHmac('sha256', secret).update(text).digest('hex');
  /** The visitor's key for today. */
  const visitorKey = (address) => hmac(`${Math.floor(now() / DAY)}|${address || 'unknown'}`);

  return {
    visitorKey,
    /** Answers this visitor already got in the last 24 hours. */
    usedToday(address) {
      return q.since.get(visitorKey(address), now() - DAY).n;
    },
    /**
     * Counts one answer for this visitor, unless they are over a limit.
     * @returns {{ ok: true, left: number } | { ok: false, reason: 'minute' | 'day', retryAfter: number }}
     */
    take(address) {
      const t = now();
      q.sweepUses.run(t);
      const key = visitorKey(address);
      const minute = q.since.get(key, t - MINUTE);
      if (minute.n >= perMinute) return { ok: false, reason: 'minute', retryAfter: Math.ceil((minute.first + MINUTE - t) / 1000) };
      const day = q.since.get(key, t - DAY);
      if (day.n >= perDay) return { ok: false, reason: 'day', retryAfter: Math.ceil((day.first + DAY - t) / 1000) };
      q.add.run(key, t, t + DAY);
      return { ok: true, left: perDay - day.n - 1 };
    },
    /** Gives back the last counted answer, when no answer could be made. */
    refund(address) {
      q.drop.run(visitorKey(address));
    },
    /** The key under which an answer is remembered: the question is hashed too, never stored as text. */
    questionKey: (lang, normalizedQuestion, version = '') => hmac(`q|${version}|${lang}|${normalizedQuestion}`),
    cached(questionKey) {
      return q.get.get(questionKey, now())?.answer ?? null;
    },
    remember(questionKey, answer) {
      const t = now();
      q.sweepAnswers.run(t);
      q.put.run(questionKey, answer, t + DAY);
    },
    /** Tests only. */
    rows: () => ({ uses: db.prepare('SELECT * FROM uses').all(), answers: db.prepare('SELECT * FROM answers').all() }),
    close: () => db.close(),
  };
}

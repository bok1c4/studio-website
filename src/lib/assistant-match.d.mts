/** One entry of /<lang>/knowledge.json. */
export interface KEntry {
  id: string;
  kind: 'answer' | 'service' | 'faq' | 'demo' | 'team' | 'source' | 'page';
  q: string;
  a: string;
  words: string;
  url?: string;
  price?: string;
  /** A public repository the server can quote from (/api/sources/). */
  repository?: string;
  /** An emergency: the assistant offers the urgent request next to the answer. */
  urgent?: true;
}
export type SmallTalk = 'hello' | 'thanks' | 'bye' | 'howareyou' | 'ok';
export type Decision =
  | { kind: 'small'; id: SmallTalk }
  | { kind: 'offer' }
  | { kind: 'human' }
  | { kind: 'entry'; entry: KEntry; related: KEntry[] }
  | { kind: 'project'; entry: KEntry }
  | { kind: 'page'; entry: KEntry }
  | { kind: 'unsure'; entries: KEntry[]; docs: boolean };

export function norm(text: string): string;
export function tokenize(text: string): string[];
export function score(entry: KEntry, tokens: string[]): number;
export function names(entry: KEntry, question: string): boolean;
export function decide(kb: KEntry[], question: string): Decision;
export function asksPrice(question: string): boolean;

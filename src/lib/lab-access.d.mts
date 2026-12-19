export interface LabPayload {
  id: string;
  label: string;
  exp: number;
  quota: number;
}
export function secret(): string | null;
export function createToken(opts: { label: string; days: number; quota: number }, key?: string | null): { token: string; payload: LabPayload };
export function verifyToken(token: unknown, key?: string | null): LabPayload | null;
export function readUsage(): Record<string, { label?: string; used: number; last?: string; revoked?: boolean }> | null;
export function remaining(payload: LabPayload): number | null;
export function recordUse(payload: LabPayload): void;
export function refundUse(payload: LabPayload): void;
export function revoke(id: string): void;
export function saveConcept(payload: LabPayload, entry: { lang: string; brief: string; answers?: Record<string, string>; concept: unknown }): void;
export function readConcepts(id: string): { label: string; concepts: { at: string; lang: string; brief: string; answers?: Record<string, string>; concept: unknown }[] } | null;

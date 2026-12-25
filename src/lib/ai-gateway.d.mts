export interface AiProvider {
  name: string;
  baseUrl: string;
  model: string;
  key: string;
  daily: number;
}
export class GatewayError extends Error {
  code: 'not_configured' | 'unavailable';
  constructor(code: 'not_configured' | 'unavailable');
}
export function providersFromEnv(env?: Record<string, string | undefined>): AiProvider[];
export function createGateway(options: { providers: AiProvider[]; fetch?: typeof fetch; now?: () => number; timeoutMs?: number }): {
  configured(): boolean;
  left(): number;
  complete(request: { system: string; user: string; maxTokens?: number }): Promise<{ text: string; provider: string }>;
};

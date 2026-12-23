export function signedUrl(o: {
  host: string;
  path: string;
  region: string;
  accessKey: string;
  secretKey: string;
  method: string;
  query?: Record<string, string>;
  headers?: Record<string, string>;
  seconds: number;
  now?: Date;
}): string;

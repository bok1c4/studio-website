/**
 * Loads .env from the project folder into process.env for variables that are
 * not set already (same rule as src/lib/lab-access.mjs). Secrets live only in
 * .env on the server or in the service's environment, never in the code.
 */
import fs from 'node:fs';

if (fs.existsSync('.env')) {
  for (const line of fs.readFileSync('.env', 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

export const env = (name: string) => process.env[name]?.trim() || undefined;

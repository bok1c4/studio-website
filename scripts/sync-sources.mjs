// Refreshes the assistant's copy of approved GitHub documents (src/lib/sources.mjs).
// The server does the same by itself; this is for a first run or a check by hand.
import { refreshSources, sourcesFile } from '../src/lib/sources.mjs';

const report = await refreshSources();
for (const r of report) console.log(`${r.repository}: ${r.status}${r.commit ? ` at ${r.commit.slice(0, 7)}` : ''}${r.error ? ` (${r.error})` : ''}`);
console.log(sourcesFile());
if (report.some((r) => r.status === 'failed')) process.exit(1);

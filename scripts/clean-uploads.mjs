// Deletes stored upload files older than 30 days (see src/lib/stored-files.mjs).
// The server also cleans on start and every 6 hours; this is for cron, e.g.
//   0 4 * * *  cd /srv/website && node scripts/clean-uploads.mjs
import { cleanOldFiles, filesDir } from '../src/lib/stored-files.mjs';

const removed = cleanOldFiles();
console.log(`${removed} old file(s) removed from ${filesDir()}`);

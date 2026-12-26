// A port for a test server: free right now, and one that fetch will talk to.
//
// The test scripts used to take any random port in their range. Two things made
// that fail now and then: fetch refuses some ports outright ("bad port", the
// list in the Fetch standard: 5060, 5061 and 6000 are inside our ranges), and a
// port may already be in use on the machine (a dev server on 5173, say).
import net from 'node:net';

/** Ports the Fetch standard blocks (https://fetch.spec.whatwg.org/#port-blocking). */
export const REFUSED_BY_FETCH = new Set([
  1, 7, 9, 11, 13, 15, 17, 19, 20, 21, 22, 23, 25, 37, 42, 43, 53, 69, 77, 79, 87, 95, 101, 102, 103, 104, 109, 110, 111,
  113, 115, 117, 119, 123, 135, 137, 139, 143, 161, 179, 389, 427, 465, 512, 513, 514, 515, 526, 530, 531, 532, 540, 548,
  554, 556, 563, 587, 601, 636, 989, 990, 993, 995, 1719, 1720, 1723, 2049, 3659, 4045, 4190, 5060, 5061, 6000, 6566,
  6665, 6666, 6667, 6668, 6669, 6679, 6697, 10080,
]);

/** True when nothing is listening on the port. */
function isFree(port, host) {
  return new Promise((resolve) => {
    const probe = net.createServer();
    probe.once('error', () => resolve(false));
    probe.listen(port, host, () => probe.close(() => resolve(true)));
  });
}

/**
 * A random usable port in [from, from + count), as a string for process.env.PORT.
 * @param {number} from
 * @param {number} count
 */
export async function freePort(from, count, host = '127.0.0.1') {
  for (let tries = 0; tries < 200; tries += 1) {
    const port = from + Math.floor(Math.random() * count);
    if (REFUSED_BY_FETCH.has(port)) continue;
    if (await isFree(port, host)) return String(port);
  }
  throw new Error(`no free port between ${from} and ${from + count - 1}`);
}

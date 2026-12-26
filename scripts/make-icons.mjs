// Makes the raster icons from public/favicon.svg. Run after the SVG changes: node scripts/make-icons.mjs
//
//   favicon.ico           32 and 48 px, for browsers and crawlers that ask for /favicon.ico
//   favicon-48.png        Google shows a site icon only in a multiple of 48 px
//   icon-192.png          Android home screen
//   icon-512.png          the logo in the structured data (src/lib/schema.ts)
//   apple-touch-icon.png  180 px with square corners: iOS rounds the icon itself and fills see-through corners with black
import fs from 'node:fs';
import sharp from 'sharp';

const svg = fs.readFileSync('public/favicon.svg', 'utf8');
const square = svg.replace(' rx="7"', '');
if (square === svg) throw new Error('favicon.svg no longer has the rounded background this script expects');
const png = (source, size) => sharp(Buffer.from(source), { density: 72 * (size / 32) * 4 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

for (const [file, source, size] of [['favicon-48.png', svg, 48], ['icon-192.png', svg, 192], ['icon-512.png', svg, 512], ['apple-touch-icon.png', square, 180]]) {
  fs.writeFileSync(`public/${file}`, await png(source, size));
}

// An .ico file is a small table followed by the pictures; a picture may be a whole PNG file.
const pictures = await Promise.all([32, 48].map(async (size) => ({ size, data: await png(svg, size) })));
const head = Buffer.alloc(6 + 16 * pictures.length);
head.writeUInt16LE(1, 2); // 1 = icon
head.writeUInt16LE(pictures.length, 4);
let at = head.length;
pictures.forEach(({ size, data }, i) => {
  const entry = 6 + 16 * i;
  head.writeUInt8(size, entry); // width
  head.writeUInt8(size, entry + 1); // height
  head.writeUInt16LE(1, entry + 4); // colour planes
  head.writeUInt16LE(32, entry + 6); // bits per pixel
  head.writeUInt32LE(data.length, entry + 8);
  head.writeUInt32LE(at, entry + 12);
  at += data.length;
});
fs.writeFileSync('public/favicon.ico', Buffer.concat([head, ...pictures.map((p) => p.data)]));
console.log('icons written to public/');

// Tells Bing and the other IndexNow search engines (Yandex, Seznam, Naver) which pages exist, so they read them
// without waiting to find the site themselves. DuckDuckGo shows Bing's results, so this is how the site gets there.
//
//   node scripts/indexnow.mjs            send every page of the live sitemap
//   node scripts/indexnow.mjs --dry-run  only print what would be sent
//
// Run it after a deploy that adds pages or changes their text. The proof that the site is ours is the file
// public/<name>.txt whose content is its own name: the search engine fetches it from the site. It is public
// by design and proves nothing else, so it is not a secret and lives in the repository.
import fs from 'node:fs';

const SITE = 'https://kibnet.rs';
const proof = fs.readdirSync('public').map((f) => f.match(/^([a-f0-9]{32})\.txt$/)?.[1]).filter(Boolean)
  .filter((name) => fs.readFileSync(`public/${name}.txt`, 'utf8') === name);
if (proof.length !== 1) throw new Error(`expected one proof file in public/, found ${proof.length}`);
const [name] = proof;

const live = await fetch(`${SITE}/${name}.txt`);
if (!live.ok || (await live.text()).trim() !== name) throw new Error(`${SITE}/${name}.txt is not live yet: deploy first`);

const index = await (await fetch(`${SITE}/sitemap-index.xml`)).text();
const urls = [];
for (const [, map] of index.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const xml = await (await fetch(map)).text();
  for (const [, url] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) urls.push(url);
}
if (urls.length === 0) throw new Error('the live sitemap lists no pages');
console.log(`${urls.length} pages in the live sitemap`);
if (process.argv.includes('--dry-run')) { console.log(urls.slice(0, 5).join('\n')); process.exit(0); }

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: name, keyLocation: `${SITE}/${name}.txt`, urlList: urls }),
});
// 200 = accepted, 202 = accepted, the proof file is checked later.
console.log(`IndexNow answered ${res.status} ${res.statusText}`);
if (res.status !== 200 && res.status !== 202) process.exit(1);

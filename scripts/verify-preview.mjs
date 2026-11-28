import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const origin = 'http://localhost:1315';
const pending = ['/en/'];
const seen = new Set();
const assets = new Set();
while (pending.length) {
 const route = pending.shift();
 if (seen.has(route)) continue;
 seen.add(route);
 const response = await fetch(origin + route);
 assert.equal(response.status,200,route);
 const html = await response.text();
 assert(!html.includes('Nguyễn Văn A'), 'Old sample identity remains');
 assert(!html.includes('google-analytics.com'), 'Old analytics remains');
 for (const m of html.matchAll(/(?:href|src)=(?:"([^"]+)"|'([^']+)'|([^\s>]+))/g)) {
  const url = new URL((m[1] ?? m[2] ?? m[3]).replaceAll('&amp;','&'), origin + route);
  if (url.origin !== origin || url.pathname === '/') continue;
  if (url.pathname.startsWith('/en/') && url.pathname.endsWith('/')) pending.push(url.pathname);
  else assets.add(url.pathname);
 }
 if (/week[1-3]\/$/.test(route)) {
  assert(html.includes('goals'),route);
  assert(html.includes('<table>'),route);
  assert(html.includes('Results achieved'),route);
 }
}
for (const resource of assets) {
 const response = await fetch(origin + resource);
 assert.equal(response.status,200,resource);
}
const searchResponse = await fetch(origin + '/en/index.json');
assert.equal(searchResponse.status,200);
assert(seen.size >= 30, `Expected at least 30 linked pages, found ${seen.size}`);
const index = await searchResponse.json();
assert(index.some(x=>x.title==='Worklog Week 3'));
const context = vm.createContext({});
vm.runInContext(fs.readFileSync('themes/hugo-theme-learn/static/js/lunr.min.js','utf8'),context);
const lunr = context.lunr;
const search = lunr(function(){this.ref('uri');this.field('title');this.field('content');this.pipeline.remove(lunr.stemmer);this.searchPipeline.remove(lunr.stemmer);index.forEach(x=>this.add(x));});
assert(search.search('NAT').some(x=>x.ref.includes('week2')));
assert(search.search('MariaDB').some(x=>x.ref.includes('week3')));
console.log(`PASS: ${seen.size} pages, ${assets.size} linked assets, search index and NAT/MariaDB queries.`);

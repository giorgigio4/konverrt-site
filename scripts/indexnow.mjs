#!/usr/bin/env node
// Ping IndexNow (Bing, Yandex, Seznam...) with every URL in the live sitemap. Free, no account needed.
// Run after each production deploy: node scripts/indexnow.mjs
// The key file public/<KEY>.txt proves we own the host.
const KEY = 'ac630bca2ca7e39c58056f9ef8666719';
const HOST = 'konverrt.com';

const idx = await (await fetch(`https://${HOST}/sitemap-index.xml`)).text();
const maps = [...idx.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const urls = [];
for (const m of maps) urls.push(...[...(await (await fetch(m)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => x[1]));

const keyRes = await fetch(`https://${HOST}/${KEY}.txt`);
if (!keyRes.ok || (await keyRes.text()).trim() !== KEY) { console.error('key file not live - deploy first'); process.exit(1); }

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urls.length} URLs`);
if (![200, 202].includes(res.status)) { console.log(await res.text()); process.exit(1); }

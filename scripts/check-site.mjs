#!/usr/bin/env node
// Build gate: the unslop hard rules plus copy rules. Runs on dist/ after astro build. Exit 1 on any hit.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk('dist').filter((f) => f.endsWith('.html'));
const rules = [
  [/text-transform:\s*uppercase|\buppercase\b/, 'uppercase text'],
  [/font-weight:\s*(7|8|9)00|\bfont-(bold|extrabold|black)\b/, 'font weight above 600'],
  [/animate-(pulse|ping|spin|bounce)|animation-iteration-count:\s*infinite/, 'infinite animation'],
  [/transition-all|transition:\s*all\b/, 'transition-all'],
  [/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u, 'emoji'],
  [/bg-clip-text|text-transparent|radial-gradient|(?<!mask-image:\s)(?<!-webkit-mask-image:\s)(?<!repeating-)linear-gradient/, 'gradient'],
  [/\u2014/, 'em dash'],
  [/font-style:\s*italic|\bitalic\b/, 'italic'],
  // Exception (Gio 2026-12-14): .size-note under case-study quotes uses `font-style: italic` (in global.css, not in page HTML) so the size caveat stands out.
  [/rounded-full/, 'rounded-full'],
];
let bad = 0;
for (const f of files) {
  const body = readFileSync(f, 'utf8');
  // only inspect visible text for ! and em dash; whole file for the rest
  const text = f.endsWith('.html') ? body.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ') : body;
  if (f.endsWith('.html') && /!(?![=\[])/.test(text.replace(/<!--[\s\S]*?-->/g, ''))) { console.log(`${f}: exclamation mark in copy`); bad++; }
  for (const [re, name] of rules) {
    const hay = name === 'em dash' || name === 'emoji' ? text : body;
    if (re.test(hay)) { console.log(`${f}: ${name}`); bad++; }
  }
}
// Brand personality rules: the second colour stays rare, one hand-drawn underline per heading.
for (const f of files) {
  const body = readFileSync(f, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');
  const marks = (body.match(/\b(mark-u|stamp|text-mark|decoration-mark|airmail)\b/g) || []).length;
  if (marks > 6) { console.log(`${f}: second brand colour used ${marks}x (max 6)`); bad++; }
  for (const h of body.match(/<h[1-3][\s\S]*?<\/h[1-3]>/g) || []) {
    if ((h.match(/mark-u/g) || []).length > 1) { console.log(`${f}: heading with more than one underline`); bad++; }
  }
}
// every public number must exist in the claims whitelist
const claims = ['50+', '350+', '1,000+', '$700M+', '$350', '$700'];
const home = readFileSync('dist/index.html', 'utf8');
for (const c of claims) if (!home.includes(c) && !readFileSync('dist/pricing/index.html', 'utf8').includes(c)) { console.log(`claim missing from home/pricing: ${c}`); bad++; }
// blog posts: one h1, BlogPosting schema, no unfilled placeholders
for (const f of files.filter((p) => /dist\/blog\/[^/]+\/index\.html$/.test(p))) {
  const body = readFileSync(f, 'utf8');
  if ((body.match(/<h1[\s>]/g) || []).length !== 1) { console.log(`${f}: blog post needs exactly one h1`); bad++; }
  if (!body.includes('"@type":"BlogPosting"')) { console.log(`${f}: missing BlogPosting schema`); bad++; }
  if (/\[NEEDS|\{\{|\bTODO\b/.test(body.replace(/<script[\s\S]*?<\/script>/g, ''))) { console.log(`${f}: unfilled placeholder`); bad++; }
}
// case-study pages: one h1, no unfilled placeholders, no Gamma leftovers
for (const f of files.filter((p) => /dist\/results\/[^/]+\/index\.html$/.test(p))) {
  const body = readFileSync(f, 'utf8');
  const visible = body.replace(/<script[\s\S]*?<\/script>/g, '');
  if ((body.match(/<h1[\s>]/g) || []).length !== 1) { console.log(`${f}: case study needs exactly one h1`); bad++; }
  if (/\[NEEDS|\{\{|\bTODO\b|gamma\.app|Made with Gamma/.test(visible)) { console.log(`${f}: placeholder or Gamma leftover`); bad++; }
}
console.log(bad ? `FAILED: ${bad} hit(s) across ${files.length} files` : `ok: ${files.length} files clean`);
process.exit(bad ? 1 : 0);

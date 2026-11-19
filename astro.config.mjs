// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';

// lastmod = date of the last git commit that touched the page's source (Bing uses it to pick what to recrawl).
const gitDate = (paths) => {
  const files = paths.filter((p) => existsSync(p));
  if (!files.length) return undefined;
  try {
    const out = execSync(`git log -1 --format=%cI -- ${files.map((f) => `"${f}"`).join(' ')}`, { encoding: 'utf8' }).trim();
    return out || undefined;
  } catch { return undefined; }
};
const sourcesFor = (url) => {
  const p = new URL(url).pathname.replace(/^\/|\/$/g, '');
  if (!p) return ['src/pages/index.astro'];
  const [a, b] = p.split('/');
  if (a === 'blog' && b) return [`src/content/blog/${b}.md`];
  if (a === 'compare' && b) return ['src/pages/compare/[slug].astro', 'src/data/compare.ts'];
  return [`src/pages/${p}.astro`, `src/pages/${p}/index.astro`];
};

export default defineConfig({
  site: 'https://konverrt.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  vite: { plugins: [tailwindcss()] },
  integrations: [sitemap({
    filter: (page) => !page.includes('/apply/thanks/'),
    serialize: (item) => {
      const lastmod = gitDate(sourcesFor(item.url));
      return lastmod ? { ...item, lastmod } : item;
    },
  })],
});

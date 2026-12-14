import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().max(70),
    description: z.string().min(70).max(160),
    kind: z.enum(['guide', 'post']).default('post'),
    pubDate: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tldr: z.string().min(120).max(600),          // the paragraph an AI can quote
    cover: z.string().startsWith('/blog/'),        // e.g. /blog/off-market-seller-channels/cover.webp
    coverAlt: z.string().min(10),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    sources: z.array(z.object({ label: z.string(), url: z.string().url().optional() })).default([]),
    draft: z.boolean().default(false),
    related: z.array(z.string()).default([]),       // slugs of sibling/hub posts, rendered as "Keep reading"
    service: z.enum(['ma-advisors', 'pe-firms']).optional(), // the one service page this post links to
  }),
});
// One markdown file per case study. Frontmatter = the Results card + the page header.
// legacy: true = the page is a hand-built .astro file (midwest, new-york); the entry only feeds the card.
const PAGE_FIELDS = ['title', 'description', 'h1', 'crumb', 'subtitle', 'lede', 'cover', 'coverAlt'] as const;
const cases = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cases' }),
  schema: z.object({
    legacy: z.boolean().default(false),
    draft: z.boolean().default(false),
    order: z.number(),                                   // card order on /results/, ascending
    side: z.enum(['sell', 'buy']),
    label: z.string(),                                   // "Buy-side · Logistics" - industry at most for Werner
    card: z.object({
      title: z.string(),
      blurb: z.string(),
      bullets: z.array(z.object({ n: z.string(), text: z.string() })).min(3).max(4),
      thumb: z.string().startsWith('/case/'),
      thumbHeight: z.number().default(540),             // thumbs are 960 wide
    }),
    title: z.string().max(70).optional(),
    description: z.string().min(70).max(160).optional(),
    h1: z.string().optional(),
    crumb: z.string().optional(),                        // last breadcrumb segment
    subtitle: z.string().optional(),
    lede: z.string().optional(),
    note: z.string().optional(),                         // e.g. the NDA line
    stats: z.array(z.object({ value: z.string(), label: z.string() })).max(4).default([]),
    cover: z.string().startsWith('/case/').optional(),
    coverAlt: z.string().min(10).optional(),
    coverHeight: z.number().default(900),                // cover is 1600 wide; height = its real aspect
    coverCaption: z.string().optional(),                 // shown under the top image (e.g. how to read a dashboard)
    calendly: z.string().optional(),                     // blurb for the closing Calendly card
    pubDate: z.coerce.date().optional(),
    youtubeId: z.string().optional(),                    // client interview, same facade as the Midwest page
    youtubeTitle: z.string().optional(),
    youtubePoster: z.string().startsWith('/case/').optional(),
  }).superRefine((d, ctx) => {
    if (d.legacy) return;
    for (const k of PAGE_FIELDS) if (!d[k]) ctx.addIssue({ code: 'custom', path: [k], message: `${k} is required unless legacy: true` });
  }),
});
export const collections = { blog, cases };

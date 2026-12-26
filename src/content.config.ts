import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Writing. The title says what the piece covers, so a reader knows what they'll get before opening it;
// the dek adds the argument (and shouldn't repeat the title).
// specimen: a live demo shown inside the piece (sparkle | agent | system).
// published: set it (YYYY-MM-DD) when the piece is out. Until then it's a draft: listed on the
// home page, but noindex and left out of the sitemap, feed and llms.txt. updated: last real edit.
// keywords: a few search phrases the piece answers (JSON-LD + meta).
// glance: [label, fact] pairs shown under the dek in the text column (what I built, my part, team, time); links: [label, href]
// pairs shown under them. Facts only, taken from the piece; never a summary of it. figure: [number, what it counts], the one
// figure from the piece that heads the box (optional; without it the box opens with its first fact).
// stage: essay (a full piece) or note (a short one, 150-300 words) are listed; idea (no body yet) builds
// its page for the preview but is left off every list until it's written.
const writing = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    dek: z.string(),
    lens: z.string(),
    status: z.string().default('Drafting'),
    stage: z.enum(['essay', 'note', 'idea']).default('idea'),
    order: z.number(),
    tldr: z.string().optional(),
    project: z.string().optional(),
    specimen: z.enum(['sparkle', 'agent', 'system']).optional(),
    published: z.coerce.date().optional(),
    updated: z.coerce.date().optional(),
    keywords: z.array(z.string()).default([]),
    glance: z.array(z.tuple([z.string(), z.string()])).optional(),
    links: z.array(z.tuple([z.string(), z.string()])).optional(),
    figure: z.tuple([z.string(), z.string()]).optional(),
    lead: z.string().optional(), // the picture that opens the page (an image path in the piece); else its first picture
  }),
});

// The Korean version of each piece (/ko/writing/<slug>/): same file name as the English one, words only.
// Order, project, specimen and dates come from the English file. A piece with no Korean file shows in English.
const writingKo = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writing-ko' }),
  schema: z.object({
    title: z.string(),
    dek: z.string(),
    lens: z.string(),
    status: z.string().default('초고'),
    tldr: z.string().optional(),
    keywords: z.array(z.string()).default([]),
    glance: z.array(z.tuple([z.string(), z.string()])).optional(),
    links: z.array(z.tuple([z.string(), z.string()])).optional(),
    figure: z.tuple([z.string(), z.string()]).optional(),
    lead: z.string().optional(), // only where the Korean piece opens with another file than the English one
  }),
});

export const collections = { writing, writingKo };

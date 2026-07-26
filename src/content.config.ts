import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * The handbook itself. One file per page, ordered by `order`, grouped by
 * `ordinal`. Sidebar, landing grid, search index and pager are all derived
 * from this collection, so adding a page means adding a file and nothing else.
 */
const docs = defineCollection({
  loader: glob({ base: './src/content/docs', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    /** Page title, used as the h1 and in navigation. */
    title: z.string(),
    /** Standfirst under the title, and the meta description. */
    description: z.string(),
    /** Small label above the title, for example "Module 03". */
    eyebrow: z.string(),
    /** Group key. "00" is the getting started group, "01" and up are modules. */
    ordinal: z.string().regex(/^\d{2}$/),
    /** Sort key across the whole handbook. */
    order: z.number().int(),
    /** Shorter blurb for the landing page card. Falls back to description. */
    summary: z.string().optional(),
    /** Estimated reading time in minutes. */
    readingTime: z.number().int().positive().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { docs };

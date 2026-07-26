import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    /* Optional SERP title. Headlines run long by design here — several exceed
       60 chars and truncate in results. The on-page H1 still uses `title`. */
    seoTitle: z.string().optional(),
    description: z.string(),
    date: z.coerce.date(),
    /* Answer engines weight freshness, so a substantive edit should bump this. */
    updated: z.coerce.date().optional(),
    category: z.enum(['AI Search', 'Market', 'Pipeline', 'Operations']),
    readTime: z.string(),
    featured: z.boolean().default(false),
  }),
});

export const collections = { blog };

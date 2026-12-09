import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    /** One or two sentences, used in lists, meta description and link previews. */
    summary: z.string(),
    tags: z.array(z.string()).optional(),
    /** Drafts show in `npm run dev` but never on the live site. */
    draft: z.boolean().default(false),
    /** The news articles this post discusses. */
    sources: z.array(z.object({ title: z.string(), url: z.url() })).optional(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    tech: z.array(z.string()).min(1),
    year: z.number().int(),
    repo: z.url().optional(),
    demo: z.url().optional(),
    /** Featured projects appear on the home page (max 4). */
    featured: z.boolean().default(false),
    /** Manual sort among featured projects; lower comes first. */
    order: z.number().optional(),
  }),
});

export const collections = { posts, projects };

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    year: z.number(),
    status: z.enum(['active', 'shipped', 'archived', 'experiment']),
    category: z.enum(['web', 'tool', 'design', 'ai', 'experiment']),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    role: z.string(),
    stack: z.array(z.string()).default([]),
    demoUrl: z.string().optional(),
    repoUrl: z.string().optional(),
    relatedPosts: z.array(z.string()).default([]),
    coverStyle: z
      .enum(['paper-grid', 'ink-wave', 'dot-matrix', 'archival-lines'])
      .default('paper-grid'),
    coverImage: z.string().optional(),
    order: z.number().optional(),
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    readingTime: z.number().optional(),
    relatedProject: z.string().optional(),
  }),
});

export const collections = { projects, writing };

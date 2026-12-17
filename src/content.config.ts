import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      slug: z.string(),
      tagline: z.string(),
      domain: z.enum([
        'software',
        'web',
        'desktop',
        'ai-ml',
        'data-science',
        'experimental',
      ]),
      domainLabel: z.string(),
      status: z.enum(['production', 'beta', 'research', 'concept']),
      featured: z.boolean().default(true),
      order: z.number().int().positive(),
      year: z.string(),
      summary: z.string(),
      highlights: z.array(z.string()).min(1),
      stack: z.array(z.string()).min(1),
      visual: image(),
      visualAlt: z.string(),
      accent: z.string(),
      isPlaceholder: z.boolean().default(true),
      links: z
        .object({
          live: z.url().optional(),
          github: z.url().optional(),
          docs: z.url().optional(),
        })
        .optional(),
    }),
});

const capabilities = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/capabilities' }),
  schema: z.object({
    pillar: z.string(),
    order: z.number().int().positive(),
    summary: z.string(),
    domains: z.array(z.string()).min(1),
    technologies: z.array(z.string()).min(1),
  }),
});

export const collections = { projects, capabilities };

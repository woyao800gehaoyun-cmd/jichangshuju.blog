import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    slug: z.string().optional(),
    category: z.enum([
      'pillar',
      'routes',
      'ip',
      'protocols',
      'windows',
      'mac',
      'android',
      'ios',
      'linux',
      'guides',
      'reviews',
    ]),
    categoryLabel: z.string(),
    primaryKeyword: z.string(),
    secondaryKeywords: z.array(z.string()).default([]),
    archiveCode: z.string(),
    publishedAt: z.string(),
    updatedAt: z.string(),
    readingMinutes: z.number().optional(),
    answerFirst: z.string(),
    featured: z.boolean().default(false),
    brandSlug: z.string().optional(),
    relatedSlugs: z.array(z.string()).default([]),
    faqs: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
        })
      )
      .default([]),
    howToSteps: z
      .array(
        z.object({
          name: z.string(),
          text: z.string(),
        })
      )
      .optional(),
    sources: z.array(z.string()).default([]),
  }),
});

export const collections = { articles };

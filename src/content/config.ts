import { defineCollection, z } from 'astro:content';

const docsCollection = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    icon: z.string().optional(),
    order: z.number().optional(),
  }).passthrough(),
});

export const collections = {
  guide: docsCollection,
  recipes: docsCollection,
  platform: docsCollection,
  configuration: docsCollection,
  practice: docsCollection,
  reference: docsCollection,
  community: docsCollection,
};

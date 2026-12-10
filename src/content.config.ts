import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Translated collections are stored as <collection>/<lang>/<slug>.md
// (Sveltia CMS "multiple_folders" structure). A missing language falls back to French.

const pages = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    // Set by the CMS when a translation is still an unchecked draft.
    draft_translation: z.boolean().optional(),
  }),
});

const news = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string().optional(),
    image: z.string().optional(),
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/events' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    end_date: z.coerce.date().optional(),
    time: z.string().optional(),
    place: z.string().optional(),
    address: z.string().optional(),
    gallery: z.string().optional(),
  }),
});

// Ads stay in the seller's language: one file each, not translated.
const ads = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/ads' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    expires: z.coerce.date().optional(),
    price: z.string().optional(),
    seller: z.string().optional(),
    phone: z.string().optional(),
    language: z.enum(['fr', 'lb', 'de', 'en', 'nl']).default('fr'),
    images: z.array(z.string()).default([]),
    sold: z.boolean().default(false),
  }),
});

const shop = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/shop' }),
  schema: z.object({
    name: z.string(),
    price: z.number().optional(),
    description: z.string().optional(),
    image: z.string().optional(),
    order: z.number().default(100),
    available: z.boolean().default(true),
  }),
});

const gallery = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/gallery' }),
  schema: z.object({
    title: z.string(),
    year: z.number(),
    date: z.coerce.date().optional(),
    description: z.string().optional(),
    cover: z.string(),
    photos: z.array(z.string()),
  }),
});

export const collections = { pages, news, events, ads, shop, gallery };

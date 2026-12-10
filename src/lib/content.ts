import { getCollection, type CollectionEntry } from 'astro:content';
import { defaultLocale, type Locale } from '../i18n/ui';

type Translated = 'pages' | 'news' | 'events';

/** Splits an entry id like "fr/home" into its language and slug. */
export function splitId(id: string): { lang: string; slug: string } {
  const [lang, ...rest] = id.split('/');
  return { lang, slug: rest.join('/') };
}

/**
 * All entries of a translated collection in one language.
 * Entries that only exist in French are returned in French with `fallback: true`.
 */
export async function getLocalized<C extends Translated>(
  collection: C,
  lang: Locale,
): Promise<Array<{ entry: CollectionEntry<C>; slug: string; fallback: boolean }>> {
  const all = (await getCollection(collection)) as CollectionEntry<C>[];
  const bySlug = new Map<string, { entry: CollectionEntry<C>; slug: string; fallback: boolean }>();
  for (const entry of all) {
    const { lang: l, slug } = splitId(entry.id);
    if (l === lang) bySlug.set(slug, { entry, slug, fallback: false });
  }
  for (const entry of all) {
    const { lang: l, slug } = splitId(entry.id);
    if (l === defaultLocale && !bySlug.has(slug)) bySlug.set(slug, { entry, slug, fallback: lang !== defaultLocale });
  }
  return [...bySlug.values()];
}

export async function getPage(lang: Locale, slug: string) {
  const list = await getLocalized('pages', lang);
  const found = list.find((p) => p.slug === slug);
  if (!found) throw new Error(`Missing page "${slug}" (add src/content/pages/fr/${slug}.md)`);
  return found;
}

/** Start of today in Luxembourg, so events stay "upcoming" all day. */
export function today(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

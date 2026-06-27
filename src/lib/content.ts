import { getCollection } from 'astro:content';

export interface DocEntry {
  slug: string;
  title: string;
  description?: string;
}

export async function getCollectionWithTitles(collection: string): Promise<DocEntry[]> {
  const entries = await getCollection(collection as any);
  const withTitles = await Promise.all(
    entries.map(async (entry) => {
      const { headings } = await entry.render();
      const h1 = headings.find((h) => h.depth === 1);
      const title =
        entry.data.title ||
        h1?.text ||
        entry.slug
          .split('/')
          .pop()
          ?.replace(/-/g, ' ')
          .replace(/^\w/, (c) => c.toUpperCase()) ||
        entry.slug;
      return {
        slug: entry.slug,
        title,
        description: entry.data.description,
      };
    })
  );
  return withTitles.sort((a, b) => a.slug.localeCompare(b.slug, 'zh-CN'));
}

export function getPrevNext(
  entries: DocEntry[],
  currentSlug: string
): { prev: DocEntry | null; next: DocEntry | null } {
  const currentIndex = entries.findIndex((e) => e.slug === currentSlug);
  return {
    prev: currentIndex > 0 ? entries[currentIndex - 1] : null,
    next: currentIndex >= 0 && currentIndex < entries.length - 1 ? entries[currentIndex + 1] : null,
  };
}

export function getPageTitle(entry: any, headings: { depth: number; text: string }[]): string {
  if (entry.data.title) return entry.data.title;
  const h1 = headings.find((h) => h.depth === 1);
  if (h1) return h1.text;
  // Fallback: slug to title
  return entry.slug
    .split('/')
    .pop()
    ?.replace(/-/g, ' ')
    .replace(/^\w/, (c: string) => c.toUpperCase()) || entry.slug;
}

export function formatDate(date?: Date | string): string {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

// Pure sorting/filtering helpers. No Astro runtime imports, so they unit-test
// with plain objects. See ./collections.ts for the astro:content wrappers.

type Dated = { data: { date: Date; draft: boolean } };
type HasYear = { data: { year: number } };
type Featurable = { data: { featured: boolean; order?: number; year: number } };

/** Posts newest first, with drafts removed unless `includeDrafts`. */
export function visiblePosts<T extends Dated>(posts: T[], includeDrafts: boolean): T[] {
  return posts
    .filter((p) => includeDrafts || !p.data.draft)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** Projects newest year first. */
export function sortProjects<T extends HasYear>(projects: T[]): T[] {
  return [...projects].sort((a, b) => b.data.year - a.data.year);
}

/**
 * Featured projects: explicit `order` ascending first, then projects without
 * an order by year descending, capped at `limit`.
 */
export function featuredProjects<T extends Featurable>(projects: T[], limit = 4): T[] {
  return projects
    .filter((p) => p.data.featured)
    .sort((a, b) => {
      const ao = a.data.order ?? Infinity;
      const bo = b.data.order ?? Infinity;
      if (ao !== bo) return ao - bo;
      return b.data.year - a.data.year;
    })
    .slice(0, limit);
}

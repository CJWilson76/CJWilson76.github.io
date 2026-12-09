import { describe, expect, it } from 'vitest';
import { featuredProjects, sortProjects, visiblePosts } from './content';

const post = (id: string, date: string, draft = false) => ({
  id,
  data: { date: new Date(date), draft },
});

const project = (
  id: string,
  year: number,
  featured = true,
  order?: number,
) => ({ id, data: { year, featured, order } });

const ids = (xs: { id: string }[]) => xs.map((x) => x.id);

describe('visiblePosts', () => {
  const posts = [
    post('old', '2025-06-10'),
    post('draft', '2026-12-05', true),
    post('newest', '2026-12-02'),
    post('middle', '2026-11-01'),
  ];

  it('excludes drafts when includeDrafts is false', () => {
    expect(ids(visiblePosts(posts, false))).not.toContain('draft');
  });

  it('includes drafts when includeDrafts is true', () => {
    expect(ids(visiblePosts(posts, true))).toContain('draft');
  });

  it('orders posts newest first', () => {
    expect(ids(visiblePosts(posts, false))).toEqual(['newest', 'middle', 'old']);
  });

  it('returns an empty list for no posts', () => {
    expect(visiblePosts([], false)).toEqual([]);
  });

  it('does not mutate its input', () => {
    const copy = [...posts];
    visiblePosts(posts, false);
    expect(posts).toEqual(copy);
  });
});

describe('sortProjects', () => {
  it('orders projects by year, newest first', () => {
    const xs = [project('a', 2024), project('b', 2026), project('c', 2025)];
    expect(ids(sortProjects(xs))).toEqual(['b', 'c', 'a']);
  });
});

describe('featuredProjects', () => {
  it('limits featured projects to 4 by default', () => {
    const xs = Array.from({ length: 6 }, (_, i) => project(`p${i}`, 2020 + i));
    expect(featuredProjects(xs)).toHaveLength(4);
  });

  it('excludes projects that are not featured', () => {
    const xs = [project('yes', 2026), project('no', 2026, false)];
    expect(ids(featuredProjects(xs))).toEqual(['yes']);
  });

  it('sorts by order, then unordered projects by year descending', () => {
    const xs = [
      project('unordered-old', 2024),
      project('second', 2020, true, 2),
      project('unordered-new', 2026),
      project('first', 2019, true, 1),
    ];
    expect(ids(featuredProjects(xs))).toEqual([
      'first',
      'second',
      'unordered-new',
      'unordered-old',
    ]);
  });

  it('returns an empty list for no projects', () => {
    expect(featuredProjects([])).toEqual([]);
  });
});

import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { site } from '../site.config';
import { url } from '../lib/url';
import { getPosts } from '../lib/collections';

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: `${site.name} — Writing`,
    description: site.bio,
    site: new URL(url('/'), context.site ?? site.siteUrl).href,
    items: posts.map((p) => ({
      title: p.data.title,
      pubDate: p.data.date,
      description: p.data.summary,
      link: url(`/writing/${p.id}/`),
      categories: p.data.tags,
    })),
  });
}

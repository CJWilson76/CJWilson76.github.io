import { getCollection } from 'astro:content';
import { sortProjects, visiblePosts } from './content';

/** All posts newest first. Drafts appear in `astro dev` only. */
export async function getPosts() {
  return visiblePosts(await getCollection('posts'), import.meta.env.DEV);
}

/** All projects, newest year first. */
export async function getProjects() {
  return sortProjects(await getCollection('projects'));
}

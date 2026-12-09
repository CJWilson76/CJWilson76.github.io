/** Join a base path and a site path with exactly one slash between them. */
export function joinBase(base: string, path: string): string {
  const b = base.replace(/\/+$/, '');
  const p = path.replace(/^\/+/, '');
  return `${b}/${p}`;
}

/** Build an internal URL that honours Astro's configured `base`. */
export function url(path: string): string {
  return joinBase(import.meta.env.BASE_URL, path);
}

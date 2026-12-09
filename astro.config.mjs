// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SITE and BASE can be set as environment variables (the deploy workflow sets
// SITE). For a site at https://username.github.io leave BASE unset.
// https://astro.build/config
export default defineConfig({
  site: process.env.SITE ?? 'https://username.github.io',
  base: process.env.BASE ?? '/',
  trailingSlash: 'always',
  // The stylesheet is small; inlining it removes a render-blocking request.
  build: { inlineStylesheets: 'always' },
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
    },
  },
});

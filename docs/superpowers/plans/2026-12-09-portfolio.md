# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a static, editorial-style personal portfolio (bio, projects with write-ups, Markdown blog, CV link) deployable free to GitHub Pages.

**Architecture:** An Astro static site. Content lives in two schema-validated content collections (`posts`, `projects`). Site-wide settings live in `src/site.config.ts`. Pure helper functions in `src/lib/` (URL building, sorting/filtering) are unit-tested with Vitest. Pages are thin. A post-build link checker verifies the generated `dist/` at both root base and a sub-path base.

**Tech Stack:** Astro (latest, via `npm create astro@latest`), TypeScript strict, Vitest, `@astrojs/rss`, `@astrojs/sitemap`, `@fontsource-variable/newsreader`, Shiki (built in), GitHub Actions + GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-09-portfolio-design.md`

## Global Constraints

- Hosting: GitHub Pages at the root of `username.github.io`. `base` defaults to `/`, but every internal URL goes through `url()` so a different base works with config only.
- No server, database, CMS, comments, search, analytics or contact form.
- No paid services. No hardcoded absolute internal paths anywhere in `src/`. Always use `url()`.
- Palette (light): background `#faf8f4`, text `#1c1b19`, muted text `#6b665c`, rule `#e4dfd5`, accent `#b5442a`. Dark palette: the builder chooses, matching in spirit.
- Typography: Newsreader (self-hosted via `@fontsource-variable/newsreader`, latin subset, preloaded) for headings and body. System UI sans stack, uppercase and letter-spaced, for nav, labels and metadata.
- Dark mode follows `prefers-color-scheme` only (no toggle). Motion respects `prefers-reduced-motion`.
- Home shows at most 4 featured projects and the latest 3 posts.
- Drafts (`draft: true`) appear in `astro dev` and never in production pages, RSS or the sitemap.
- Target Lighthouse 95+ in every category on the home page and a post page.

## Review Focus

1. **Non-root base path:** a build with `BASE=/portfolio` must have zero broken internal links, including `cv.pdf`, `rss.xml`, the font preload and the OG image. Covered by the Task 7 link check running at both bases.
2. **Draft leakage:** a draft post must not appear in `/writing/`, home, `rss.xml`, the sitemap or as a built page. Covered by Task 2 unit tests and a Task 7 dist assertion.
3. **Sparse content:** zero featured projects or zero posts must not render empty headings or crash. The section is hidden. Covered by a Task 2 unit test plus Task 4 conditional rendering.
4. **Optional fields missing:** a project with no `repo`/`demo`, or a post with no `tags`/`sources`, renders without empty labels or dangling separators. Covered by sample content in Task 2 that deliberately omits them, checked visually in Task 5/6.
5. **Mobile overflow:** long code blocks and long URLs in posts must not widen the page at 375px. Code blocks scroll horizontally, and words break. Covered by a sample post with a long code line and URL, checked in Task 6.

---

## File Structure

```
astro.config.mjs            site/base from env, integrations, shiki theme
src/site.config.ts          name, headline, bio, links, siteUrl
src/content.config.ts       posts + projects collection schemas
src/lib/url.ts              url(path) honouring base
src/lib/content.ts          pure sort/filter helpers
src/lib/*.test.ts           Vitest unit tests
src/layouts/Base.astro      <head>, meta/OG, font preload, nav, footer, ViewTransitions
src/styles/global.css       palette tokens, type scale, prose styles, dark mode
src/components/Row.astro    title-left / meta-right list row
src/components/Header.astro, Footer.astro
src/pages/index.astro
src/pages/work/index.astro, src/pages/work/[slug].astro
src/pages/writing/index.astro, src/pages/writing/[slug].astro
src/pages/rss.xml.ts
src/pages/404.astro
src/content/posts/*.md      2 samples + 1 draft
src/content/projects/*.md   3 samples
public/cv.pdf, public/og-default.png, public/favicon.svg
scripts/check-links.mjs     dist link checker + draft assertion
.github/workflows/deploy.yml
README.md
```

---

### Task 1: Scaffold, config and `url()` helper

**Files:**
- Create: project via `npm create astro@latest . -- --template minimal --typescript strict --no-install --no-git`, then `npm install`
- Create: `src/site.config.ts`, `src/lib/url.ts`, `src/lib/url.test.ts`, `vitest.config.ts`
- Modify: `astro.config.mjs`, `package.json` (scripts)

**Interfaces:**
- Produces: `site` object with fields `name: string`, `headline: string`, `bio: string`, `github: string`, `linkedin: string`, `siteUrl: string` (placeholder `https://username.github.io`). It also produces `url(path: string): string`, which joins `import.meta.env.BASE_URL` and `path` with exactly one slash and preserves a trailing slash on `path`.
- Scripts: `dev`, `build`, `preview`, `check` (`astro check`), `test` (`vitest run`), `check:links` (`node scripts/check-links.mjs`).

- [ ] **Step 1:** `git init` and run the scaffold. Install `vitest`. Add `.gitignore` entries for `node_modules`, `dist`, `.astro` and `.superpowers`.
- [ ] **Step 2: Write failing tests** in `src/lib/url.test.ts`. Test a pure inner `joinBase(base: string, path: string): string`, exported alongside `url`:

```ts
expect(joinBase('/', '/writing/')).toBe('/writing/');
expect(joinBase('/', 'cv.pdf')).toBe('/cv.pdf');
expect(joinBase('/portfolio', '/writing/')).toBe('/portfolio/writing/');
expect(joinBase('/portfolio/', 'cv.pdf')).toBe('/portfolio/cv.pdf');
expect(joinBase('/portfolio', '/')).toBe('/portfolio/');
```

- [ ] **Step 3:** Run `npm test`. Expected: FAIL (module not found).
- [ ] **Step 4:** Implement `joinBase` and `url(path) = joinBase(import.meta.env.BASE_URL, path)` in `src/lib/url.ts`. In `astro.config.mjs` set `site: process.env.SITE ?? 'https://username.github.io'`, `base: process.env.BASE ?? '/'`, `trailingSlash: 'always'`.
- [ ] **Step 5:** Run `npm test`. Expected: PASS. Run `npm run build`. Expected: success.
- [ ] **Step 6:** Commit `chore: scaffold astro site with url helper`.

### Task 2: Content collections, helpers, sample content

**Files:**
- Create: `src/content.config.ts`, `src/lib/content.ts`, `src/lib/content.test.ts`
- Create: `src/content/posts/{webgpu-spec-explained,why-rust-in-the-kernel,draft-ideas}.md`, `src/content/projects/{raytracer,tinydb,chatline}.md`

**Interfaces:**
- Schemas (zod, `glob` loader):
  - posts: `title: string`, `date: coerce.date`, `summary: string`, `tags?: string[]`, `draft: boolean = false`, `sources?: {title: string, url: url}[]`
  - projects: `title`, `summary: string`, `tech: string[]`, `year: number`, `repo?: url`, `demo?: url`, `featured: boolean = false`, `order?: number`
- Produces, in `src/lib/content.ts`, generic over `{ data: ... }` so tests need no Astro runtime:
  - `visiblePosts<T extends {data:{date:Date; draft:boolean}}>(posts: T[], includeDrafts: boolean): T[]`: filters drafts unless `includeDrafts`, sorts by date descending.
  - `sortProjects<T extends {data:{year:number}}>(projects: T[]): T[]`: year descending.
  - `featuredProjects<T extends {data:{featured:boolean; order?:number; year:number}}>(projects: T[], limit = 4): T[]`: featured only, `order` ascending (undefined last), then year descending, sliced to `limit`.
  - `getPosts()` / `getProjects()`: thin async wrappers calling `getCollection` with `includeDrafts = import.meta.env.DEV`. These are not unit-tested.

- [ ] **Step 1: Write failing tests** in `src/lib/content.test.ts` with plain object fixtures:
  - `visiblePosts` excludes the draft when `includeDrafts=false` and includes it when `true`.
  - `visiblePosts` orders 2026-12-02 before 2026-11-01 before 2025-06-10.
  - `featuredProjects` with 6 featured returns length 4.
  - `featuredProjects` puts `order: 1` before `order: 2` before unordered ones, and breaks ties among unordered by year descending.
  - `featuredProjects([])` returns `[]`, and `visiblePosts([], false)` returns `[]`.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement the schemas and helpers.
- [ ] **Step 4:** Write the sample content:
  - Raytracer: featured, `order: 1`, repo and demo. Tinydb: featured, repo only. Chatline: not featured, no links. Each has 3 to 5 short paragraphs: problem, approach, what was hard.
  - WebGPU post: tags and 2 `sources`. It includes a fenced `rust` code block with a line over 120 characters and a bare long URL in the body.
  - Rust post: no tags and no sources.
  - Draft post: `draft: true`.
- [ ] **Step 5:** Run `npm test && npm run check`. Expected: PASS with no type errors.
- [ ] **Step 6:** Commit `feat: content collections, helpers and sample content`.

### Task 3: Base layout and editorial styling

**Files:**
- Create: `src/styles/global.css`, `src/layouts/Base.astro`, `src/components/{Header,Footer,Row}.astro`, `src/pages/404.astro`, `public/favicon.svg`, `public/og-default.png` (1200×630, editorial palette, name and headline)

**Interfaces:**
- `Base.astro` props: `title: string`, `description: string`, `ogType?: 'website' | 'article'` (default `'website'`). It renders the canonical URL, OG and Twitter tags (image = absolute URL of `og-default.png` built from `Astro.site` + `url()`), the RSS `<link rel="alternate">`, the font preload, `<ClientRouter />` (Astro view transitions), Header, `<slot />` and Footer.
- Header: name linking to `url('/')`, then Work, Writing and CV (`url('/cv.pdf')`). The current section is marked with `aria-current="page"`.
- Footer: GitHub, LinkedIn and RSS links from `site`.
- `Row.astro` props: `href: string`, `title: string`, `meta?: string`. It renders title left and meta right, separated by a thin rule. When `meta` is absent, no meta element is rendered.
- CSS custom properties: `--bg`, `--fg`, `--muted`, `--rule`, `--accent`. A `@media (prefers-color-scheme: dark)` block overrides them. A `.prose` class handles posts and project write-ups: max-width about 68ch, `pre { overflow-x: auto }`, `overflow-wrap: anywhere` on paragraphs. A `@media (prefers-reduced-motion: reduce)` block disables view-transition animations.

- [ ] **Step 1:** Implement the files above. The 404 page uses `Base` with a one-line message and a link home.
- [ ] **Step 2:** Temporarily render `Base` from `index.astro` with placeholder text. Run `npm run dev`. Check it in the browser at desktop and at 375px wide, in light and dark (emulate the colour scheme), and confirm it matches the editorial mockup: off-white, serif, red-orange labels, generous whitespace.
- [ ] **Step 3:** Run `npm run build && npm run check`. Expected: success.
- [ ] **Step 4:** Commit `feat: editorial base layout, header, footer, 404`.

### Task 4: Home page

**Files:**
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: `site`, `getPosts()`, `getProjects()`, `featuredProjects()`, `Row`, `Base`, `url()`.

- [ ] **Step 1:** Implement the home page in this order: the headline (`site.headline`, where an `<em>`-wrapped phrase gets the accent colour); the bio; inline links to GitHub, LinkedIn and CV; a "Selected work" label with up to 4 `Row`s (meta = first two `tech` items and the year, joined with " · "), linking to `/work/<id>/`; a "Recent writing" label with 3 `Row`s (meta = short date such as "Dec 2"), linking to `/writing/<id>/`. Add "All work →" and "All writing →" links. **Each section renders only if its list is non-empty.**
- [ ] **Step 2:** Temporarily set every project to `featured: false` and run `npm run dev`. The "Selected work" heading must be absent. Revert.
- [ ] **Step 3:** Run `npm run build`. Expected: success. Commit `feat: home page`.

### Task 5: Work pages

**Files:**
- Create: `src/pages/work/index.astro`, `src/pages/work/[slug].astro`

- [ ] **Step 1:** `/work/`: every project from `sortProjects`, each a `Row` plus its summary line and tech list. Repo and demo links appear only when present.
- [ ] **Step 2:** `/work/[slug]/`: `getStaticPaths` from `getProjects()`. The header shows the title, summary and a metadata line (tech · year), with repo and demo links only when present. The body is rendered Markdown inside `.prose`. A "← All work" link sits at the bottom.
- [ ] **Step 3:** Run `npm run dev` and view chatline (no links). Confirm there are no empty link labels or stray separators.
- [ ] **Step 4:** Run `npm run build`. Expected: success. Commit `feat: work list and project write-up pages`.

### Task 6: Writing pages

**Files:**
- Create: `src/pages/writing/index.astro`, `src/pages/writing/[slug].astro`
- Modify: `astro.config.mjs` (Shiki themes: `github-light` / `github-dark` dual themes, switched via CSS on `prefers-color-scheme`)

- [ ] **Step 1:** `/writing/`: `visiblePosts` order, each a `Row` (meta = full date) plus its summary and tags (tags only if present).
- [ ] **Step 2:** `/writing/[slug]/`: `getStaticPaths` from `getPosts()`. Show the title, the date as a `<time datetime>` element, and the tags if present. The body goes in `.prose`. If `sources` is present, add a "Sources" label with a list of external links opening in the same tab. A "← All writing" link sits at the bottom. Pass `ogType="article"` and `description = summary` to `Base`.
- [ ] **Step 3:** Run `npm run dev` and check the WebGPU post at 375px: the code block scrolls inside itself, the long URL wraps, and the page has no horizontal scroll. Check the Rust post, which has no tags and no sources, for empty labels.
- [ ] **Step 4:** Run `npm run build`. Expected: success. Commit `feat: writing list and post pages`.

### Task 7: RSS, sitemap, CV and link checking

**Files:**
- Create: `src/pages/rss.xml.ts`, `public/cv.pdf` (one page that says "CV coming soon, replace public/cv.pdf"), `scripts/check-links.mjs`
- Modify: `astro.config.mjs` (add `@astrojs/sitemap`, filtering out 404)

**Interfaces:**
- `check-links.mjs`: it reads `BASE` (default `/`) and walks `dist/**/*.html`. For every `href`/`src` that starts with `BASE` (and is not external), it asserts that `dist/<path minus BASE>` exists as a file, or as a directory containing `index.html`. It also asserts that no file under `dist/` and no line of `dist/rss.xml` or `dist/sitemap-*.xml` contains the draft post's slug `draft-ideas`. It exits 1 with a list of failures, otherwise 0 and prints `links ok (N checked)`.

- [ ] **Step 1:** Implement `rss.xml.ts` with `@astrojs/rss` from `getPosts()` in production order (title, pubDate, description = summary, link = `url('/writing/<id>/')`).
- [ ] **Step 2:** Write `check-links.mjs`.
- [ ] **Step 3:** Run `npm run build && npm run check:links`. Expected: `links ok`.
- [ ] **Step 4:** Run (Git Bash) `BASE=/portfolio npm run build && BASE=/portfolio npm run check:links`. Expected: `links ok`. Fix any hardcoded path it finds.
- [ ] **Step 5:** Break one link deliberately (for example, change one `url('/work/')` to `'/work/'`) and repeat the `/portfolio` run. Expected: exit 1, naming the link. Revert.
- [ ] **Step 6:** Commit `feat: rss, sitemap, cv placeholder, link checker`.

### Task 8: Deploy workflow, README and final checks

**Files:**
- Create: `.github/workflows/deploy.yml`, `README.md`

- [ ] **Step 1:** `deploy.yml`: on push to `main` and `workflow_dispatch`. Run `npm ci`, `npm test`, `npm run check`, `npm run build`, `npm run check:links`, then `actions/upload-pages-artifact` (path `dist`) and `actions/deploy-pages`. Set `permissions: pages: write, id-token: write`. Pass `SITE` from `https://${{ github.repository_owner }}.github.io`.
- [ ] **Step 2:** `README.md` covers: what this is; running it locally (`npm install`, `npm run dev`); adding a post (a frontmatter example with every field, required/optional marked); adding a project (likewise); replacing the CV; editing `src/site.config.ts`; first-time GitHub setup (create a repo named exactly `username.github.io`, push, Settings → Pages → Source: GitHub Actions); adding a custom domain later.
- [ ] **Step 3:** Run `npm run build && npm run preview`. Run Lighthouse (Chrome DevTools, mobile) on `/` and on the WebGPU post. Expected: 95+ in Performance, Accessibility, Best Practices and SEO. Fix anything below that.
- [ ] **Step 4:** Commit `chore: github pages deploy workflow and readme`.

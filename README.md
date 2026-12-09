# Portfolio

My personal site: a short bio, projects with write-ups, and writing on tech
news. Built with [Astro](https://astro.build) as a static site and hosted free
on GitHub Pages.

- **Fast:** ships almost no JavaScript; pages are plain HTML and CSS.
- **Content as Markdown:** posts and projects are `.md` files, validated
  against a schema at build time.
- **Checked on every deploy:** unit tests, type checks, and a link checker that
  fails the build on any broken internal link or leaked draft.

## Run it locally

Requires Node 22 or newer.

```sh
npm install
npm run dev        # http://localhost:4321, drafts visible
npm run build      # production build into dist/
npm run preview    # serve dist/
```

Other checks (CI runs all of them):

```sh
npm test           # unit tests (Vitest)
npm run check      # TypeScript / Astro type check
npm run check:links  # after a build: broken links and leaked drafts
```

## Make it yours

1. **Your details:** edit `src/site.config.ts` (name, headline, bio, GitHub
   and LinkedIn URLs). Wrap one phrase of the headline in `*asterisks*` to
   colour it.
2. **Your CV:** replace `public/cv.pdf` with your own (keep the file name).
3. **Link-preview image:** `node scripts/make-og.mjs "Your Name" "Your tagline"`
   regenerates `public/og-default.png`.
4. **Sample content:** delete the sample files in `src/content/posts/` and
   `src/content/projects/` once you've added your own.

## Add a post

Create `src/content/posts/my-post-name.md`. The file name becomes the URL
(`/writing/my-post-name/`).

````md
---
title: What the new thing means          # required
date: 2026-12-09                         # required
summary: One or two sentences.           # required: shown in lists and link previews
tags: [web, security]                    # optional
draft: true                              # optional: visible in `npm run dev` only
sources:                                 # optional: listed at the end of the post
  - title: The article you're discussing
    url: https://example.com/article
---

Write the post here in Markdown. Code blocks are syntax-highlighted:

```js
console.log('hello');
```
````

## Add a project

Create `src/content/projects/my-project.md`. It gets its own write-up page at
`/work/my-project/`.

```md
---
title: my-project                         # required
summary: One line on what it is.          # required
tech: [TypeScript, Postgres]              # required (at least one)
year: 2026                                # required
repo: https://github.com/you/my-project   # optional
demo: https://you.github.io/my-project/   # optional
featured: true                            # optional: show on the home page (max 4)
order: 1                                  # optional: lower comes first on the home page
---

## The problem
## How it works
## What was hard
```

## Publish

### First time

1. Create a GitHub repository named exactly **`<your-username>.github.io`**.
2. Push this project to its `main` branch.
3. In the repository, open **Settings → Pages** and set **Source** to
   **GitHub Actions**.
4. The **Deploy to GitHub Pages** workflow runs. When it finishes, the site is
   live at `https://<your-username>.github.io`.

### After that

Every push to `main` rebuilds and redeploys, usually in about a minute. If a
check fails (a broken link, an invalid frontmatter field), the deploy stops and
the live site stays as it was. The **Actions** tab shows what went wrong.

### Hosting somewhere else

- **Custom domain** (for example `yourname.dev`): add it under Settings → Pages,
  then set `SITE` in `.github/workflows/deploy.yml` to `https://yourname.dev`.
- **Sub-path** (a repo not named `<username>.github.io`, served at
  `/<repo>/`): set `BASE: /<repo>` alongside `SITE` in the workflow. All
  internal links go through `src/lib/url.ts`, so nothing else changes.
  To test a sub-path build locally in Git Bash on Windows, prefix commands with
  `MSYS_NO_PATHCONV=1` so the shell doesn't rewrite `/<repo>` into a file path.

## How it's built

| Path | What it does |
|---|---|
| `src/site.config.ts` | Name, headline, bio, social links |
| `src/content.config.ts` | Schemas for posts and projects |
| `src/content/` | Posts and projects as Markdown |
| `src/lib/` | Small tested helpers: URLs, sorting, formatting |
| `src/layouts/Base.astro` | Page shell: meta tags, header, footer, view transitions |
| `src/pages/` | One file per route |
| `src/styles/global.css` | Palette, type, light and dark mode |
| `scripts/check-links.mjs` | Post-build link and draft checker |

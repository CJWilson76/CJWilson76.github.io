# Personal Portfolio Site — Design

Date: 2026-12-09
Status: final draft, awaiting owner approval

## Intent

A personal website that makes the owner (a computer science student) look
employable to technical employers. The owner's view: **the technical depth of
the projects should do the talking**. The site's job is to present them
clearly and to be satisfying to navigate. It should be technical in substance
but not grow beyond its scope. The owner is a student on no budget, so hosting
must be free.

## Goals

- Short bio that says who the owner is and what they're into.
- Project list, plus a **write-up page per project** (the problem, how it was
  built, what was hard). These pages are where technical depth shows.
- A blog of articles about tech news. The owner adds posts by writing Markdown
  files.
- Prominent links to GitHub, LinkedIn and a downloadable CV (PDF).
- Navigation feels smooth and polished.
- The repository itself is clean enough that an engineer reading it is
  impressed, not put off.

## Non-goals

- Comments, site search, analytics, contact form.
- Any CMS, admin page, login, database or server.
- Multiple languages.

## Anti-goals (failure even if it "works")

- Scope creep: features that delay shipping or need ongoing maintenance.
- Anything that costs money to run.
- Slow, heavy pages (a technical reviewer will open DevTools or Lighthouse).
- Generic template look.

## Constraints

- Free hosting: **GitHub Pages**, deployed by a GitHub Actions workflow on
  push to `main`.
- Content authored as Markdown files in the repo, no other tooling needed to
  publish.
- Owner's real content (name, bio text, project list, posts, CV PDF, social
  URLs) is not yet supplied. Build with clearly marked placeholders in one
  config file plus sample content files so the owner can swap them in.

## Approaches considered

| Approach | Trade-off |
|---|---|
| **Astro** (chosen) | Markdown content collections built in, ships near-zero JS, View Transitions for smooth navigation, modern and readable repo. Needs Node and a build step. |
| Plain HTML/CSS/JS, Markdown rendered in the browser | No tooling, but needs a hand-maintained post index, poor SEO and link previews, looks less polished in the repo. |
| Hugo | Very fast single binary, but awkward Go templating and harder to add small interactive touches. |

The owner picked Astro.

## Visual direction (decided by owner)

**Editorial**, picked from three mockups (terminal / editorial / bold modern):

- Light, warm off-white background (around `#faf8f4`), near-black text.
- Serif for headings and body (e.g. a Georgia-like or a self-hosted serif such
  as Source Serif / Newsreader). Small uppercase, letter-spaced sans-serif for
  nav, labels and metadata.
- One accent colour, a muted red-orange (around `#b5442a`), used sparingly for
  section labels and emphasis.
- Lots of whitespace, a narrow reading column, thin rules between list rows.
- Lists such as "Selected work" and "Recent writing" are rows: title on the
  left, small grey metadata (tech · year, or date) on the right.

## Site structure

| Route | Content |
|---|---|
| `/` | Headline sentence + short bio; "Selected work" (projects with `featured: true`, max 4); "Recent writing" (latest 3 posts); links: GitHub · LinkedIn · CV. |
| `/work/` | All projects, newest first: name, one-line summary, tech, year, repo/demo links. |
| `/work/[slug]/` | Project write-up rendered from Markdown. Header shows tech, year, repo and live links. |
| `/writing/` | All posts, newest first, with date and tags. |
| `/writing/[slug]/` | Post rendered from Markdown, styled for long-form reading. |
| `/cv.pdf` | Static file in `public/`. The nav "CV" link points here. |
| `/rss.xml` | RSS feed of posts. |
| 404 | Simple on-brand not-found page. |

Nav on every page: name (links home) · Work · Writing · CV.
Footer: GitHub · LinkedIn · RSS.

## Content model (Astro content collections, schema-validated)

**posts** (`src/content/posts/*.md`)
- `title` (string, required)
- `date` (date, required)
- `summary` (string, required): used in lists, meta description and link previews
- `tags` (string[], optional)
- `draft` (boolean, default false): drafts are excluded from the production build
  and shown in `astro dev` *(builder's call)*
- `sources` (list of `{ title, url }`, optional): the news articles a post
  discusses, rendered as a "Sources" list at the end of the post *(builder's call;
  fits tech-news commentary)*

**projects** (`src/content/projects/*.md`)
- `title`, `summary` (required)
- `tech` (string[], required)
- `year` (number, required)
- `repo`, `demo` (URL, optional)
- `featured` (boolean, default false)
- `order` (number, optional): manual sort among featured items

Site-wide settings (name, headline, bio, GitHub/LinkedIn URLs, site URL) live
in one file, `src/site.config.ts`.

## Polish features (in scope, kept small)

- Astro View Transitions for smooth page-to-page navigation.
- Syntax highlighting in Markdown code blocks (Shiki, built in).
- RSS feed, sitemap, Open Graph/Twitter meta tags so shared links preview well.
- Dark mode that follows `prefers-color-scheme` (no toggle), with a dark
  palette that matches the editorial palette.
- Respects `prefers-reduced-motion`.
- Responsive down to mobile widths.
- Target Lighthouse score of 95+ in all categories.

## Publishing workflow for the owner

1. New post: add `src/content/posts/my-post.md` with frontmatter, then push.
2. New project: add `src/content/projects/my-project.md`, then push.
3. Update CV: replace `public/cv.pdf`, then push.
4. A GitHub Actions workflow builds and deploys to Pages, live in about a minute.

A short README documents these steps and the frontmatter fields.

## Calls made during review (owner can override)

- **Base path is configurable.** `site` and `base` are set from one place, and
  every internal link (including `cv.pdf`, `rss.xml`, the sitemap and OG URLs)
  goes through a helper that honours `base`. No hardcoded absolute paths. The
  site then works at `username.github.io`, `username.github.io/repo` or a
  custom domain by changing config only.
- **CV placeholder.** Ship a one-page placeholder `public/cv.pdf` so the link
  is never dead until the owner swaps in the real one.
- **Link-preview image.** One static default OG image in the editorial style.
  No per-post image generation.
- **Fonts.** One self-hosted, open-licence serif (via `@fontsource`, woff2,
  latin subset, preloaded) for headings and body. Sans labels use the system UI
  stack, so there is no second font download.

## Left to the builder

- Exact typefaces (self-hosted, free licence) and type scale.
- Exact dark-mode colours.
- Component breakdown and file layout within Astro conventions.
- Wording of placeholder and sample content (two sample posts, three sample
  projects is plenty).
- Whether to use TypeScript strict mode (recommended).
- Small checks: `astro check` plus a build in CI. No heavy test suite is needed.

## Hosting address (decided by owner)

The site lives at the root of **`username.github.io`**, in a repo named exactly
`username.github.io`. `base` defaults to `/`. The configurable base path above
stays, so a custom domain can be added later with config only.

## Open questions for the owner

None. Real content (bio, projects, posts, CV) and the actual GitHub username
are needed before going live, not before building.

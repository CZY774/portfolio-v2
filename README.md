# Portfolio v2

Personal portfolio and blog for Cornelius Ardhani Yoga Pratama, covering software projects,
internship case studies, and long-form writing.

Live site: [corneliusyoga.vercel.app](https://corneliusyoga.vercel.app)

## Features

- Landing, about, and filtered work sections on one page.
- Work items of four kinds: external project links, internal case studies, image galleries,
  and embedded video.
- Project titles and calls to action are both clickable and keyboard reachable. A numbered
  plate covers each project's artwork and rolls up once when the item scrolls into view.
- Images under `src/lib/assets/` are re-encoded to AVIF and WebP at several widths during
  the build, and served through `<picture>` with `srcset`.
- Blog listing and article pages, with a reading progress bar and click-to-zoom diagrams and
  screenshots.
- Intro and scroll-reveal animations in CSS, triggered by a small IntersectionObserver action
  and skipped when the visitor prefers reduced motion.
- Three.js particle background, loaded asynchronously and skipped when unavailable or when the
  visitor prefers reduced motion.
- Theme follows the operating system, applied before first paint.
- Every page is prerendered to static HTML at build time.
- Per-route SEO metadata: each page sets its own title, description, canonical URL, and Open
  Graph tags, with Person, WebSite, and per-article BlogPosting structured data.
- Generated `sitemap.xml`, plus Vercel Analytics and Speed Insights.

## Tech Stack

- Frontend and build: SvelteKit 2 with Svelte 5 runes, TypeScript 5, Tailwind CSS 4, Vite 7,
  and `@sveltejs/enhanced-img` 0.10 for build-time image optimization.
- Loaded from CDN at runtime, not bundled: GSAP 3.13 with ScrollTrigger, Three.js r128, and
  the Devicon icon font.
- Infrastructure: Vercel, via `@sveltejs/adapter-vercel` 6.

## Local Development

Prerequisites: Node with npm. No environment variables are required; the project has no
database, no authentication, and no external API keys.

```bash
npm install
npm run dev        # http://localhost:5173
```

Checks:

```bash
npm run check      # svelte-check
npm run lint       # prettier --check and eslint
npm run build      # full build, including the Vercel adapter stage
```

The build writes the prerendered HTML to `.svelte-kit/output/prerendered/pages/` and copies
it into `.vercel/output/static/`. Titles, canonicals, and structured data are all present in
that HTML.

On Windows, the adapter stage fails with
`EPERM: operation not permitted, symlink '![-]\catchall.func'` when npm runs a Windows Node
install, because Windows will not create the symlink the adapter needs. Build from WSL with
a Linux Node, or from any Linux or macOS shell. Vercel builds on Linux and is unaffected.

## Project Structure

```text
src/
  app.css              Global styling: cursor, scrollbar, typography, marquee
  app.html             Document shell and the pre-paint theme script
  hooks.server.ts      Headers and rate limiting for dynamic routes
  lib/assets/work/     Work images, optimized at build time
  lib/components/      UI components, sections, the two modals, SEO
  lib/data/            Work items, career entries, blog metadata
  lib/utils/           Image resolution, animation, Three.js, security helpers
  routes/              Homepage, blog listing and articles, sitemap endpoint
static/
  diagrams/            SVG diagrams, served as-is
  images/              Open Graph card, served as-is
  sw.js                Service worker
vercel.json            Security headers for prerendered pages
```

Content lives in three files: `src/lib/data/portfolio.ts` for work items, the tech marquee,
and career entries; `src/lib/data/blog.ts` for post metadata; and
`src/routes/blog/[slug]/+page.svelte` for article bodies. A post exists in both `blog.ts` and
the slug route, and the two must be kept in step; nothing checks that they are.

## Limits

- `src/routes/blog/[slug]/+page.svelte` holds every article body in a single conditional
  chain and is around 1800 lines.
- `src/hooks.server.ts` runs only for `/sitemap.xml` now that every page is prerendered. Its
  security headers are duplicated in `vercel.json` and the two must be kept in step. Its
  rate limiter keeps state in memory, so on Vercel each instance counts separately and the
  limit is neither global nor durable.
- GSAP and Three.js come from a CDN with no integrity hash. If the CDN is unreachable, the
  particle background is absent, and so is the page transition in browsers without the View
  Transitions API. Everything else still works.
- Several values are unchecked strings that fail silently: a work item's `image`, and the
  `path` every route must pass to `<SEO />`. A wrong `image` renders an item with no artwork;
  a missing `path` canonicalizes the page to the site root and removes it from search
  results.
- The site runs on a `vercel.app` subdomain, which carries no domain authority of its own.

## Non-Scope

- No CMS or markdown pipeline. Seven posts and one author do not justify one.
- No dark mode toggle. The theme follows `prefers-color-scheme`.
- No clickable project images. The title and the call to action are the controls.

## Claim Discipline

Verified by running: `npm run check` (0 errors, 0 warnings), `npm run lint` (clean),
`npm run build` (succeeds, adapter stage included), and inspection of the build output
confirming that `<picture>` elements and AVIF and WebP variants are emitted. The five
security headers in `vercel.json` were confirmed on production with
`curl -sI https://corneliusyoga.vercel.app/` on 2026-11-13.

Asserted but not tested: rendering, hover, and keyboard behavior, because the project has no
automated browser tests. No Lighthouse or Core Web Vitals figures are published in this
repository.

Documented but not implemented: none.

## Deployment

Deployed on Vercel at [corneliusyoga.vercel.app](https://corneliusyoga.vercel.app), built
from the `main` branch of this repository. No environment variables are required.

## Links

- Portfolio: [corneliusyoga.vercel.app](https://corneliusyoga.vercel.app)
- GitHub: [github.com/CZY774](https://github.com/CZY774)
- LinkedIn: [linkedin.com/in/corneliusyoga](https://www.linkedin.com/in/corneliusyoga)

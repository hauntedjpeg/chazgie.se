# chazgie.se

Portfolio site for Chaz Giese, built as a small desktop OS: a menubar on top, a desktop with icons, and every page opening as a window you can move, resize, minimize, zoom and close. Next.js (App Router) with case studies written in MDX, styled with [Stera UI](https://ui.stera.sh) and [Stera Icons](https://stera.sh).

## Develop

```bash
pnpm install
pnpm dev        # http://localhost:3000 (drafts are visible here)
pnpm build      # production build (drafts are hidden)
pnpm lint
pnpm typecheck
pnpm format
```

## Add a case study

1. Create `content/projects/<slug>.mdx`. The filename becomes the URL: `/projects/<slug>`. Use lowercase-kebab-case.
2. Put images in `public/projects/<slug>/`.
3. That's it. The page, its Open Graph image and its sitemap entry are generated at build time.

Frontmatter is validated by Zod in [`content-collections.ts`](content-collections.ts), and an invalid file fails the build:

```yaml
---
title: Project name
summary: One or two sentences. Used on cards and as the meta description.
role: [Product design, Front-end]
company: Example Co. # optional
year: 2025
cover: /projects/<slug>/cover.png
coverAlt: Describe the cover image.
featured: true # optional, default false; featured projects appear in the Welcome window
order: 1 # manual sort, ascending
tags: [Design systems] # optional
links: # optional
  - label: Live site
    href: https://example.com
draft: true # optional; hidden in production builds
---
```

### MDX components

You can use these components in any project file without importing them:

| Component           | Usage                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------- |
| `Image`             | `<Image src="/projects/x/a.png" alt="…" caption="…" fullBleed />` (dimensions are read from the file)           |
| `Gallery`           | `<Gallery cols={2} caption="…"><Image …/><Image …/></Gallery>`                                                  |
| `Figure`            | `<Figure caption="…" width="wide">…</Figure>`                                                                   |
| `Callout`           | `<Callout title="…" variant="brand">…</Callout>` (`default`, `brand`, `accent`, `success`, `warning`, `danger`) |
| `BeforeAfter`       | `<BeforeAfter before="…" beforeAlt="…" after="…" afterAlt="…" />` (supports keyboard and pointer)               |
| `StatGrid` / `Stat` | `<StatGrid><Stat value="+31%" label="Signup completion" /></StatGrid>`                                          |
| `Embed`             | `<Embed src="https://…" title="…" ratio={16 / 9} />` (`title` is required)                                      |

`##`–`####` headings get anchor links automatically. GitHub-flavored Markdown (tables, task lists) is supported.

## Structure

```
app/                  route owners: URLs, metadata, 404s, sitemap, robots, OG images
app/@welcome …        window content, one parallel-route slot per app
app/ui/               Stera UI style partials (colors, typography)
components/os/        desktop, windows, window manager, icons, wallpapers
components/ui/        Stera UI registry components (add more with `pnpm dlx stera-ui@latest add <name>`)
components/mdx/       components available inside MDX
components/site/      menubar nav, search, cards
content/projects/     case studies (MDX)
lib/                  content queries, site config, helpers
```

Site copy (bio, experience, links) lives in [`lib/site.ts`](lib/site.ts).

### How the windows work

- **One slot per app.** `app/@welcome`, `@about`, `@projects` and `@project` are [parallel routes](https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes). On client-side navigation a slot keeps showing its last page even when the URL moves elsewhere, which is what lets several windows stay open. After a full reload, only the window matching the URL comes back (the other slots render their `default.tsx`, which is `null`).
- **Every case study gets its own window.** A slot holds one page, so [`project-windows.tsx`](components/os/project-windows.tsx) keeps each case study's rendered content once it loads, and `app/@project/layout.tsx` renders one window per case study opened (`project:<slug>`). Switching between them never remounts one, so each keeps its scroll position.
- **The URL is the focused window.** Clicking a window, closing it or cycling moves the URL to the window on top (`router.replace`). Opening one pushes its URL. Back and forward reopen windows.
- **`children` owns URLs.** `app/page.tsx`, `app/about/page.tsx` and so on render nothing. They exist so metadata, OG images, the sitemap and real 404s keep working. `app/not-found.tsx` renders the "Not found" window.
- **State** lives in [`components/os/window-store.ts`](components/os/window-store.ts): open, minimized, zoomed and stacking order per window, plus sizes and positions, which are saved in `localStorage`. Saved positions and the wallpaper are applied by inline scripts before first paint, so nothing jumps on load.
- **Moving snaps to the edges.** Drag a window within 6px of its snap position and it snaps to 4px from that edge (`SNAP_DISTANCE` and `SNAP_GAP` in [`use-drag-resize.ts`](components/os/use-drag-resize.ts)). Keep dragging past it to move freely.
- **Layout inside a window follows the window, not the viewport.** Use container-query variants (`@2xl:`, `@3xl:`) in window content instead of `sm:`/`md:`.
- **Phones** (under 48rem) get one full-screen window at a time.

To add a new app: add its id and default size to [`window-registry.ts`](components/os/window-registry.ts), create `app/@<slot>/<path>/page.tsx` wrapping its content in `<Window>` plus a `default.tsx` returning `null`, add a metadata-only `app/<path>/page.tsx`, and render the slot in `app/layout.tsx`.

### Window shortcuts

Browsers reserve ⌘W and ⌘M, so window shortcuts use ⌥ (Alt): ⌥W close, ⌥M minimize, ⌥Z zoom, ⌥\` next window. ⌘K opens search.

## Deploy

The site deploys to Vercel with no extra configuration. Set `NEXT_PUBLIC_SITE_URL` if the production domain isn't `https://chazgie.se`.

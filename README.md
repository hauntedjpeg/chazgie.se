# chazgie.se

Portfolio site for Chaz Giese. Next.js (App Router) with case studies written in MDX, styled with [Stera UI](https://ui.stera.sh) and [Stera Icons](https://stera.sh).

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
featured: true # optional, default false; featured projects appear on the home page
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
app/                  routes, metadata, sitemap, robots, OG images
app/ui/               Stera UI style partials (colors, typography)
components/ui/        Stera UI registry components (add more with `pnpm dlx stera-ui@latest add <name>`)
components/mdx/       components available inside MDX
components/site/      header, menubar nav, footer, cards
content/projects/     case studies (MDX)
lib/                  content queries, site config, helpers
```

Site copy (bio, experience, links) lives in [`lib/site.ts`](lib/site.ts).

## Deploy

The site deploys to Vercel with no extra configuration. Set `NEXT_PUBLIC_SITE_URL` if the production domain isn't `https://chazgie.se`.

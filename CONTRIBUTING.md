# Contributing

The site is built with Astro. Content lives in a content collection, so adding a
page means adding one file. Nothing about navigation is written by hand.

## Commands

| Command           | Action                                        |
| :---------------- | :--------------------------------------------- |
| `npm install`     | Install dependencies                           |
| `npm run dev`     | Dev server at `localhost:4321`                 |
| `npm run build`   | Production build to `./dist/`                  |
| `npm run preview` | Preview the production build                   |
| `npm run verify`  | Structural checks on the content collection    |
| `npm run check`   | Type check across every Astro file             |

## Structure

```text
src/
├── content.config.ts     Collection definition and Zod schema.
├── content/docs/         The handbook. One MDX file per page.
├── lib/navigation.ts     Sidebar, landing grid, search index and pager,
│                         all derived from the collection.
├── config/site.ts        Title, description, canonical origin, social card.
├── styles/
│   ├── tokens.css        Colour, type, space, motion. Both themes live here.
│   └── global.css        Reset, base elements, .prose typography, Shiki theming.
├── layouts/
│   ├── BaseLayout.astro  Head, meta, structured data, theme bootstrap.
│   └── DocsLayout.astro  Sidebar, prose column, page TOC, pager, progress bar.
├── components/
│   ├── layout/           Header, Sidebar, TableOfContents, PageNav, Footer.
│   ├── ui/               Icon, Search, ThemeToggle.
│   ├── content/          Blocks used inside an MDX file.
│   └── marketing/        Landing page visuals.
└── pages/
    ├── index.astro       Landing page.
    ├── 404.astro         Not found.
    └── docs/[...slug].astro   Renders every collection entry.
```

Sidebar groups come from the `ordinal` field, reading order from `order`, and the
sub-entries under each module from that page's level two headings.

## Adding a page

Create `src/content/docs/<slug>.mdx`. The route is `/docs/<slug>/`.

```mdx
---
title: 'Module title'
description: 'Standfirst under the title, also used as the meta description.'
eyebrow: 'Module 10'
ordinal: '10'
order: 11
summary: 'Shorter blurb for the landing page card.'
readingTime: 12
---

import Callout from '../../components/content/Callout.astro';

Body copy in plain markdown.

## First section

Level two headings become sidebar entries and page contents automatically.

<Callout type='tip' title='Note the blank lines'>

MDX parses the children of a component as markdown only when blank lines separate
them from the tags.

</Callout>
```

The schema in `src/content.config.ts` validates the frontmatter. Use
`ordinal: '00'` for pages that belong in the Getting Started group rather than
being modules of their own.

Keep descriptions between 70 and 160 characters. Below that search results look
thin, above it they get truncated mid-sentence.

## Content components

| Component     | Purpose                                                          |
| :------------ | :---------------------------------------------------------------- |
| `Callout`     | Aside in one of four tones: note, tip, warn, danger.               |
| `Figure`      | Image slot with caption and an attached, copyable image prompt.    |
| `Compare`     | Before and after slider, also carrying an image prompt.            |
| `PromptPanel` | The collapsible prompt block used by `Figure` and `Compare`.       |
| `Kernel`      | Convolution matrix with optional scale factor and centre marker.   |
| `Formula`     | Display expression with a note and an equation label.              |
| `SpecTable`   | Comparison table with a monospace header row.                      |
| `Steps`       | Numbered pipeline with a connecting rail.                          |
| `CardGrid`    | Two or three column card grid, optionally linked.                  |

Headings need no component. Markdown headings get generated ids, and the layout
attaches the anchor link.

## Images

Every figure carries the brief it was written from, so an illustration can be
regenerated without guessing at the original intent. Until artwork exists the
component renders a measured placeholder, so page rhythm never depends on missing
assets.

To fill a figure, put the file next to the page in `src/content/docs/images/`,
import it, and pass the import:

```mdx
import windowDiagram from './images/convolution-window.png';

<Figure
  label='Figure 3.1'
  caption='A three by three window traversing the source grid.'
  prompt='...'
  src={windowDiagram}
  alt='A highlighted three by three window over a grid of pixels'
/>
```

Imported images go through the asset pipeline: converted to WebP, resized, hashed
for cache busting, and given intrinsic width and height so the page does not shift
while they load.

A relative path written as a string, `src='./images/convolution-window.png'`,
will not work. The bundler never sees it and the browser resolves it against the
page URL rather than the source tree. Only two forms are valid: an import, or an
absolute path to a file in `public/`, which skips optimisation entirely and suits
artwork that must ship byte for byte.

Alt text should describe the image, not repeat the caption. The two sit next to
each other, so saying the same thing twice helps nobody. `Compare` follows the
same rules through `beforeSrc`, `afterSrc`, `beforeAlt` and `afterAlt`.

## What the build enforces

`npm run verify` fails on any of these, so they cannot reach production:

- A figure without alt text or without an image prompt.
- A relative string path as an image source.
- A duplicate `order` or `ordinal` in the frontmatter.
- A component used without being imported, or imported without being used.
- An asset import pointing at a file that does not exist.

## Theming

Two themes ship: dark by default, light on request. The resolved theme is written
to `data-theme` on `<html>` before first paint, so there is no flash. Preference
order is stored choice, then system setting, then dark. Shiki emits both palettes
and `global.css` swaps them with the same attribute.

Every colour is a custom property in `tokens.css`. Restyling means editing that
one file.

## Search and social

| Concern         | Where it lives                                                    |
| :-------------- | :----------------------------------------------------------------- |
| Canonicals      | `BaseLayout.astro`, always with a trailing slash                    |
| Open Graph      | `BaseLayout.astro`, `website` on the home page, `article` on docs   |
| Structured data | `WebSite` site-wide, `TechArticle` and `BreadcrumbList` on docs     |
| Sitemap         | `@astrojs/sitemap`, emitted as `sitemap-index.xml`                  |
| robots.txt      | `public/robots.txt`, points at the sitemap                          |
| Icons           | `public/`, favicon set plus `site.webmanifest`                      |
| Social card     | `public/og-image.png`, 1200 by 630                                  |

Routes end in a slash. GitHub Pages redirects the slashless form, so linking
without one would send every crawler through an extra hop and point canonicals at
redirects. `docsPath()` in `lib/navigation.ts` is the single source.

If the domain ever changes, edit `site` in `astro.config.mjs`, `url` in
`src/config/site.ts`, and the sitemap line in `public/robots.txt`.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`: install, verify, build,
publish to GitHub Pages. Pull requests run `.github/workflows/ci.yml`, which adds
the type check.

`public/.nojekyll` stops GitHub from stripping the `_astro` directory, which holds
every stylesheet and optimised image.

## Accessibility and motion

Skip link, visible focus rings, `aria-current` on the active navigation entry, and
a keyboard-driven search dialog on `/` or `Cmd+K`. All animation is disabled under
`prefers-reduced-motion`.

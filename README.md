# Bayombong LGU — Remastered

A rebuild and redesign of [nvbayombonglgu.com](https://nvbayombonglgu.com/), the website of the
Municipality of Bayombong, Nueva Vizcaya. It's meant to show that an old government site can be
remastered: same information, but faster, easier to read, and easier to use.

**This is an unofficial concept.** The official site is [nvbayombonglgu.com](https://nvbayombonglgu.com/).

## Two designs, one toggle

The switch in the top-right corner flips the whole site between:

- **Original** — a faithful rebuild of the current WordPress/Elementor look (Astra header, beige
  pages, Great Vibes and Helvetica headings, dark GOVPH footer). Even the tab titles
  (`… - nvbayombonglgu.com`) and the favicon match the live site.
- **Remastered** — a new design built with shadcn/ui. It has its own tab titles and favicon.

Your choice is remembered. You can also link straight to a design with `?design=classic` or
`?design=remastered`.

Both designs read the **same content**: everything was scraped from the live site into
`src/content/pages.raw.json`. That covers all 39 pages, including the 18 office pages and the
tourism mini-site. `src/content/structured.ts` turns it into structured data (officials, forms,
festivals, eateries, lodging…).

## What the remaster improves

- **Search everything** (Ctrl/⌘ K or `/`): pages, all 18 offices, every downloadable form,
  officials, attractions, 62 eateries, and 12 places to stay.
- **Readable office pages:** mandate/vision/mission cards, lists, zoomable org charts, and a
  documents sidebar where every link is labelled by type (document, spreadsheet, folder). The
  original shows "Click here" buttons.
- **New pages that fill real gaps:** an offices directory with status, an About hub, and helpful
  "being prepared" states for the 9 offices that are blank on the original.
- **Filterable directories:** searchable forms, barangay fiestas, food (with type tabs), and
  lodging with tap-to-call and tap-to-email buttons.
- **Images are 4× lighter:** 61 MB of originals became 14 MB of WebP, with 640 px thumbnails for
  grids, lazy loading, and a lightbox for full size.
- **Accessibility:** real alt text (the original uses filenames such as
  "Bay Gg DWxOoNMrGVIB5XED"), a skip link, keyboard-friendly menus and dialogs, and good contrast.
- **Fixes:** text-encoding glitches (`u20b1` is now ₱, `u2192` is now →), the food list that
  appeared three times on the original, and dead image links.
- Dark mode, a responsive mobile menu, each design loaded only when you view it, and
  view-transition animation between designs.

The 13 tourist-attraction photos are broken on the live site itself (their image host returns
401), so the remaster shows illustrated cards instead.

## Stack

Vite · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui (Radix) · React Router · lucide icons ·
self-hosted fonts (Fraunces, Plus Jakarta Sans, and Poppins / Great Vibes / DM Serif Display for
the original look).

```bash
npm install
npm run dev
npm run build
```

### Re-syncing content from the live site

```bash
python scripts/scrape.py src/content/pages.raw.json               # scrape all pages
node scripts/optimize-media.mjs src/content/pages.raw.json ./.dl  # download + convert images
```

## Deploy

Deployed on Vercel as a static SPA (`vercel.json` rewrites routes to `index.html` and caches media
for a year).

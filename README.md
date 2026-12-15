# Bayombong LGU — Remastered

A rebuild and redesign of [nvbayombonglgu.com](https://nvbayombonglgu.com/), the website of the
Municipality of Bayombong, Nueva Vizcaya. It's meant to show that an old government site can be
remastered: same information, but faster, easier to read, and easier to use.

**This is an unofficial concept.** The official site is [nvbayombonglgu.com](https://nvbayombonglgu.com/).

## Two designs, one toggle

The switch in the top-right corner flips between two copies of the same page:

- **Original** is a **1:1 mirror** of the live WordPress site, under `/classic/`. It uses the
  original's own HTML, Astra/Elementor CSS, fonts and JavaScript, saved locally, so everything
  behaves exactly like the original: menu animations, Elementor entrance animations, the
  lightbox, the OSCA image carousel, the food tabs, the mobile menu and the scroll-to-top button.
  The only changes are: links and assets point at the local copy, images use the optimized WebP
  files, the Hostinger tracking script and emoji script are removed, pages are `noindex`, and
  the toggle is added. Built by `scripts/mirror-classic.py`.
- **Remastered** is the new app built with shadcn/ui, TanStack Router and TanStack Query.

Your choice is remembered. You can also link straight to a design with `?design=classic` or
`?design=remastered`.

The remaster reads the content scraped from the live site (`src/content/pages.raw.json`): all 39
pages, including the 18 office pages and the tourism mini-site. `src/content/structured.ts`
turns it into structured data (officials, forms, festivals, eateries, lodging…).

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
- **Instant navigation:** TanStack Router preloads a page's code and data when you hover or focus
  its link. TanStack Query fetches the content once (a content-hashed JSON file), keeps it in
  memory and persists it to localStorage, so repeat visits render with no network wait.
- **Remaster report** (`/stats`): a live speed test against the official site, measured numbers,
  what changed, what could still be improved, and credits.
- **Images are 4× lighter:** about 65 MB of originals became about 18 MB of WebP, with 640 px thumbnails for
  grids, lazy loading, and a lightbox for full size.
- **Accessibility:** real alt text (the original uses filenames such as
  "Bay Gg DWxOoNMrGVIB5XED"), a skip link, keyboard-friendly menus and dialogs, and good contrast.
- **Fixes:** text-encoding glitches (`u20b1` is now ₱, `u2192` is now →), the food list that
  appeared three times on the original, and dead image links.
- **Forgiving menus:** a "safe triangle" keeps a submenu open while the mouse moves diagonally
  toward it, instead of opening the neighbouring menu.
- Dark mode and a mobile layout checked at 375 px on every page.

## Stack

Vite · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui (Radix) · TanStack Router ·
TanStack Query (with localStorage persistence) · lucide icons · self-hosted Fraunces and
Plus Jakarta Sans.

```bash
npm install
npm run dev
npm run build
```

### Re-syncing content from the live site

```bash
python scripts/scrape.py src/content/pages.raw.json               # scrape all pages
node scripts/optimize-media.mjs src/content/pages.raw.json ./.dl  # download + convert images
python scripts/mirror-classic.py                                  # rebuild the 1:1 original under public/classic/
node -e "const p=require('./src/content/pages.raw.json');const o={};for(const[s,v]of Object.entries(p))o[v.url]=s;require('fs').writeFileSync('src/content/routes.json',JSON.stringify(o,null,1))"
```

If pages are added or removed, also update the page list in the inline script in `index.html`.

## Deploy

Deployed on Vercel. `vercel.json` serves the app for every route except `/classic/`, `/media/` and
`/assets/`, and caches hashed files and media for a year.

## Credits

Remastered by **Sean Godric Reyes**, full-stack developer from Solano, Nueva Vizcaya ·
[seanti.is-a.dev](https://seanti.is-a.dev)

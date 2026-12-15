// Downloads every image referenced by the scraped site content, converts it to
// resized WebP, and writes a map from original URL -> optimized local asset.
//
// usage: node scripts/optimize-media.mjs <pages.json> <download-dir>
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, statSync, rmSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const [pagesPath, dlDir] = process.argv.slice(2)
const root = path.resolve(import.meta.dirname, '..')
const outDir = path.join(root, 'public', 'media')
mkdirSync(outDir, { recursive: true })
mkdirSync(dlDir, { recursive: true })

const pages = JSON.parse(readFileSync(pagesPath, 'utf8'))
const IMG = /\.(png|jpe?g|webp|avif|gif|svg)(\?|$)/i

const urls = new Set([
  'https://images.pexels.com/videos/5022719/chocolate-hills-green-land-nature-drone-philippines-5022719.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200',
  'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=2800,h=1062,fit=crop/YX4xo6W32yHjOboq/dc-1-AGBb58NqZltQqL01.jpg',
  'https://assets.zyrosite.com/YX4xo6W32yHjOboq/ph_seal-Yg2y8zxq22tMlRlX.png',
  'https://nvbayombonglgu.com/wp-content/uploads/2025/09/cropped-bay-gg-scaled-1.png',
])
for (const page of Object.values(pages)) {
  for (const b of page.blocks) {
    if (b.t === 'img') urls.add(b.src)
    if (b.t === 'link' && IMG.test(b.href)) urls.add(b.href)
  }
  for (const bg of page.bgs) urls.add(bg)
}

// Fetch the full-resolution original rather than a CDN-cropped variant.
function sourceUrl(u) {
  let s = u.replace(/\/cdn-cgi\/image\/[^/]+\//, '/')
  if (s.includes('images.pexels.com')) s = s.split('?')[0] + '?auto=compress&w=2400'
  return s
}

const map = {}
const bySource = new Map()
const list = [...urls]
let i = 0
async function worker() {
  while (i < list.length) {
    const url = list[i++]
    const src = sourceUrl(url)
    if (!bySource.has(src)) bySource.set(src, processOne(src))
    try {
      const asset = await bySource.get(src)
      if (asset) map[url] = asset
    } catch (e) {
      console.error('FAIL', url, e.message)
    }
  }
}

async function processOne(src) {
  const id = createHash('sha1').update(src).digest('hex').slice(0, 10)
  const base = decodeURIComponent(src.split('?')[0].split('/').pop())
    .replace(/\.[a-z0-9]+$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)
  const name = `${base}-${id}`
  const raw = path.join(dlDir, name + '.bin')
  if (!existsSync(raw)) {
    const res = await fetch(src, { headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://nvbayombonglgu.com/' }, signal: AbortSignal.timeout(45000) })
    if (!res.ok) throw new Error(`HTTP ${res.status} ${src}`)
    writeFileSync(raw, Buffer.from(await res.arrayBuffer()))
  }
  const origBytes = statSync(raw).size
  if (/\.svg(\?|$)/i.test(src)) {
    copyFileSync(raw, path.join(outDir, name + '.svg'))
    return { src: `/media/${name}.svg`, sm: `/media/${name}.svg`, w: 0, h: 0 }
  }
  const img = sharp(raw, { failOn: 'none' }).rotate()
  const meta = await img.metadata()
  const big = await img.clone().resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 78, effort: 5 }).toFile(path.join(outDir, name + '.webp'))
  // Tiny originals (icons, flat graphics) can grow as WebP: keep the original then.
  if (big.size >= origBytes && ['png', 'jpeg', 'gif'].includes(meta.format)) {
    const ext = meta.format === 'jpeg' ? 'jpg' : meta.format
    copyFileSync(raw, path.join(outDir, `${name}.${ext}`))
    rmSync(path.join(outDir, name + '.webp'))
    totals.before += origBytes; totals.after += origBytes
    console.log(`${name}: kept original ${(origBytes / 1024).toFixed(0)}KB`)
    return { src: `/media/${name}.${ext}`, sm: `/media/${name}.${ext}`, w: meta.width, h: meta.height }
  }
  let smPath = `/media/${name}.webp`
  if (big.width > 640) {
    await img.clone().resize({ width: 640 }).webp({ quality: 72, effort: 5 }).toFile(path.join(outDir, name + '-sm.webp'))
    smPath = `/media/${name}-sm.webp`
  }
  console.log(`${name}: ${(origBytes / 1024).toFixed(0)}KB ${meta.format} -> ${(big.size / 1024).toFixed(0)}KB`)
  totals.before += origBytes
  totals.after += big.size
  return { src: `/media/${name}.webp`, sm: smPath, w: big.width, h: big.height }
}

const totals = { before: 0, after: 0 }
await Promise.all(Array.from({ length: 6 }, worker))
writeFileSync(path.join(root, 'src', 'content', 'media.json'), JSON.stringify(map, null, 1))
console.log(`\n${Object.keys(map).length} urls, ${bySource.size} files. ${(totals.before / 1048576).toFixed(1)}MB -> ${(totals.after / 1048576).toFixed(1)}MB`)

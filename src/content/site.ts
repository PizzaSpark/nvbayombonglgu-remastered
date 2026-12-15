import rawPages from './pages.raw.json'
import mediaMap from './media.json'

export type Block =
  | { t: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'li' | 'text' | 'figcaption' | 'blockquote' | 'td' | 'th'; text: string; links?: string[] }
  | { t: 'img'; src: string; alt: string }
  | { t: 'link'; href: string; text?: string }
  | { t: 'iframe' | 'video'; src: string }
  | { t: 'table'; rows: string[][] }

export type RawPage = { url: string; title: string; blocks: Block[]; bgs: string[] }
export const pages = rawPages as unknown as Record<string, RawPage>

type Asset = { src: string; sm: string; w: number; h: number }
const media = mediaMap as Record<string, Asset>

/** Optimized local copy of an original image URL (falls back to the original). */
export function img(url: string, size: 'lg' | 'sm' = 'lg') {
  const a = media[url]
  if (!a) return url
  return size === 'sm' ? a.sm : a.src
}
export function imgSize(url: string) {
  const a = media[url]
  return a && a.w ? { width: a.w, height: a.h } : {}
}
export const isImageUrl = (u: string) => /\.(png|jpe?g|webp|avif|gif|svg)(\?|$)/i.test(u) || u in media

export const ASSETS = {
  heroBg: 'https://images.pexels.com/videos/5022719/chocolate-hills-green-land-nature-drone-philippines-5022719.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200',
  townHallBg: 'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=2800,h=1062,fit=crop/YX4xo6W32yHjOboq/dc-1-AGBb58NqZltQqL01.jpg',
  townSeal: 'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=768,h=766,fit=crop/YX4xo6W32yHjOboq/bay-gg-dWxOoNMrGVIB5XED.png',
  bagongPilipinas: 'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=375,h=362,fit=crop/YX4xo6W32yHjOboq/logo-bagong-pilipinas-2-mP439zr486Hn4yqk.png',
  tgbName: 'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=768,h=740,fit=crop/YX4xo6W32yHjOboq/tgb-name-A0xj054Pwlsl7W8N.png',
  phSeal: 'https://assets.zyrosite.com/YX4xo6W32yHjOboq/ph_seal-Yg2y8zxq22tMlRlX.png',
  mayorPhoto: 'https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=768,h=757,fit=crop/YX4xo6W32yHjOboq/tony-1-A3Q7LK3aV4ujWnJr.png',
  tourismLogo: 'https://ik.imagekit.io/BayombongLGU/Website/Tourism/IMAGES/tourismlogo.png?updatedAt=1790560616139',
  lovePh: 'https://ik.imagekit.io/BayombongLGU/Website/Tourism/IMAGES/love-philippines-seeklogo.png?updatedAt=1790560616006',
  aerials: [
    'https://assets.zyrosite.com/cdn-cgi/image/format=auto,fit=crop/YX4xo6W32yHjOboq/dji_0127-mePJlrWQVZUbk9j5.JPG',
    'https://assets.zyrosite.com/cdn-cgi/image/format=auto,fit=crop/YX4xo6W32yHjOboq/dji_0129-AQEZNR6W7NtZvbeM.JPG',
    'https://assets.zyrosite.com/cdn-cgi/image/format=auto,fit=crop/YX4xo6W32yHjOboq/dji_0126-dOqDzKjpL7S6BZpw.JPG',
  ],
}

export type Office = { slug: string; name: string; abbr?: string }
export const OFFICES: Office[] = [
  { slug: 'hrmo', name: 'Human Resource and Management Office', abbr: 'HRMO' },
  { slug: 'moa', name: 'Municipal Accounting Office', abbr: 'MOA' },
  { slug: 'magro', name: 'Municipal Agriculture Office', abbr: 'MAGRO' },
  { slug: 'masso', name: "Municipal Assessor's Office", abbr: 'MASSO' },
  { slug: 'mbo', name: 'Municipal Budget Office', abbr: 'MBO' },
  { slug: 'mbplo', name: 'Municipal Business Permit and Licensing Office', abbr: 'MBPLO' },
  { slug: 'mcro', name: "Municipal Civil Registrar's Office", abbr: 'MCRO' },
  { slug: 'mdrrmo', name: 'Municipal Disaster Risk Reduction and Management Office', abbr: 'MDRRMO' },
  { slug: 'meo', name: 'Municipal Engineering Office', abbr: 'MEO' },
  { slug: 'meeo', name: 'Municipal Economic Enterprise Office', abbr: 'MEEO' },
  { slug: 'menro', name: 'Municipal Environment and Natural Resources Office', abbr: 'MENRO' },
  { slug: 'mgso', name: 'Municipal General Service Office', abbr: 'MGSO' },
  { slug: 'mho', name: 'Municipal Health Office', abbr: 'MHO' },
  { slug: 'mayors-office', name: "Municipal Mayor's Office" },
  { slug: 'mpdo', name: 'Municipal Planning & Development Office', abbr: 'MPDO' },
  { slug: 'mswd', name: "Municipal Social Welfare & Development Office", abbr: 'MSWD' },
  { slug: 'mto', name: "Municipal Treasurer's Office", abbr: 'MTO' },
  { slug: 'osca', name: 'Office for Senior Citizens Affairs', abbr: 'OSCA' },
]
export const officeBySlug = Object.fromEntries(OFFICES.map((o) => [o.slug, o]))

/** Menu exactly as on the original site (labels kept verbatim for Classic). */
export type NavItem = { label: string; to: string; external?: boolean; children?: NavItem[] }
export const CLASSIC_NAV: NavItem[] = [
  { label: 'Home', to: '/' },
  {
    label: 'About us', to: '/about-us', children: [
      { label: 'List of LGU Officials', to: '/list-of-lgu-officials' },
      { label: 'Mayor’s Corner', to: '/mayors-corner' },
      { label: 'Mission Vision', to: '/mission-vision' },
      { label: 'Official Seal and Symbol', to: '/official-seal-and-symbol' },
    ],
  },
  {
    label: 'Online Business Transaction', to: '/clearance-permits', children: [
      { label: 'Online Transactions', to: 'https://www.filipizen.com/partners/nuevavizcaya_bayombong', external: true },
      { label: 'Business Permit and Licensing', to: '/business-permit-and-licensing' },
      { label: 'Downloadables', to: '/downloadables' },
    ],
  },
  {
    label: 'Local Offices', to: '/contact', children: OFFICES.map((o) => ({
      label: o.slug === 'mdrrmo' ? 'Municipal Disaster Risk Reduction And Management Office ( MDRRMO)' : o.abbr ? `${pages[o.slug].title.replace(/ - nvbayombonglgu\.com$/, '')}` : o.name,
      to: `/${o.slug}`,
    })),
  },
  { label: 'Tourism', to: '/tourism' },
  { label: 'Contact', to: '/contact' },
]

export const TOURISM_NAV: NavItem[] = [
  { label: 'HOME', to: '/tourism' },
  { label: 'ABOUT', to: '/tourism-about' },
  { label: 'TOURIST ATTRACTIONS', to: '/tourist-attractions' },
  { label: 'FESTIVALS', to: '/festival-events' },
  { label: 'TRAVEL INFO', to: '/travel-info' },
  { label: 'FOOD & DINING', to: '/food-dining' },
  { label: 'ACCOMODATIONS', to: '/tourism-accomodations' },
]
export const TOURISM_SLUGS = new Set([
  'tourism', 'tourism-about', 'tourist-attractions', 'festival-events', 'travel-info', 'food-dining',
  'tourism-accomodations', 'history-and-cultural-heritage', 'geography-and-location-map',
  'demographic-and-economic-profile', 'tourism-mission-vision',
])

/** Map original-site URLs to routes in this app. */
const urlToRoute: Record<string, string> = {
  'https://nvbayombonglgu.com/': '/',
  'https://nvbayombonglgu.com/?p=2649': '/business-permit-and-licensing',
  'https://nvbayombonglgu.com/?p=2658': '/downloadables',
  'https://nvbayombonglgu.com/?p=3849': '/food-dining',
}
for (const [slug, p] of Object.entries(pages)) if (slug !== 'home') urlToRoute[p.url] = `/${slug}`
export function route(href: string): { to: string; internal: boolean } {
  const key = href.split('#')[0]
  if (urlToRoute[key]) return { to: urlToRoute[key], internal: true }
  if (urlToRoute[key + '/']) return { to: urlToRoute[key + '/'], internal: true }
  return { to: href, internal: false }
}

export function classicTitle(slug: string) {
  return (pages[slug]?.title ?? 'nvbayombonglgu.com').replace(/&#8217;|’/g, '’')
}

/** Fix the encoding glitches present on the live site (e.g. "u20b1" instead of ₱). */
export function clean(s: string) {
  return s
    .replace(/u20b1\s?/g, '₱')
    .replace(/u2192/g, '→')
    .replace(/u00b0/g, '°')
    .replace(/�/g, '–')
    .replace(/[ \t]+\n/g, '\n')
    .trim()
}
export const unquote = (s: string) => s.replace(/^[\s“"”]+|[\s“"”]+$/g, '')

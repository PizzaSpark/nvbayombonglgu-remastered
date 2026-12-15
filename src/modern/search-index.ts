import { OFFICES } from '@/content/site'
import type { Content } from '@/content/structured'

export type SearchItem = { group: string; label: string; hint?: string; to: string; external?: boolean; keywords?: string }

export const PAGE_LINKS: { label: string; to: string; hint: string }[] = [
  { label: 'Home', to: '/', hint: 'Overview & history' },
  { label: 'About Bayombong', to: '/about-us', hint: 'Government & identity' },
  { label: 'LGU Officials', to: '/list-of-lgu-officials', hint: 'Vice mayor & Sangguniang Bayan' },
  { label: "Mayor's Corner", to: '/mayors-corner', hint: 'Message & achievements' },
  { label: 'Mission & Vision', to: '/mission-vision', hint: 'What the LGU commits to' },
  { label: 'Official Seal & Symbol', to: '/official-seal-and-symbol', hint: 'What the seal means' },
  { label: 'Online Business Transactions', to: '/clearance-permits', hint: 'Permits, payments, forms' },
  { label: 'Business Permit & Licensing', to: '/business-permit-and-licensing', hint: 'Start or renew a business' },
  { label: 'Downloadable Forms', to: '/downloadables', hint: 'Applications & LBP forms' },
  { label: 'Local Offices', to: '/offices', hint: 'All 18 municipal offices' },
  { label: 'Tourism', to: '/tourism', hint: 'Discover the heart of Nueva Vizcaya' },
  { label: 'Tourist Attractions', to: '/tourist-attractions', hint: '13 places to visit' },
  { label: 'Festivals & Events', to: '/festival-events', hint: 'Bayongyong Festival & barangay fiestas' },
  { label: 'Travel Info', to: '/travel-info', hint: 'Getting here & around' },
  { label: 'Food & Dining', to: '/food-dining', hint: 'Restaurants & coffee shops' },
  { label: 'Accommodations', to: '/tourism-accomodations', hint: 'Hotels, inns & resorts' },
  { label: 'History & Cultural Heritage', to: '/history-and-cultural-heritage', hint: 'Tourism · About' },
  { label: 'Geography & Location', to: '/geography-and-location-map', hint: 'Tourism · About' },
  { label: 'Demographic & Economic Profile', to: '/demographic-and-economic-profile', hint: 'Tourism · About' },
  { label: 'Culture & Tourism Vision', to: '/tourism-mission-vision', hint: 'Tourism · About' },
  { label: 'Contact', to: '/contact', hint: 'Address, map & email directory' },
  { label: 'Emergency hotlines', to: '/contact', hint: 'MDRRMO, PNP, BFP, Red Cross, 911' },
  { label: 'Remaster report', to: '/stats', hint: 'Speed test, what changed, credits' },
]

export function buildIndex({ pages, attractions, downloads, eateries, lodgings, officials }: Content): SearchItem[] {
  const items: SearchItem[] = []
  for (const p of PAGE_LINKS) items.push({ group: 'Pages', label: p.label, hint: p.hint, to: p.to })
  items.push({ group: 'Services', label: 'Pay & transact online (Filipizen)', hint: 'Business permits, real property tax', to: 'https://www.filipizen.com/partners/nuevavizcaya_bayombong', external: true })
  for (const o of OFFICES) items.push({ group: 'Offices', label: o.name, hint: o.abbr, to: `/${o.slug}`, keywords: `${o.abbr ?? ''} ${pages[o.slug]?.title ?? ''}` })
  for (const d of downloads) items.push({ group: 'Forms & documents', label: d.title, hint: d.office, to: d.href, external: true })
  for (const o of officials) items.push({ group: 'Officials', label: o.name.replace(/^HON\. /, ''), hint: o.role, to: '/list-of-lgu-officials' })
  for (const a of attractions) items.push({ group: 'Attractions', label: titleCase(a.name), to: '/tourist-attractions' })
  for (const e of eateries) items.push({ group: 'Food & dining', label: e.name, hint: e.type, to: '/food-dining', keywords: e.address })
  for (const l of lodgings) items.push({ group: 'Places to stay', label: titleCase(l.name), hint: l.address, to: '/tourism-accomodations' })
  return items
}

export function titleCase(s: string) {
  if (s !== s.toUpperCase()) return s
  return s.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase()).replace(/\b(Of|And|&)\b/g, (m) => m.toLowerCase()).replace(/'S\b/g, "'s").replace(/\bSt\b/, 'St.').replace(/^St\.\./, 'St.')
}

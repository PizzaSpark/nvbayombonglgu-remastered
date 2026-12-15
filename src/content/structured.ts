// Turns the scraped page blocks into structured data. Both designs read from
// here, so Classic and Remastered always show the same information.
import { clean, unquote, isImageUrl, type Block, type RawPage } from './site'

type TextBlock = Extract<Block, { text: string }>
const isText = (b: Block): b is TextBlock => b.t !== 'link' && 'text' in b && typeof (b as TextBlock).text === 'string'
export type Section = {
  heading: string
  paras: string[]
  images: string[]
  links: { href: string; label?: string }[]
}
export type Official = { name: string; role: string; photo: string }
export type Download = { title: string; href: string; office: string }
export type Attraction = { name: string; photo: string; detail?: string }
export type Eatery = { n: string; name: string; type: string; address: string }
export type Lodging = { n: string; name: string; address: string; phone: string; email: string }

export const contact = {
  address: 'Municipal Compound, Barangay Don Mariano Marcos, Bayombong, Nueva Vizcaya',
  facebook: 'https://www.facebook.com/LGUBAYOMBONGNV/',
  emails: 'https://docs.google.com/spreadsheets/d/1a9vd1FMYF7ejQMidMUI0r61wkTTdwWbU/edit?usp=sharing&ouid=111916731508170929510&rtpof=true&sd=true',
  map: 'https://maps.google.com/maps?q=Municipal%20Hall%20of%20Bayombong&t=m&z=15&output=embed&iwloc=near',
  online: 'https://www.filipizen.com/partners/nuevavizcaya_bayombong',
}

/** Emergency hotlines. On the original these exist only inside a graphic on the Contact page. */
export const hotlines: { agency: string; name: string; numbers: string[]; note?: string }[] = [
  { agency: 'MDRRMO', name: 'Municipal Disaster Risk Reduction and Management Office', numbers: ['0917-658-4579'] },
  { agency: 'PNP', name: 'Philippine National Police', numbers: ['0915-311-6455'] },
  { agency: 'BFP', name: 'Bureau of Fire Protection', numbers: ['0915-172-1574'] },
  { agency: 'Red Cross', name: 'Philippine Red Cross', numbers: ['0917-507-9950'] },
  { agency: 'PDRRMO', name: 'Provincial Disaster Risk Reduction and Management Office', numbers: ['0917-122-7150', '911'], note: '911 works anywhere in Nueva Vizcaya' },
]
export const radioFrequency = '152.820 MHz'
export const tel = (n: string) => 'tel:' + (n.length <= 3 ? n : '+63' + n.replace(/\D/g, '').slice(1))

/** Builds every structured view of the scraped pages. Called once per content load. */
export function buildContent(pages: Record<string, RawPage>) {
  const blocks = (slug: string) => pages[slug]?.blocks ?? []

  /* ---------- Officials ---------- */
  const officials: Official[] = (() => {
    const out: Official[] = []
    const bs = blocks('list-of-lgu-officials')
    for (let i = 0; i < bs.length; i++) {
      const b = bs[i]
      if (b.t === 'img' && /zyrosite/.test(b.src)) {
        const n = bs[i + 1], r = bs[i + 2]
        if (n && r && isText(n) && isText(r)) out.push({ photo: b.src, name: n.text, role: r.text })
      }
    }
    return out
  })()

  /* ---------- Mayor ---------- */
  const mayor = (() => {
    const bs = blocks('mayors-corner')
    const name = bs.find((b) => b.t === 'h3' && /Bagasao/.test(b.text)) as TextBlock
    const message = bs.filter((b) => b.t === 'p' && b.text.length > 60).map((b) => (b as TextBlock).text)
    const achievements: { img: string; title: string }[] = []
    for (let i = 0; i < bs.length; i++) {
      const b = bs[i], n = bs[i + 1]
      if (b.t === 'img' && n?.t === 'h4' && !/tony|bay-gg|bagong/.test(b.src)) achievements.push({ img: b.src, title: n.text.replace(/\n/g, ' ').replace(/\s+/g, ' ') })
    }
    return { name: name?.text.replace(' ,', ',') ?? '', title: 'Municipal Mayor', term: '2022 - Present', message, achievements, facebook: 'https://www.facebook.com/TGBagasao2025' }
  })()

  /* ---------- Mission / Vision ---------- */
  const missionVision = (() => {
    const bs = blocks('mission-vision').filter(isText)
    const get = (h: string) => unquote(bs[bs.findIndex((b) => b.text === h) + 1]?.text ?? '')
    return { mission: get('OUR MISSION'), vision: get('OUR VISION') }
  })()

  /* ---------- Seal ---------- */
  const sealSymbols = blocks('official-seal-and-symbol')
    .filter((b): b is TextBlock => b.t === 'li')
    .map((b) => {
      const [title, ...rest] = b.text.split(':')
      return { title: title.trim(), text: rest.join(':').trim() }
    })

  /* ---------- Downloadables ---------- */
  const downloads: Download[] = (() => {
    const out: Download[] = []
    let office = ''
    let title = ''
    for (const b of blocks('downloadables')) {
      if (isText(b) && /DOWNLOAD(A)?BLE FORMS/i.test(b.text) && b.text !== 'DOWNLOADABLE FORMS') office = b.text.replace(/\s*DOWNLOAD\w* FORMS/i, '')
      else if (isText(b)) title = b.text
      else if (b.t === 'link' && office) out.push({ office, title, href: b.href })
    }
    return out
  })()

  /* ---------- Contact ---------- */

  /* ---------- History (home) ---------- */
  const history = blocks('home').filter((b): b is TextBlock => b.t === 'p').map((b) => b.text)

  /* ---------- Office pages: sections ---------- */
  const SECTION_H4 = /^(ORGANIZATIONAL (CHART|OUTCOME)|DOWNLOADABLE FORMS|RELEVANT ISSUANCES.*)$/
  function sectionsOf(slug: string): { title?: string; sections: Section[] } {
    const bs = blocks(slug)
    let title: string | undefined
    const sections: Section[] = []
    let cur: Section | null = null
    const start = (heading: string) => { cur = { heading, paras: [], images: [], links: [] }; sections.push(cur) }
    for (let i = 0; i < bs.length; i++) {
      const b = bs[i]
      if (b.t === 'h1') continue
      if (b.t === 'h2' || (b.t === 'h3' && !title && sections.length === 0 && /OFFICE/.test(b.text))) { title = b.text; continue }
      if (b.t === 'h3' || (b.t === 'h4' && SECTION_H4.test(b.text))) { start(b.text.replace(/:$/, '')); continue }
      if (!cur) start('')
      const s = cur!
      if (b.t === 'img') { s.images.push(b.src); continue }
      if (b.t === 'link') {
        const next = bs[i + 1]
        if (isImageUrl(b.href) && next?.t === 'img') continue // image wrapped in a lightbox link
        s.links.push({ href: b.href, label: b.text })
        continue
      }
      if (isText(b)) s.paras.push(clean(b.text))
    }
    return { title, sections: sections.filter((s) => s.heading || s.paras.length || s.images.length || s.links.length) }
  }

  /* ---------- Tourism ---------- */
  const tourismAbout = (() => {
    const bs = blocks('tourism-about')
    return {
      intro: (bs.find((b) => b.t === 'h5') as TextBlock)?.text ?? '',
      heritage: (bs.find((b) => b.t === 'p') as TextBlock)?.text ?? '',
      map: (bs.find((b) => b.t === 'img') as { src: string })?.src ?? '',
      links: bs.filter((b): b is Extract<Block, { t: 'link' }> => b.t === 'link' && /nvbayombonglgu\.com\/(history|geography|demographic|tourism-mission)/.test(b.href)),
    }
  })()

  const attractions: Attraction[] = (() => {
    const out: Attraction[] = []
    const bs = blocks('tourist-attractions')
    for (let i = 0; i < bs.length; i++) {
      const b = bs[i]
      if (b.t === 'img') {
        const prev = bs[i - 1], cap = bs[i + 1]
        out.push({ photo: b.src, detail: prev?.t === 'link' ? prev.href : undefined, name: cap && isText(cap) ? cap.text : '' })
      }
    }
    return out
  })()

  function after(bs: Block[], marker: string) {
    const i = bs.findIndex((b) => isText(b) && b.text === marker)
    return i < 0 ? [] : bs.slice(i + 1)
  }
  function chunk<T>(arr: T[], n: number) {
    const out: T[][] = []
    for (let i = 0; i + n <= arr.length; i += n) out.push(arr.slice(i, i + n))
    return out
  }

  const festivals = (() => {
    const bs = blocks('festival-events')
    const texts = (from: Block[], stop: (b: TextBlock) => boolean) => {
      const out: TextBlock[] = []
      for (const b of from) { if (!isText(b)) continue; if (stop(b)) break; out.push(b) }
      return out
    }
    const intro = bs.filter((b): b is TextBlock => b.t === 'p').slice(0, 2).map((b) => b.text)
    const activities = chunk(texts(after(bs, 'Description / Significance'), (b) => b.t === 'h3').map((b) => b.text), 3)
      .map(([n, name, desc]) => ({ n, name, desc }))
    const annualRaw = texts(after(bs, 'Municipal-wide celebrations observed every year'), (b) => b.t === 'h3')
    const annual: { name: string; when: string; desc: string }[] = []
    for (let i = 0; i < annualRaw.length; i++) if (annualRaw[i].t === 'h4') annual.push({ name: annualRaw[i].text, when: annualRaw[i + 1]?.text ?? '', desc: annualRaw[i + 2]?.text ?? '' })
    const fiestas = chunk(texts(after(bs, 'Date'), () => false).map((b) => b.text), 3).map(([barangay, festival, date]) => ({ barangay, festival, date }))
    return { intro, activities, annual, fiestas }
  })()

  const travel = (() => {
    const bs = blocks('travel-info').filter(isText).map((b) => ({ ...b, text: clean(b.text) }))
    const intro = bs.find((b) => b.t === 'p' && b.text.startsWith('Bayombong, the capital'))?.text ?? ''
    const modes: { name: string; facts: [string, string][]; tip: string }[] = []
    for (let i = 0; i < bs.length; i++) {
      const b = bs[i]
      if (b.t === 'h4' && /^(By |Local Transport)/.test(b.text)) {
        const lines = bs[i + 1].text.split('\n').map((s) => s.trim()).filter(Boolean)
        const facts: [string, string][] = []
        for (let j = 0; j + 1 < lines.length; j += 2) facts.push([lines[j].replace(/:$/, ''), lines[j + 1]])
        modes.push({ name: b.text, facts, tip: bs[i + 2]?.t === 'p' ? bs[i + 2].text : '' })
      }
    }
    const seasons = [
      { name: 'Best Season', badge: 'Highly Recommended', months: 'November - February', desc: '' },
      { name: 'Shoulder Season', badge: 'Good', months: 'March - May', desc: '' },
      { name: 'Wet Season', badge: 'Plan Carefully', months: 'June - October', desc: '' },
    ]
    seasons.forEach((s) => {
      const i = bs.findIndex((b) => b.text === s.months)
      s.desc = bs[i + 1]?.text ?? ''
    })
    const nearbyStart = bs.findIndex((b) => b.text === 'Highlights')
    const nearby = chunk(bs.slice(nearbyStart + 1, bs.findIndex((b) => b.text === 'Practical Information')).map((b) => b.text), 4)
      .map(([place, distance, time, highlight]) => ({ place, distance, time, highlight }))
    const practical = bs.slice(bs.findIndex((b) => b.text === 'Contact, hour, and essentials for your visit') + 1)
      .filter((b) => b.t === 'p').map((b) => { const [label, ...rest] = b.text.split('\n'); return { label, lines: rest } })
    return { intro, modes, seasons, nearby, practical }
  })()

  const eateries: Eatery[] = (() => {
    const bs = after(blocks('food-dining'), 'Address').filter(isText)
    const out: Eatery[] = []
    const seen = new Set<string>()
    // The original page repeats the list once per filter tab (All / Restaurant / Coffee Shop).
    for (let i = 0; i + 3 < bs.length; i++) {
      if (/^\d+$/.test(bs[i].text) && bs[i + 2].t === 'text') {
        const e = { n: '', name: bs[i + 1].text, type: bs[i + 2].text, address: bs[i + 3].text }
        i += 3
        const key = `${e.name}|${e.address}`
        if (seen.has(key)) continue
        seen.add(key)
        out.push({ ...e, n: String(out.length + 1) })
      }
    }
    return out
  })()
  const foodIntro = (blocks('food-dining').find((b) => b.t === 'h4') as TextBlock)?.text ?? ''

  const lodgings: Lodging[] = (() => {
    const bs = after(blocks('tourism-accomodations'), 'Description / Significance').filter(isText)
    return chunk(bs.map((b) => b.text), 3).map(([n, name, details]) => {
      const [address = '', phone = '', email = ''] = (details ?? '').split('\n').map((s) => s.trim())
      return { n, name, address, phone, email }
    })
  })()
  const lodgingIntro = (blocks('tourism-accomodations').filter((b) => b.t === 'p')[1] as TextBlock)?.text ?? ''

  /** Generic article pages (tourism "About" sub-pages). */
  function articleOf(slug: string) {
    return blocks(slug).filter((b) => !(b.t === 'link' && /tourism-about/.test(b.href)) && b.t !== 'h1')
  }

  return { pages, officials, mayor, missionVision, sealSymbols, downloads, history, sectionsOf, tourismAbout, attractions, festivals, travel, eateries, foodIntro, lodgings, lodgingIntro, articleOf }
}

export type Content = ReturnType<typeof buildContent>

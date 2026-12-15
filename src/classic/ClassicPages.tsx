import { Fragment, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { ASSETS, TOURISM_NAV, TOURISM_SLUGS, classicTitle, img, imgSize, isImageUrl, pages, route, type Block } from '@/content/site'
import { attractions, eateries, festivals, history, lodgings, officials, travel } from '@/content/structured'
import { useTitle } from '@/hooks/use-design'
import { ClassicLayout } from './ClassicLayout'

const pageName = (slug: string) => classicTitle(slug).replace(/ - nvbayombonglgu\.com$/, '')

function A({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const r = route(href)
  if (r.internal) return <Link to={r.to} className={className}>{children}</Link>
  return <a href={href} className={className}>{children}</a>
}

const ICON_PATHS: Record<string, string> = {
  MANDATE: 'M3 5h2v2H3zm4 0h14v2H7zM3 11h2v2H3zm4 0h14v2H7zm-4 6h2v2H3zm4 0h14v2H7z',
  VISION: 'M12 5C6 5 2 12 2 12s4 7 10 7 10-7 10-7-4-7-10-7zm0 11a4 4 0 110-8 4 4 0 010 8z',
  MISSION: 'M12 2a10 10 0 100 20 10 10 0 000-20zm0 16a6 6 0 110-12 6 6 0 010 12zm0-9a3 3 0 100 6 3 3 0 000-6z',
  DEFAULT: 'M2 18h20v2H2zm0-2 3-9 5 5 2-7 2 7 5-5 3 9z',
}
function BarIcon({ heading }: { heading: string }) {
  const key = Object.keys(ICON_PATHS).find((k) => heading.toUpperCase().startsWith(k)) ?? 'DEFAULT'
  return <svg viewBox="0 0 24 24" aria-hidden><path d={ICON_PATHS[key]} /></svg>
}

/** Renders scraped blocks the way the original Elementor pages lay them out. */
function Blocks({ blocks, office }: { blocks: Block[]; office?: boolean }) {
  const out: ReactNode[] = []
  let listBuf: string[] = []
  const flush = () => {
    if (listBuf.length) out.push(<ul key={`ul${out.length}`}>{listBuf.map((t, i) => <li key={i} className="c-li">{t}</li>)}</ul>)
    listBuf = []
  }
  blocks.forEach((b, i) => {
    if (b.t !== 'li') flush()
    const k = i
    switch (b.t) {
      case 'h1': break
      case 'h2': out.push(<h2 key={k} className={office ? 'c-page-title' : 'c-h'}>{b.text}</h2>); break
      case 'h3':
        out.push(office ? <div key={k} className="c-bar"><BarIcon heading={b.text} />{b.text}</div> : <h3 key={k} className="c-h">{b.text}</h3>)
        break
      case 'h4': case 'h5': case 'h6':
        out.push(office ? <p key={k} className="c-stmt">{b.text}</p> : <b.t key={k} className="c-h">{b.text}</b.t>)
        break
      case 'li': listBuf.push(b.text); break
      case 'p': case 'text': case 'figcaption': case 'blockquote': out.push(<p key={k} className="c-p">{b.text}</p>); break
      case 'img': {
        const prev = blocks[i - 1]
        const pic = <img className="c-block-img" src={img(b.src)} alt={b.alt} loading="lazy" {...imgSize(b.src)} />
        out.push(prev?.t === 'link' && isImageUrl(prev.href) ? <a key={k} href={img(prev.href)} target="_blank" rel="noreferrer">{pic}</a> : <Fragment key={k}>{pic}</Fragment>)
        break
      }
      case 'link': {
        const next = blocks[i + 1]
        if (isImageUrl(b.href) && next?.t === 'img') break
        if (b.href === '#') break
        out.push(<div key={k}><A href={b.href} className="c-btn">{b.text || 'Click here'}</A></div>)
        break
      }
      case 'iframe': out.push(<iframe key={k} className="c-map" src={b.src} loading="lazy" title="map" />); break
      case 'table': out.push(<table key={k} className="c-table"><tbody>{b.rows.map((r, j) => <tr key={j}>{r.map((c, n) => <td key={n}>{c}</td>)}</tr>)}</tbody></table>); break
    }
  })
  flush()
  return <>{out}</>
}

export function ClassicHome() {
  useTitle(classicTitle('home'))
  return (
    <ClassicLayout transparent>
      <section className="c-hero" style={{ backgroundImage: `url(${img(ASSETS.heroBg)})` }}>
        <img className="c-hero-seal" src={img(ASSETS.townSeal, 'sm')} alt="Bay Gg DWxOoNMrGVIB5XED" />
        <h4>The Official Website of the Municipality of Bayombong, Nueva Vizcaya</h4>
        <img className="c-hero-bp" src={img(ASSETS.bagongPilipinas, 'sm')} alt="Logo Bagong Pilipinas 2 MP439zr486Hn4yqk" />
      </section>
      <section className="c-banner" style={{ backgroundImage: `url(${img(ASSETS.townHallBg)})` }}>
        <img src={img(ASSETS.tgbName)} alt="Tgb Name A0xj054Pwlsl7W8N" />
      </section>
      <h2 className="c-script-title">History of Bayombong</h2>
      <div className="c-history">{history.map((p, i) => <p key={i}>{p}</p>)}</div>
      <div className="c-home-media">
        <iframe loading="lazy" src="https://maps.google.com/maps?q=bayombong&t=m&z=11&output=embed&iwloc=near" title="bayombong" />
        {ASSETS.aerials.map((a) => (
          <a key={a} href={img(a)} target="_blank" rel="noreferrer"><img src={img(a, 'sm')} alt="Dji" loading="lazy" /></a>
        ))}
      </div>
    </ClassicLayout>
  )
}

function TourismNav() {
  return (
    <nav className="c-tourism-nav">
      {TOURISM_NAV.map((n) => <NavLink key={n.to} to={n.to} end>{n.label}</NavLink>)}
      {['GALLERY', 'NEWS', 'SERVICES', 'RESOURCES', 'STATISTICS', 'FEEDBACK & INQUIRY', 'TRANSPARENCY & GOVERNANCE'].map((l) => <a key={l} href="#">{l}</a>)}
    </nav>
  )
}

function TourismBody({ slug }: { slug: string }) {
  const p = pages[slug]
  switch (slug) {
    case 'tourism':
      return (
        <div className="c-tourism-hero" style={{ ['--hero' as string]: `url(${img(ASSETS.heroBg)})` }}>
          <img src={img(ASSETS.tourismLogo, 'sm')} alt="" width={180} />
          <h1>BAYOMBONG</h1>
          <h2>Discover the Heart of Nueva Vizcaya</h2>
          <Link className="c-btn" to="/tourist-attractions">EXPLORE ATTRACTIONS</Link>{' '}
          <Link className="c-btn" to="/travel-info">PLAN YOUR VISIT</Link>
          <h4 style={{ marginTop: 30 }}>Message from Mayor</h4>
          <img src={img(ASSETS.lovePh, 'sm')} alt="" width={160} />
        </div>
      )
    case 'tourist-attractions':
      return (
        <div className="c-page">
          <h1 className="c-page-title">TOURIST ATTRACTIONS</h1>
          <div className="c-grid3">
            {attractions.map((a) => <figure key={a.name} className="c-attr"><div className="ph" /><figcaption>{a.name}</figcaption></figure>)}
          </div>
        </div>
      )
    case 'festival-events':
      return (
        <div className="c-page">
          <h1 className="c-page-title">Festival &amp; Events</h1>
          {festivals.intro.map((t) => <p key={t} className="c-p">{t}</p>)}
          <h3 className="c-h">Bayongyong Festival</h3>
          <table className="c-table"><thead><tr><th>#</th><th>Activity</th><th>Description / Significance</th></tr></thead>
            <tbody>{festivals.activities.map((a) => <tr key={a.n}><td>{a.n}</td><td>{a.name}</td><td>{a.desc}</td></tr>)}</tbody></table>
          <h3 className="c-h">Annual Events of Bayombong</h3>
          {festivals.annual.map((a, i) => <div key={i}><h4 className="c-h">{a.name}</h4><p className="c-p"><b>{a.when}</b><br />{a.desc}</p></div>)}
          <h3 className="c-h">Fiestas of the 25 Barangays</h3>
          <table className="c-table"><thead><tr><th>Barangay</th><th>Festival / Fiesta</th><th>Date</th></tr></thead>
            <tbody>{festivals.fiestas.map((f) => <tr key={f.barangay}><td>{f.barangay}</td><td>{f.festival}</td><td>{f.date}</td></tr>)}</tbody></table>
        </div>
      )
    case 'travel-info':
      return (
        <div className="c-page">
          <h1 className="c-page-title">Travel Information</h1>
          <p className="c-p">{travel.intro}</p>
          <h3 className="c-h">How to Get to Bayombong</h3>
          {travel.modes.map((m) => <div key={m.name}><h4 className="c-h">{m.name}</h4><p className="c-p">{m.facts.map((f) => `${f[0]}: ${f[1]}`).join('\n')}</p><p className="c-p"><i>{m.tip}</i></p></div>)}
          <h3 className="c-h">Best Time to Visit</h3>
          {travel.seasons.map((s) => <p key={s.name} className="c-p"><b>{s.name === 'Best Season' ? 'Beast Season' : s.name}</b> ({s.badge}) — {s.months}<br />{s.desc}</p>)}
          <table className="c-table"><thead><tr><th>Destination</th><th>Distance</th><th>Travel Time</th><th>Highlights</th></tr></thead>
            <tbody>{travel.nearby.map((n) => <tr key={n.place}><td>{n.place}</td><td>{n.distance}</td><td>{n.time}</td><td>{n.highlight}</td></tr>)}</tbody></table>
          <h3 className="c-h">Practical Information</h3>
          {travel.practical.map((p) => <p key={p.label} className="c-p"><b>{p.label}</b>{'\n' + p.lines.join('\n')}</p>)}
        </div>
      )
    case 'food-dining':
      return (
        <div className="c-page">
          <h1 className="c-page-title">Food &amp; Dining</h1>
          <table className="c-table"><thead><tr><th>#</th><th>Establishment</th><th>Type</th><th>Address</th></tr></thead>
            <tbody>{eateries.map((e) => <tr key={e.n}><td>{e.n}</td><td>{e.name}</td><td>{e.type}</td><td>{e.address}</td></tr>)}</tbody></table>
        </div>
      )
    case 'tourism-accomodations':
      return (
        <div className="c-page">
          <h1 className="c-page-title">Accomodations</h1>
          <h4 className="c-h">Hotel/ Inn / Lodge Listings</h4>
          <table className="c-table"><thead><tr><th>#</th><th>Activity</th><th>Description / Significance</th></tr></thead>
            <tbody>{lodgings.map((l) => <tr key={l.n}><td>{l.n}</td><td>{l.name}</td><td>{[l.address, l.phone, l.email].join('\n')}</td></tr>)}</tbody></table>
        </div>
      )
    default:
      return <div className="c-page"><h1 className="c-page-title">{pageName(slug)}</h1><Blocks blocks={p.blocks} /></div>
  }
}

export function ClassicPage({ slug }: { slug: string }) {
  useTitle(classicTitle(slug))
  const p = pages[slug]
  const name = pageName(slug)
  if (TOURISM_SLUGS.has(slug)) {
    return <ClassicLayout breadcrumb={name}><TourismNav /><TourismBody slug={slug} /></ClassicLayout>
  }
  if (slug === 'list-of-lgu-officials') {
    return (
      <ClassicLayout breadcrumb={name}>
        <div className="c-page">
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20 }}>
            <img src={img(ASSETS.townSeal, 'sm')} width={110} alt="" />
            <h4 className="c-h" style={{ fontSize: 28 }}>Sangguniang Bayan</h4>
            <img src={img(ASSETS.bagongPilipinas, 'sm')} width={110} alt="" />
          </div>
          <div className="c-officials">
            {officials.map((o, i) => (
              <Fragment key={o.name}>
                {i === 1 && <h2 className="c-h" style={{ gridColumn: '1 / -1' }}>Municipal Councilors</h2>}
                <div className={`c-official ${i === 0 ? 'is-vice' : ''}`}>
                  <img src={img(o.photo, 'sm')} alt="" loading="lazy" />
                  <h5>{o.name}</h5><h6>{o.role}</h6>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      </ClassicLayout>
    )
  }
  const isOffice = /OFFICE/i.test(name) || /\(/.test(name)
  const hasContent = p.blocks.some((b) => b.t !== 'h1')
  return (
    <ClassicLayout breadcrumb={name}>
      <div className="c-page">
        {!hasContent ? <><h1 className="c-wp-title">{name}</h1><div className="c-empty" /></> : <Blocks blocks={p.blocks} office={isOffice} />}
      </div>
    </ClassicLayout>
  )
}

import { useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ASSETS, CLASSIC_NAV, img } from '@/content/site'
import { GOV_LINKS } from '@/content/gov'
import './classic.css'

function MenuLink({ to, external, children, className }: { to: string; external?: boolean; children: ReactNode; className?: string }) {
  if (external) return <a href={to} className={className}>{children}</a>
  return <NavLink to={to} end className={({ isActive }) => [className, isActive ? 'active' : ''].join(' ')}>{children}</NavLink>
}

const Caret = () => (
  <svg width="10" height="10" viewBox="0 0 26 16" aria-hidden><path fill="currentColor" d="M13 16 0 3l3-3 10 10L23 0l3 3z" /></svg>
)

export function ClassicLayout({ children, transparent, breadcrumb }: { children: ReactNode; transparent?: boolean; breadcrumb?: string }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  return (
    <div className="classic">
      <header className={`c-header ${transparent ? 'is-transparent' : ''}`}>
        <div className="c-header-bar">
          <Link to="/" className="c-govph">GOVPH</Link>
          <ul className="c-menu">
            {CLASSIC_NAV.map((item) => (
              <li key={item.label}>
                <MenuLink to={item.to}>{item.label}{item.children && <Caret />}</MenuLink>
                {item.children && (
                  <ul className="c-sub">
                    {item.children.map((c) => (
                      <li key={c.label}><MenuLink to={c.to} external={c.external}>{c.label}</MenuLink></li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <button className="c-burger" aria-label="Main menu toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
            <svg width="18" height="14" viewBox="0 0 18 14" aria-hidden><path d="M0 0h18v2H0zM0 6h18v2H0zM0 12h18v2H0z" /></svg>
          </button>
          <div className="c-header-spacer" style={{ width: 150 }} />
        </div>
        <nav className={`c-mobile ${open ? 'open' : ''}`} onClick={() => setOpen(false)}>
          {CLASSIC_NAV.map((item) => (
            <div key={item.label}>
              <MenuLink to={item.to}>{item.label}</MenuLink>
              {item.children && (
                <div className="c-mobile-sub">
                  {item.children.map((c) => <MenuLink key={c.label} to={c.to} external={c.external}>{c.label}</MenuLink>)}
                </div>
              )}
            </div>
          ))}
        </nav>
        {!transparent && (
          <div className="c-breadcrumbs">
            {pathname === '/' ? <span>Home</span> : <><Link to="/">🏠 Home</Link> &nbsp;&gt;&nbsp; <span>{breadcrumb}</span></>}
          </div>
        )}
      </header>
      <main id="content">{children}</main>
      <footer className="c-footer">
        <div className="c-footer-grid">
          <div><a href={ASSETS.phSeal}><img src={img(ASSETS.phSeal, 'sm')} alt="" width={160} height={155} loading="lazy" /></a></div>
          <div>
            <h4>Republic of the Philippines</h4>
            <p>All content is in the public domain unless otherwise stated.</p>
          </div>
          <div>
            <h4>About GOVPH</h4>
            <p>Learn more about the Philippine government, its structure, how government works and the people behind it.</p>
          </div>
          <div>
            <h4>Government Links</h4>
            {GOV_LINKS.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
          </div>
        </div>
        <p style={{ maxWidth: 1200, margin: '24px auto 0', fontSize: 11, opacity: 0.6 }}>
          Rebuild of the original design for comparison — unofficial. Official site: <a href="https://nvbayombonglgu.com/" style={{ display: 'inline', textDecoration: 'underline' }}>nvbayombonglgu.com</a>
        </p>
      </footer>
    </div>
  )
}

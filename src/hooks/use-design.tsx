import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

export type Design = 'classic' | 'remastered'
const KEY = 'bayombong-design'

export type Theme = 'light' | 'dark'
type Ctx = { design: Design; setDesign: (d: Design) => void; toggle: () => void; theme: Theme; setTheme: (t: Theme) => void }
const DesignContext = createContext<Ctx | null>(null)

function initial(): Design {
  const q = new URLSearchParams(location.search).get('design')
  if (q === 'classic' || q === 'remastered') return q
  const saved = localStorage.getItem(KEY)
  return saved === 'classic' ? 'classic' : 'remastered'
}

export function DesignProvider({ children }: { children: ReactNode }) {
  const [design, setDesignState] = useState<Design>(initial)
  const setDesign = useCallback((d: Design) => {
    localStorage.setItem(KEY, d)
    // Swap without a jarring jump when the browser supports view transitions.
    const doc = document as Document & { startViewTransition?: (cb: () => void) => void }
    if (doc.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) doc.startViewTransition(() => setDesignState(d))
    else setDesignState(d)
  }, [])
  const [theme, setThemeState] = useState<Theme>(() => {
    const t = localStorage.getItem('bayombong-theme')
    return t === 'dark' || (!t && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light'
  })
  const setTheme = useCallback((t: Theme) => { localStorage.setItem('bayombong-theme', t); setThemeState(t) }, [])
  const toggle = useCallback(() => setDesign(design === 'classic' ? 'remastered' : 'classic'), [design, setDesign])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.design = design
    root.classList.toggle('dark', design === 'remastered' && theme === 'dark')
    setFavicon(design)
  }, [design, theme])

  return <DesignContext.Provider value={{ design, setDesign, toggle, theme, setTheme }}>{children}</DesignContext.Provider>
}

export function useDesign() {
  const ctx = useContext(DesignContext)
  if (!ctx) throw new Error('useDesign must be used inside DesignProvider')
  return ctx
}

function setFavicon(design: Design) {
  const icon = design === 'classic'
    ? { href: '/classic/favicon-32.png', type: 'image/png', apple: '/classic/favicon-180.png', color: '#f3d97a' }
    : { href: '/favicon-remaster.svg', type: 'image/svg+xml', apple: '/apple-touch-remaster.png', color: '#123d2c' }
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')!
  link.href = icon.href
  link.type = icon.type
  document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]')!.href = icon.apple
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = icon.color
}

/** Sets the tab title; each design passes its own wording. */
export function useTitle(title: string) {
  useEffect(() => {
    document.title = title
  }, [title])
}

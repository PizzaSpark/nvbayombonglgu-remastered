import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import routeMap from '@/content/routes.json'

/* The original design is a 1:1 static mirror under /classic/ (see
   scripts/mirror-classic.py). This app is the remaster; switching designs
   moves between the two copies of the same page. */
export type Design = 'classic' | 'remastered'
export const DESIGN_KEY = 'bayombong-design'
const CLASSIC = new Set(Object.values(routeMap as Record<string, string>))

/** The mirrored original of an app path. */
export function classicHref(pathname: string) {
  const slug = pathname.replace(/^\/+|\/+$/g, '')
  if (!slug) return '/classic/'
  return CLASSIC.has(slug) ? `/classic/${slug}/` : '/classic/'
}

export type Theme = 'light' | 'dark'
type Ctx = { design: Design; toggle: () => void; theme: Theme; setTheme: (t: Theme) => void }
const DesignContext = createContext<Ctx | null>(null)

export function DesignProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    const t = localStorage.getItem('bayombong-theme')
    return t === 'dark' || (!t && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light'
  })
  const setTheme = useCallback((t: Theme) => { localStorage.setItem('bayombong-theme', t); setThemeState(t) }, [])
  const toggle = useCallback(() => {
    localStorage.setItem(DESIGN_KEY, 'classic')
    location.assign(classicHref(location.pathname))
  }, [])

  useEffect(() => {
    localStorage.setItem(DESIGN_KEY, 'remastered')
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return <DesignContext.Provider value={{ design: 'remastered', toggle, theme, setTheme }}>{children}</DesignContext.Provider>
}

export function useDesign() {
  const ctx = useContext(DesignContext)
  if (!ctx) throw new Error('useDesign must be used inside DesignProvider')
  return ctx
}

/** Sets the tab title. */
export function useTitle(title: string) {
  useEffect(() => {
    document.title = title
  }, [title])
}

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'

type Pt = { x: number; y: number }
type Sample = Pt & { t: number }

// Is p inside triangle abc (barycentric sign test)
function inTriangle(p: Pt, a: Pt, b: Pt, c: Pt) {
  const s = (p1: Pt, p2: Pt, p3: Pt) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y)
  const d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a)
  const neg = d1 < 0 || d2 < 0 || d3 < 0
  const pos = d1 > 0 || d2 > 0 || d3 > 0
  return !(neg && pos)
}

/**
 * "Safe triangle" for hover mega-menus. While a submenu is open, a pointer
 * travelling diagonally from its trigger toward the open panel can cross a
 * neighbouring trigger. Radix would switch menus there; this hook swallows
 * those hovers while the pointer stays inside the triangle formed by where it
 * was a moment ago and the panel's top corners. If the pointer actually rests
 * on the neighbour, it switches after a short pause, as expected.
 */
export function useSafeTriangle() {
  const [value, setValue] = useState('')
  const valueRef = useRef(value)
  valueRef.current = value
  const trail = useRef<Sample[]>([])
  const hovered = useRef<string | null>(null)
  const timer = useRef(0)

  useEffect(() => {
    const onMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const t = trail.current
      t.push({ x: e.clientX, y: e.clientY, t: e.timeStamp })
      if (t.length > 12) t.shift()
    }
    addEventListener('pointermove', onMove, { passive: true })
    return () => { removeEventListener('pointermove', onMove); clearTimeout(timer.current) }
  }, [])

  const headingToPanel = useCallback((p: Pt) => {
    const panel = document.querySelector<HTMLElement>('[data-slot="navigation-menu-content"][data-state="open"]')
    if (!panel) return false
    const r = panel.getBoundingClientRect()
    // Apex: where the pointer was ~100ms ago (or its previous sample).
    const t = trail.current
    const prev = t.filter((s) => s.x !== p.x || s.y !== p.y)
    const now = performance.now()
    const apex = prev.find((s) => now - s.t < 120) ?? prev[prev.length - 1]
    if (!apex || p.y < apex.y - 1) return false // moving up/away
    const pad = 12
    return inTriangle(p, { x: apex.x, y: apex.y - 4 }, { x: r.left - pad, y: r.top }, { x: r.right + pad, y: r.top })
  }, [])

  const later = (fn: () => void, ms: number) => {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(fn, ms)
  }

  /** Props for each NavigationMenuTrigger. */
  const triggerProps = useCallback((item: string) => ({
    onPointerEnter: () => { hovered.current = item },
    onPointerMove: (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      hovered.current = item
      const open = valueRef.current
      if (open && open !== item && headingToPanel({ x: e.clientX, y: e.clientY })) {
        e.preventDefault() // skip Radix's switch
        later(() => { if (hovered.current === item) setValue(item) }, 220)
      }
    },
    onPointerLeave: (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (hovered.current === item) hovered.current = null
      // Leaving a trigger toward the open panel: don't start Radix's 150ms close.
      const open = valueRef.current
      if (open && headingToPanel({ x: e.clientX, y: e.clientY })) {
        e.preventDefault()
        later(() => {
          const inPanel = document.querySelector('[data-slot="navigation-menu-content"][data-state="open"]:hover')
          if (!inPanel && valueRef.current === open) setValue(hovered.current ?? '')
        }, 350)
      }
    },
  }), [headingToPanel])

  const onValueChange = useCallback((v: string) => { clearTimeout(timer.current); setValue(v) }, [])

  return { value, onValueChange, triggerProps }
}

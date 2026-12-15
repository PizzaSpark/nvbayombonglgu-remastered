import { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { TooltipProvider } from '@/components/ui/tooltip'
import { DesignToggle } from '@/components/DesignToggle'

// Each design is its own chunk: visitors only download the one they are viewing.
const ClassicHome = lazy(() => import('@/classic/ClassicPages').then((m) => ({ default: m.ClassicHome })))
const ClassicPage = lazy(() => import('@/classic/ClassicPages').then((m) => ({ default: m.ClassicPage })))
const RemasteredHome = lazy(() => import('@/modern/RemasteredPages').then((m) => ({ default: m.RemasteredHome })))
const RemasteredPage = lazy(() => import('@/modern/RemasteredPages').then((m) => ({ default: m.RemasteredPage })))
const RemasteredNotFound = lazy(() => import('@/modern/RemasteredPages').then((m) => ({ default: m.RemasteredNotFound })))
import { pages } from '@/content/site'
import { DesignProvider, useDesign } from '@/hooks/use-design'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function Home() {
  const { design } = useDesign()
  return design === 'classic' ? <ClassicHome /> : <RemasteredHome />
}

function Page() {
  const { slug = '' } = useParams()
  const { design } = useDesign()
  const known = slug in pages || slug === 'offices'
  if (!known) return <RemasteredNotFound />
  if (design === 'classic' && slug !== 'offices') return <ClassicPage slug={slug} />
  return <RemasteredPage slug={slug} />
}

export default function App() {
  return (
    <DesignProvider>
      <TooltipProvider delayDuration={300}>
        <BrowserRouter>
          <ScrollToTop />
          <DesignToggle />
          <Suspense fallback={<div className="min-h-svh" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/:slug" element={<Page />} />
            <Route path="*" element={<RemasteredNotFound />} />
          </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </DesignProvider>
  )
}

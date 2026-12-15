import { QueryClient } from '@tanstack/react-query'
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister'
import {
  Outlet, RouterProvider, createRootRouteWithContext, createRoute, createRouter, lazyRouteComponent, notFound,
} from '@tanstack/react-router'
import { TooltipProvider } from '@/components/ui/tooltip'
import { DesignToggle } from '@/components/DesignToggle'
import { contentQuery } from '@/content/query'
import routeMap from '@/content/routes.json'
import { DesignProvider } from '@/hooks/use-design'

/* Data: the scraped site content is one hashed JSON file. TanStack Query fetches
   it once, keeps it in memory for the session and persists it to localStorage,
   so repeat visits render instantly with no network wait. */
const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, gcTime: 1000 * 60 * 60 * 24 * 7 } } })
const persister = createSyncStoragePersister({ storage: window.localStorage, key: 'bayombong-cache' })

/* Routes: TanStack Router. Every route waits on the content (already cached
   after the first visit), and links preload their page on hover or focus. */
const SPA_ONLY = new Set(['offices', 'stats'])
const KNOWN = new Set([...Object.values(routeMap as Record<string, string>), ...SPA_ONLY])

const rootRoute = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: ({ context }) => context.queryClient.ensureQueryData(contentQuery),
  component: () => (
    <>
      <DesignToggle />
      <Outlet />
    </>
  ),
  notFoundComponent: lazyRouteComponent(() => import('@/modern/RemasteredPages'), 'RemasteredNotFound'),
  pendingComponent: () => <div className="min-h-svh" />,
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: lazyRouteComponent(() => import('@/modern/RemasteredPages'), 'RemasteredHome'),
})

const PageView = lazyRouteComponent(() => import('@/modern/RemasteredPages'), 'RemasteredPage')
const pageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '$slug',
  beforeLoad: ({ params }) => {
    if (!KNOWN.has(params.slug) || params.slug === 'home') throw notFound()
  },
  component: function Page() {
    const { slug } = pageRoute.useParams()
    return <PageView slug={slug} />
  },
})

const router = createRouter({
  routeTree: rootRoute.addChildren([indexRoute, pageRoute]),
  context: { queryClient },
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0, // freshness is TanStack Query's job
  scrollRestoration: true,
  defaultPendingMinMs: 0,
})

export default function App() {
  return (
    <PersistQueryClientProvider client={queryClient} persistOptions={{ persister, maxAge: 1000 * 60 * 60 * 24 * 7 }}>
      <DesignProvider>
        <TooltipProvider delayDuration={300}>
          <RouterProvider router={router} />
        </TooltipProvider>
      </DesignProvider>
    </PersistQueryClientProvider>
  )
}

import { queryOptions, useSuspenseQuery } from '@tanstack/react-query'
// Emitted as its own content-hashed file, so it is fetched once and cached forever.
import pagesUrl from './pages.raw.json?url'
import { buildContent, type Content } from './structured'
import type { RawPage } from './site'

export const contentQuery = queryOptions({
  queryKey: ['content', pagesUrl],
  queryFn: async ({ signal }) => {
    const res = await fetch(pagesUrl, { signal })
    if (!res.ok) throw new Error(`Content failed to load (${res.status})`)
    return (await res.json()) as Record<string, RawPage>
  },
  staleTime: Infinity,
  gcTime: Infinity,
})

const built = new WeakMap<object, Content>()

/** All site content, parsed. Route loaders make sure it is loaded before render. */
export function useContent(): Content {
  const { data } = useSuspenseQuery(contentQuery)
  let c = built.get(data)
  if (!c) built.set(data, (c = buildContent(data)))
  return c
}

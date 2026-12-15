import { useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowUpRight, Briefcase, Code2, Gauge, Globe, ImageDown, Layers, MapPin, Moon, MousePointerClick, Phone, Play, RotateCcw,
  Search, ShieldCheck, Smartphone, Sparkles, Timer, ToggleRight, Wrench, Zap,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import stats from '@/content/stats.json'
import { Container, PageHeader, SectionTitle } from '../ui'
import { cn } from '@/lib/utils'

const ORIGINAL = 'https://nvbayombonglgu.com/'

/* ---------------- Live speed test ---------------- */

type Lane = { state: 'idle' | 'loading' | 'done'; ms: number; src?: string }
const idle: Lane = { state: 'idle', ms: 0 }

/** Loads a page in an iframe and resolves with the time until it finished loading.
 *  For the remaster, "finished" also waits for its content-rendered signal. */
function timeFrame(frame: HTMLIFrameElement, src: string, waitForReady: boolean, onTick: (ms: number) => void) {
  return new Promise<number>((resolve) => {
    const t0 = performance.now()
    let loaded = false
    let ready = !waitForReady
    let raf = 0
    const tick = () => { onTick(performance.now() - t0); raf = requestAnimationFrame(tick) }
    const finish = () => {
      if (!loaded || !ready) return
      cancelAnimationFrame(raf)
      removeEventListener('message', onMsg)
      clearTimeout(timeout)
      resolve(performance.now() - t0)
    }
    const onMsg = (e: MessageEvent) => {
      if (e.origin === location.origin && e.source === frame.contentWindow && e.data?.type === 'bayombong-ready') { ready = true; finish() }
    }
    const timeout = setTimeout(() => { loaded = ready = true; finish() }, 60000)
    addEventListener('message', onMsg)
    frame.onload = () => { loaded = true; finish() }
    raf = requestAnimationFrame(tick)
    frame.src = src
  })
}

function fmt(ms: number) {
  return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`
}

function LanePanel({ label, sub, lane, frameRef, tone }: { label: string; sub: string; lane: Lane; frameRef: React.RefObject<HTMLIFrameElement | null>; tone: 'old' | 'new' }) {
  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <div>
          <p className="font-semibold">{label}</p>
          <p className="text-xs text-muted-foreground">{sub}</p>
        </div>
        <p className={cn('font-mono text-2xl font-semibold tabular-nums', lane.state === 'done' && (tone === 'new' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'))}>
          {lane.state === 'idle' ? '—' : fmt(lane.ms)}
        </p>
      </div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl border bg-muted">
        {/* 1280×800 page rendered at quarter scale */}
        <iframe ref={frameRef} title={`${label} preview`} className="pointer-events-none absolute top-0 left-0 h-[400%] w-[400%] origin-top-left scale-25 border-0 bg-white" loading="eager" />
        {lane.state === 'idle' && <div className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">Waiting to run</div>}
        {lane.state === 'loading' && <div className="absolute inset-x-0 bottom-0 h-1 animate-pulse bg-gold" />}
      </div>
    </div>
  )
}

function SpeedTest() {
  const [orig, setOrig] = useState<Lane>(idle)
  const [rem, setRem] = useState<Lane>(idle)
  const [running, setRunning] = useState(false)
  const oRef = useRef<HTMLIFrameElement>(null)
  const rRef = useRef<HTMLIFrameElement>(null)

  async function run() {
    if (!oRef.current || !rRef.current) return
    setRunning(true)
    setOrig({ state: 'loading', ms: 0 })
    setRem(idle)
    // Plain URLs, exactly as a visitor would open them: a cache-busting query string
    // would skip the original site's page cache and make it look slower than it is.
    // One at a time so the two pages never compete for bandwidth.
    const o = await timeFrame(oRef.current, ORIGINAL, false, (ms) => setOrig({ state: 'loading', ms }))
    setOrig({ state: 'done', ms: o })
    setRem({ state: 'loading', ms: 0 })
    const r = await timeFrame(rRef.current, '/', true, (ms) => setRem({ state: 'loading', ms }))
    setRem({ state: 'done', ms: r })
    setRunning(false)
  }

  const done = orig.state === 'done' && rem.state === 'done'
  const ratio = done && rem.ms > 0 ? orig.ms / rem.ms : 0

  return (
    <Card className="gap-6 p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 font-heading text-2xl font-semibold"><Timer className="size-6 text-gold" /> Live speed test</p>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Loads the official homepage, then the remastered homepage, one after the other in your own browser and on your own connection, and times each until the page has fully loaded.</p>
        </div>
        <Button size="lg" className="rounded-full" onClick={run} disabled={running}>
          {running ? <><Gauge className="animate-spin" /> Measuring…</> : done ? <><RotateCcw /> Run again</> : <><Play /> Run the test</>}
        </Button>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <LanePanel label="Original website" sub="nvbayombonglgu.com · WordPress + Elementor" lane={orig} frameRef={oRef} tone="old" />
        <LanePanel label="Remastered" sub="This site · Vite + React + TanStack" lane={rem} frameRef={rRef} tone="new" />
      </div>
      {done && (
        <p className="rounded-xl bg-accent px-4 py-3 text-center text-sm font-medium text-accent-foreground">
          {ratio >= 1.05
            ? <>The remaster finished loading <strong>{ratio.toFixed(1)}× faster</strong> on this run ({fmt(orig.ms)} → {fmt(rem.ms)}).</>
            : <>Both finished in about the same time on this run ({fmt(orig.ms)} vs {fmt(rem.ms)}). Run it again: the first run may include one-off connection setup.</>}
        </p>
      )}
      <p className="text-xs text-muted-foreground">Results vary with your network and what your browser has cached. The remaster’s time counts until its content has rendered, not only until its files have arrived.</p>
    </Card>
  )
}

/* ---------------- Measured numbers ---------------- */

type Row = { metric: string; original: number; remaster: number; unit: string; better: 'lower' | 'higher'; note?: string }

function value(n: number, unit: string) {
  if (unit === 'ms') return fmt(n)
  if (unit === 'KB') return n >= 1024 ? `${(n / 1024).toFixed(1)} MB` : `${Math.round(n)} KB`
  if (unit === 'MB') return `${n.toFixed(1)} MB`
  return `${n}${unit ? ` ${unit}` : ''}`
}

function Measured() {
  const rows = stats.rows as Row[]
  if (!rows.length) return null
  return (
    <section className="mt-20">
      <SectionTitle eyebrow="By the numbers" title="Original vs. remaster">{stats.how}</SectionTitle>
      <div className="overflow-hidden rounded-2xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-5">Measure</TableHead>
              <TableHead className="text-right">Original</TableHead>
              <TableHead className="text-right">Remaster</TableHead>
              <TableHead className="hidden w-[28%] md:table-cell">Difference</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => {
              const max = Math.max(r.original, r.remaster) || 1
              const win = r.better === 'lower' ? r.remaster < r.original : r.remaster > r.original
              const factor = r.better === 'lower' ? r.original / (r.remaster || 1) : r.remaster / (r.original || 1)
              return (
                <TableRow key={r.metric}>
                  <TableCell className="pl-5 whitespace-normal">
                    <p className="font-medium">{r.metric}</p>
                    {r.note && <p className="text-xs text-muted-foreground">{r.note}</p>}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">{value(r.original, r.unit)}</TableCell>
                  <TableCell className={cn('text-right font-mono font-semibold tabular-nums', win && 'text-emerald-600 dark:text-emerald-400')}>{value(r.remaster, r.unit)}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="grid gap-1">
                      <div className="h-1.5 rounded-full bg-amber-500/70" style={{ width: `${(r.original / max) * 100}%` }} />
                      <div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${(r.remaster / max) * 100}%` }} />
                      {win && factor >= 1.1 && <span className="text-xs text-muted-foreground">{factor.toFixed(1)}× {r.better === 'lower' ? 'less' : 'more'}</span>}
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
      {stats.measuredOn && <p className="mt-3 text-xs text-muted-foreground">Measured {stats.measuredOn}.</p>}
    </section>
  )
}

/* ---------------- What changed ---------------- */

const CHANGES = [
  { icon: ToggleRight, title: 'Switch designs any time', desc: 'The toggle swaps between a 1:1 copy of the original site and the remaster, on the same page you are reading.' },
  { icon: Zap, title: 'Instant page changes', desc: 'TanStack Router preloads a page when you hover or focus its link; TanStack Query caches the content, so repeat visits open with no wait.' },
  { icon: ImageDown, title: 'Images made 4× lighter', desc: 'Every photo was converted to WebP at sensible sizes, with small versions for grids: about 65 MB of images became about 18 MB.' },
  { icon: Search, title: 'Search everything', desc: 'Press Ctrl K or / to find any office, form, official, restaurant or place to stay.' },
  { icon: Layers, title: 'Content you can scan', desc: 'Mandates, visions and missions are cards; forms are grouped by office and labelled by type; tables became searchable lists.' },
  { icon: Smartphone, title: 'Built for phones', desc: 'Every page fits a 375 px screen with nothing cut off, with a proper mobile menu and tap-to-call and tap-to-email links.' },
  { icon: Moon, title: 'Dark mode', desc: 'Follows your device setting, or switch it from the header.' },
  { icon: ShieldCheck, title: 'Accessible by default', desc: 'Keyboard-navigable menus, skip link, real headings and image descriptions instead of file names.' },
  { icon: Wrench, title: 'Fixes to the source text', desc: 'Encoding glitches such as “u20b1” now read ₱, the food list that repeated three times appears once, and a mislabelled festival is corrected.' },
  { icon: MousePointerClick, title: 'Forgiving menus', desc: 'Moving the mouse diagonally toward a submenu no longer opens the neighbouring menu by mistake.' },
]

const IMPROVE = [
  { title: 'Pre-render every page', desc: 'Serve finished HTML for each page so search engines and slow phones see content before any JavaScript runs.' },
  { title: 'An editor for LGU staff', desc: 'Connect a simple content manager so offices can update their own pages without a developer.' },
  { title: 'Fill the empty office pages', desc: 'Nine office pages have no content on the official site yet; the remaster shows a placeholder until they do.' },
  { title: 'Forms online, not in Google Drive', desc: 'Turn the most-used forms into fill-in web forms with e-mail confirmation.' },
  { title: 'Filipino and Ilocano', desc: 'Offer the site in the languages residents actually speak.' },
  { title: 'Works offline', desc: 'Make it an installable app that keeps office hours and contacts available without signal.' },
  { title: 'Announcements & advisories', desc: 'A news feed for typhoon advisories, schedules and public notices, linked from the homepage.' },
  { title: 'Accessibility testing with real users', desc: 'Check the site with screen-reader users and older residents, not only with automated tools.' },
]

/* ---------------- Page ---------------- */

export function Stats() {
  return (
    <>
      <PageHeader eyebrow="Remaster report" title="What changed, and how fast it is" lead="The same information as the official website, rebuilt. Test the speed yourself, see what is new, and what could come next." />
      <Container className="mt-12">
        <SpeedTest />
        <Measured />

        <section className="mt-20">
          <SectionTitle eyebrow="What’s new" title="What the remaster changes" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CHANGES.map(({ icon: Icon, title, desc }) => (
              <Card key={title} className="gap-3 p-5">
                <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground"><Icon className="size-5" /></span>
                <p className="font-semibold">{title}</p>
                <p className="text-sm leading-relaxed text-muted-foreground">{desc}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-20">
          <SectionTitle eyebrow="What’s next" title="What could still be improved" />
          <ol className="grid gap-3 md:grid-cols-2">
            {IMPROVE.map((x, i) => (
              <li key={x.title} className="flex gap-4 rounded-xl border bg-card p-4">
                <span className="font-mono text-sm font-bold text-gold">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <p className="font-semibold">{x.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{x.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-20" aria-labelledby="wp">
          <Card className="gap-3 border-primary/30 bg-primary/5 p-6 sm:p-8 dark:border-gold/30 dark:bg-gold/5">
            <Badge variant="outline" className="w-fit"><Code2 /> Built with React, ready for WordPress</Badge>
            <h2 id="wp" className="font-heading text-2xl font-semibold sm:text-3xl">Can this run on the LGU’s current WordPress?</h2>
            <p className="max-w-3xl text-muted-foreground">
              Yes. This remaster is built with React so it could be made and shown quickly, but nothing in it depends on React.
              The same design, pages and speed improvements can easily be rebuilt as a WordPress theme, the stack the official site
              already runs on. Staff would keep updating pages, officials and downloadable forms from the WordPress dashboard they
              already know, with no new system to learn.
            </p>
            <p className="max-w-3xl font-medium">
              If the Municipality of Bayombong wants this made for them, on WordPress or as it is, contact me anytime. The details are below.
            </p>
          </Card>
        </section>

        <section className="mt-12" aria-labelledby="dev">
          <Card className="overflow-hidden p-0">
            <div className="grid md:grid-cols-[1fr_1.3fr]">
              <div className="flex flex-col justify-between gap-6 bg-forest p-8 text-white">
                <div>
                  <Badge className="bg-gold text-forest"><Sparkles /> Remastered by</Badge>
                  <h2 id="dev" className="mt-4 font-heading text-4xl font-semibold">Sean Godric Reyes</h2>
                  <p className="mt-2 text-white/80">Full-stack developer · 3 years of professional experience</p>
                </div>
                <p className="flex items-center gap-2 text-sm text-white/80"><MapPin className="size-4 text-gold" /> Solano, Nueva Vizcaya</p>
              </div>
              <CardContent className="grid content-center gap-3 p-8">
                <CardHeader className="px-0">
                  <CardTitle className="font-heading text-2xl">Want this for your LGU, or your own site remastered?</CardTitle>
                  <CardDescription>This project shows an older government site rebuilt with the same information, faster and easier to use. On WordPress or React: contact me anytime.</CardDescription>
                </CardHeader>
                <a href="tel:+639272946042" className="flex items-center gap-3 rounded-xl border p-4 transition hover:bg-muted">
                  <span className="grid size-10 place-items-center rounded-lg bg-accent text-accent-foreground"><Phone className="size-5" /></span>
                  <span><span className="block text-xs text-muted-foreground">Call or text</span><span className="font-semibold">+63 927 294 6042</span></span>
                </a>
                <a href="https://seanti.is-a.dev" target="_blank" rel="noreferrer" className="group flex items-center gap-3 rounded-xl border p-4 transition hover:bg-muted">
                  <span className="grid size-10 place-items-center rounded-lg bg-accent text-accent-foreground"><Globe className="size-5" /></span>
                  <span className="flex-1"><span className="block text-xs text-muted-foreground">Portfolio</span><span className="font-semibold">seanti.is-a.dev</span></span>
                  <ArrowUpRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
                <div className="flex flex-wrap gap-2 pt-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><Code2 className="size-3.5" /> React · TypeScript · Node · WordPress</span>
                  <span className="inline-flex items-center gap-1"><Briefcase className="size-3.5" /> Available for projects</span>
                </div>
              </CardContent>
            </div>
          </Card>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            This is an unofficial concept. For official information, visit <a className="underline" href={ORIGINAL}>nvbayombonglgu.com</a> · <Link to="/" className="underline">Back to the remastered home</Link>
          </p>
        </section>
      </Container>
    </>
  )
}

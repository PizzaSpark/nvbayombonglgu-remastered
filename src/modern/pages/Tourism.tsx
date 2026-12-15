import { useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight, Bed, Bike, Building, Bus, Calendar, Car, Coffee, Landmark, Mail, MapPin, Mountain, Phone,
  Plane, Search, Sparkles, Thermometer, UtensilsCrossed, Languages, Clock, ShieldAlert,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ASSETS, img, imgSize, route } from '@/content/site'
import { useContent } from '@/content/query'
import type { Attraction } from '@/content/structured'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { titleCase } from '../search-index'
import { Container, Prose, SectionTitle, Zoomable } from '../ui'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/tourism', label: 'Overview' },
  { to: '/tourism-about', label: 'About' },
  { to: '/tourist-attractions', label: 'Attractions' },
  { to: '/festival-events', label: 'Festivals' },
  { to: '/travel-info', label: 'Travel info' },
  { to: '/food-dining', label: 'Food & dining' },
  { to: '/tourism-accomodations', label: 'Stay' },
]

function TourismShell({ title, lead, eyebrow, children, big }: { title: string; lead?: string; eyebrow?: string; children: ReactNode; big?: boolean }) {
  return (
    <>
      <section className={cn('relative isolate overflow-hidden bg-forest text-white', big ? 'min-h-[70svh]' : '')}>
        <img src={img(ASSETS.heroBg)} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-[#0b2a1e]/70 via-[#0b2a1e]/60 to-[#0b2a1e]/95" />
        <Container className={cn('flex flex-col justify-end', big ? 'min-h-[70svh] pt-20 pb-16' : 'pt-14 pb-10')}>
          <p className="text-xs font-bold tracking-[0.22em] text-gold uppercase">{eyebrow ?? 'Visit Bayombong'}</p>
          <h1 className={cn('mt-2 font-heading font-semibold tracking-tight', big ? 'text-6xl md:text-8xl' : 'text-4xl md:text-5xl')}>{title}</h1>
          {lead && <p className="mt-4 max-w-2xl text-lg text-white/85">{lead}</p>}
        </Container>
      </section>
      <nav aria-label="Tourism" className="sticky top-16 z-30 border-b bg-background/90 backdrop-blur">
        <ScrollArea className="w-full">
          <Container className="flex gap-1 py-2">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} activeOptions={{ exact: true }} className="shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition hover:bg-muted data-[status=active]:bg-primary data-[status=active]:text-primary-foreground">{n.label}</Link>
            ))}
          </Container>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </nav>
      <div className="mt-12">{children}</div>
    </>
  )
}

export function TourismHome() {
  const { attractions, eateries, lodgings } = useContent()
  const cards = [
    { to: '/tourist-attractions', icon: Mountain, title: 'Attractions', desc: `${attractions.length} hills, falls, farms and heritage sites.` },
    { to: '/festival-events', icon: Sparkles, title: 'Festivals', desc: 'The Bayongyong Festival and 25 barangay fiestas.' },
    { to: '/travel-info', icon: Bus, title: 'Getting here', desc: '6–8 hours from Manila by bus, car or plane + land.' },
    { to: '/food-dining', icon: UtensilsCrossed, title: 'Food & dining', desc: `${eateries.length} restaurants and coffee shops.` },
    { to: '/tourism-accomodations', icon: Bed, title: 'Where to stay', desc: `${lodgings.length} hotels, inns and resorts.` },
    { to: '/tourism-about', icon: Landmark, title: 'About Bayombong', desc: 'History, geography and culture.' },
  ]
  return (
    <TourismShell big title="Bayombong" eyebrow="Tourism" lead="Discover the heart of Nueva Vizcaya — the confluence of rivers, culture and warm community spirit.">
      <Container>
        <div className="-mt-28 mb-16 flex flex-wrap gap-3">
          <Button asChild size="lg" className="h-12 gap-2 rounded-full bg-gold px-6 text-[#10241a] hover:bg-gold/90"><Link to="/tourist-attractions">Explore attractions <ArrowRight /></Link></Button>
          <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-white/30 bg-white/10 px-6 text-white backdrop-blur hover:bg-white/20 hover:text-white"><Link to="/travel-info">Plan your visit</Link></Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ icon: Icon, ...c }) => (
            <Link key={c.to} to={c.to} className="group rounded-2xl border bg-card p-6 transition hover:-translate-y-0.5 hover:shadow-md">
              <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground"><Icon className="size-5" /></span>
              <p className="mt-4 font-heading text-xl font-semibold">{c.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
            </Link>
          ))}
        </div>
        <div className="mt-16 flex flex-col items-center gap-6 rounded-3xl border bg-card p-8 text-center md:flex-row md:text-left">
          <img src={img(ASSETS.tourismLogo, 'sm')} alt="Bayombong Tourism" className="h-20 w-auto" loading="lazy" />
          <p className="flex-1 font-heading text-xl">A message from the Mayor is coming soon to this page. Meanwhile, read the mayor’s welcome in the Mayor’s Corner.</p>
          <div className="flex items-center gap-4">
            <Button asChild variant="outline" className="rounded-full"><Link to="/mayors-corner">Mayor’s Corner</Link></Button>
            <img src={img(ASSETS.lovePh, 'sm')} alt="Love the Philippines" className="h-14 w-auto" loading="lazy" />
          </div>
        </div>
      </Container>
    </TourismShell>
  )
}

export function TourismAbout() {
  const { tourismAbout } = useContent()
  const icons = [Landmark, MapPin, Building, Sparkles]
  return (
    <TourismShell title="About Bayombong" lead={tourismAbout.intro}>
      <Container className="grid items-start gap-12 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <SectionTitle eyebrow="Our heritage" title="Where the rivers meet" />
          <p className="text-lg leading-relaxed text-foreground/85">{tourismAbout.heritage}</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {tourismAbout.links.map((l, i) => {
              const Icon = icons[i % icons.length]
              return (
                <Link key={l.href} to={route(l.href).to} className="group flex items-center gap-3 rounded-xl border bg-card p-4 transition hover:border-primary/40">
                  <Icon className="size-5 text-gold" /><span className="flex-1 font-medium">{l.text?.replace(/^\w/, (m) => m.toUpperCase())}</span><ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5" />
                </Link>
              )
            })}
          </div>
        </div>
        {tourismAbout.map && <Zoomable src={tourismAbout.map} alt="Locator map of Bayombong in Nueva Vizcaya" className="border bg-white p-4" imgClassName="object-contain" />}
      </Container>
    </TourismShell>
  )
}

export function TourismArticle({ slug, title }: { slug: string; title: string }) {
  const { articleOf } = useContent()
  return (
    <TourismShell title={title} eyebrow="About Bayombong">
      <Container className="max-w-3xl">
        <Link to="/tourism-about" className="mb-8 inline-flex items-center gap-1 text-sm font-medium text-primary dark:text-gold">← Back to About</Link>
        <Prose blocks={articleOf(slug).filter((b) => !(b.t === 'h3' && b.text === title))} />
      </Container>
    </TourismShell>
  )
}

function AttractionCard({ a, i }: { a: Attraction; i: number }) {
  const [open, setOpen] = useState(false)
  const name = titleCase(a.name)
  return (
    <article className="group overflow-hidden rounded-2xl border bg-card transition hover:shadow-md">
      <button type="button" onClick={() => setOpen(true)} className="relative block aspect-[16/10] w-full overflow-hidden bg-muted focus-visible:outline-none" aria-label={`Details: ${name}`}>
        <img src={img(a.photo, 'sm')} alt={name} loading="lazy" {...imgSize(a.photo)} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
        <span className="absolute top-3 left-3 rounded-full bg-black/40 px-2.5 py-0.5 font-mono text-xs text-white backdrop-blur">{String(i + 1).padStart(2, '0')}</span>
      </button>
      <div className="flex items-center justify-between gap-2 p-4">
        <h2 className="font-heading text-lg leading-tight font-semibold">{name}</h2>
        <div className="flex shrink-0 items-center">
          {a.detail && <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>Details</Button>}
          <a href={`https://maps.google.com/?q=${encodeURIComponent(name + ', Bayombong, Nueva Vizcaya')}`} target="_blank" rel="noreferrer" className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label={`Map of ${name}`}><MapPin className="size-4" /></a>
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[94vh] w-auto max-w-[96vw] overflow-auto p-2 sm:max-w-[min(96vw,1100px)]">
          <DialogTitle className="sr-only">{name}</DialogTitle>
          <DialogDescription className="sr-only">Attraction details</DialogDescription>
          <img src={img(a.detail ?? a.photo)} alt={name} className="mx-auto max-h-[86vh] w-auto rounded-lg object-contain" />
        </DialogContent>
      </Dialog>
    </article>
  )
}

export function Attractions() {
  const { attractions } = useContent()
  return (
    <TourismShell title="Tourist attractions" lead="Hills, waterfalls, flower farms, heritage landmarks and agri-tourism parks across Bayombong.">
      <Container>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {attractions.map((a, i) => <AttractionCard key={a.name} a={a} i={i} />)}
        </div>
      </Container>
    </TourismShell>
  )
}

export function Festivals() {
  const { festivals } = useContent()
  const [q, setQ] = useState('')
  const fiestas = festivals.fiestas.filter((f) => `${f.barangay} ${f.festival} ${f.date}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <TourismShell title="Festivals & events" lead="Experience the lively celebrations and cultural traditions of Bayombong throughout the year.">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionTitle eyebrow="Fiestas & festivals" title="Bayongyong Festival">{festivals.intro[1]}</SectionTitle>
          </div>
          <ol className="grid gap-3 sm:grid-cols-2">
            {festivals.activities.map((a) => (
              <li key={a.n} className="rounded-xl border bg-card p-4">
                <span className="font-mono text-xs font-bold text-gold">{a.n}</span>
                <p className="mt-1 font-semibold">{a.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{a.desc}</p>
              </li>
            ))}
          </ol>
        </div>

        <SectionTitle className="mt-20" eyebrow="Every year" title="Annual events of Bayombong">Municipal-wide celebrations observed every year.</SectionTitle>
        <div className="grid gap-4 md:grid-cols-2">
          {festivals.annual.map((a, i) => (
            <Card key={i}>
              <CardHeader>
                <Badge variant="secondary" className="mb-2 gap-1"><Calendar /> {a.when}</Badge>
                <CardTitle className="font-heading text-xl">{a.name === 'Founding Anniversary' && i > 0 ? 'Halloween Celebration' : a.name}</CardTitle>
                <CardDescription className="leading-relaxed">{a.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Note: the original page labels the October–November event “Founding Anniversary”; its description is of the town’s Halloween celebration, so it is titled accordingly here.</p>

        <div className="mt-20 flex flex-wrap items-end justify-between gap-4">
          <SectionTitle className="mb-0" eyebrow="25 barangays" title="Barangay fiestas" />
          <InputGroup className="h-11 max-w-xs rounded-full">
            <InputGroupAddon><Search /></InputGroupAddon>
            <InputGroupInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Barangay or month" aria-label="Filter fiestas" />
          </InputGroup>
        </div>
        <Card className="mt-6 py-0">
          <Table>
            <TableHeader><TableRow><TableHead className="pl-5">Barangay</TableHead><TableHead>Festival / Fiesta</TableHead><TableHead className="pr-5 text-right">Date</TableHead></TableRow></TableHeader>
            <TableBody>
              {fiestas.map((f) => (
                <TableRow key={f.barangay}>
                  <TableCell className="pl-5 font-medium">{f.barangay.replace('Districy', 'District')}</TableCell>
                  <TableCell className="whitespace-normal">{f.festival}</TableCell>
                  <TableCell className="pr-5 text-right text-muted-foreground">{f.date}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </Container>
    </TourismShell>
  )
}

const MODE_ICONS: Record<string, typeof Bus> = { 'By Bus': Bus, 'By Private Vehicle': Car, 'By Air + Land': Plane, 'Local Transport': Bike }
const PRACTICAL_ICONS = [Phone, ShieldAlert, Building, Clock, Thermometer, Languages]
export function TravelInfo() {
  const { travel } = useContent()
  return (
    <TourismShell title="Travel information" lead="Everything you need to plan your trip to Bayombong, Nueva Vizcaya.">
      <Container>
        <p className="max-w-3xl text-lg text-foreground/85">{travel.intro}</p>
        <SectionTitle className="mt-14" eyebrow="Getting here & around" title="How to get to Bayombong" />
        <Tabs defaultValue={travel.modes[0]?.name}>
          <ScrollArea className="w-full pb-2">
            <TabsList className="h-11">
              {travel.modes.map((m) => {
                const Icon = MODE_ICONS[m.name] ?? Bus
                return <TabsTrigger key={m.name} value={m.name} className="gap-2 px-4"><Icon className="size-4" />{m.name}</TabsTrigger>
              })}
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
          {travel.modes.map((m) => (
            <TabsContent key={m.name} value={m.name}>
              <Card className="mt-3 p-6">
                <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                  {m.facts.map(([k, v]) => <div key={k}><dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{k}</dt><dd className="mt-0.5 font-medium">{v}</dd></div>)}
                </dl>
                {m.tip && <p className="mt-6 flex gap-2 rounded-lg bg-accent/60 p-3 text-sm text-accent-foreground"><Sparkles className="mt-0.5 size-4 shrink-0" /> {m.tip}</p>}
              </Card>
            </TabsContent>
          ))}
        </Tabs>

        <SectionTitle className="mt-20" eyebrow="Weather" title="Best time to visit">Bayombong’s climate is generally pleasant year-round but varies by season.</SectionTitle>
        <div className="grid gap-4 md:grid-cols-3">
          {travel.seasons.map((s, i) => (
            <Card key={s.name} className={cn(i === 0 && 'ring-2 ring-gold')}>
              <CardHeader>
                <Badge className={cn('mb-2', i === 0 ? 'bg-gold text-[#10241a]' : i === 2 ? 'bg-destructive/10 text-destructive' : '')} variant={i === 1 ? 'secondary' : 'default'}>{s.badge}</Badge>
                <CardTitle className="font-heading text-xl">{s.name}</CardTitle>
                <p className="text-sm font-semibold text-primary dark:text-gold">{s.months}</p>
                <CardDescription className="mt-1 leading-relaxed">{s.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        <SectionTitle className="mt-20" eyebrow="Day trips" title="Nearby destinations">Use Bayombong as your base to explore the Cagayan Valley region.</SectionTitle>
        <Card className="py-0">
          <Table>
            <TableHeader><TableRow><TableHead className="pl-5">Destination</TableHead><TableHead>Distance</TableHead><TableHead>Travel time</TableHead><TableHead className="pr-5">Highlights</TableHead></TableRow></TableHeader>
            <TableBody>{travel.nearby.map((n) => <TableRow key={n.place}><TableCell className="pl-5 font-medium">{n.place}</TableCell><TableCell>{n.distance}</TableCell><TableCell>{n.time}</TableCell><TableCell className="pr-5 whitespace-normal text-muted-foreground">{n.highlight}</TableCell></TableRow>)}</TableBody>
          </Table>
        </Card>

        <SectionTitle className="mt-20" eyebrow="Essentials" title="Practical information">Contact, hours, and essentials for your visit.</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {travel.practical.map((p, i) => {
            const Icon = PRACTICAL_ICONS[i % PRACTICAL_ICONS.length]
            return (
              <Card key={p.label} className="gap-1 p-5">
                <p className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><Icon className="size-4 text-gold" />{p.label}</p>
                <p className="text-lg font-semibold">{p.lines[0]}</p>
                {p.lines.slice(1).map((l) => <p key={l} className="text-sm text-muted-foreground">{l}</p>)}
              </Card>
            )
          })}
        </div>
      </Container>
    </TourismShell>
  )
}

export function FoodDining() {
  const { eateries, foodIntro } = useContent()
  const [q, setQ] = useState('')
  const types = ['All', ...new Set(eateries.map((e) => e.type))]
  return (
    <TourismShell title="Food & dining" lead={foodIntro.replace(/---/g, '—')}>
      <Container>
        <Tabs defaultValue="All">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <ScrollArea className="max-w-full pb-2">
              <TabsList className="h-11">
                {types.map((t) => <TabsTrigger key={t} value={t} className="gap-2 px-4">{t === 'Coffee Shop' ? <Coffee className="size-4" /> : t === 'Restaurant' ? <UtensilsCrossed className="size-4" /> : null}{t}<Badge variant="secondary" className="ml-1">{t === 'All' ? eateries.length : eateries.filter((e) => e.type === t).length}</Badge></TabsTrigger>)}
              </TabsList>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
            <InputGroup className="h-11 max-w-xs rounded-full">
              <InputGroupAddon><Search /></InputGroupAddon>
              <InputGroupInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or street" aria-label="Search establishments" />
            </InputGroup>
          </div>
          {types.map((t) => {
            const rows = eateries.filter((e) => (t === 'All' || e.type === t) && `${e.name} ${e.address}`.toLowerCase().includes(q.toLowerCase()))
            return (
              <TabsContent key={t} value={t}>
                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {rows.map((e) => (
                    <a key={e.n} href={`https://maps.google.com/?q=${encodeURIComponent(`${e.name}, ${e.address}, Bayombong`)}`} target="_blank" rel="noreferrer" className="group flex gap-3 rounded-xl border bg-card p-4 transition hover:border-primary/40 hover:shadow-sm">
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">{e.type === 'Coffee Shop' ? <Coffee className="size-5" /> : <UtensilsCrossed className="size-5" />}</span>
                      <span className="min-w-0">
                        <span className="block font-semibold leading-snug">{e.name}</span>
                        <span className="mt-1 flex items-start gap-1 text-xs text-muted-foreground"><MapPin className="mt-px size-3 shrink-0" />{e.address}</span>
                      </span>
                    </a>
                  ))}
                </div>
                {!rows.length && <p className="mt-8 text-center text-muted-foreground">No matches.</p>}
              </TabsContent>
            )
          })}
        </Tabs>
      </Container>
    </TourismShell>
  )
}

export function Accommodations() {
  const { lodgingIntro, lodgings } = useContent()
  const [q, setQ] = useState('')
  const rows = lodgings.filter((l) => `${l.name} ${l.address}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <TourismShell title="Where to stay" lead={lodgingIntro.replace(/—/g, '—')}>
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle className="mb-0" eyebrow="Official directory" title={`${lodgings.length} hotels, inns & resorts`} />
          <InputGroup className="h-11 max-w-xs rounded-full">
            <InputGroupAddon><Search /></InputGroupAddon>
            <InputGroupInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or barangay" aria-label="Search accommodations" />
          </InputGroup>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rows.map((l) => (
            <Card key={l.n} className="justify-between">
              <CardHeader>
                <CardTitle className="font-heading text-xl">{titleCase(l.name)}</CardTitle>
                <CardDescription className="flex items-start gap-1.5"><MapPin className="mt-0.5 size-3.5 shrink-0" />{l.address.replace(/Nat’l|Nat'l/g, 'National')}</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-2">
                <Button asChild variant="outline" size="sm" className="h-9 gap-1.5"><a href={`tel:${l.phone.replace(/\s/g, '')}`}><Phone /> Call</a></Button>
                <Button asChild variant="outline" size="sm" className="h-9 gap-1.5"><a href={`mailto:${l.email}`}><Mail /> E-mail</a></Button>
                <p className="col-span-2 truncate text-xs text-muted-foreground">{l.phone} · {l.email}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Container>
    </TourismShell>
  )
}

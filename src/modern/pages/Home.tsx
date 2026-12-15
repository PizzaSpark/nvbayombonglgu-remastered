import { Link } from '@tanstack/react-router'
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Building2, Compass, CreditCard, Download, FileSignature, MapPin, Search, Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Card, CardContent } from '@/components/ui/card'
import { ASSETS, img } from '@/content/site'
import { useContent } from '@/content/query'
import { contact } from '@/content/structured'
import { Container, SectionTitle, Zoomable } from '../ui'

const SERVICES = [
  { icon: CreditCard, title: 'Transact online', desc: 'Apply, get assessed and pay for permits and taxes online.', to: contact.online, external: true },
  { icon: FileSignature, title: 'Business permits', desc: 'Requirements for starting or renewing a business.', to: '/business-permit-and-licensing' },
  { icon: Download, title: 'Downloadable forms', desc: 'Zoning, building, market, cemetery and budget forms.', to: '/downloadables' },
  { icon: Building2, title: 'Local offices', desc: 'Mandates, charters and contacts for all 18 offices.', to: '/offices' },
  { icon: Users, title: 'Your officials', desc: 'Meet the mayor, vice mayor and Sangguniang Bayan.', to: '/list-of-lgu-officials' },
  { icon: Compass, title: 'Visit Bayombong', desc: 'Attractions, festivals, food and places to stay.', to: '/tourism' },
]

const FACTS = [
  { k: '1739', v: 'Founded with the first Mass at Bangan Hill' },
  { k: '25', v: 'Barangays across plains and rolling hills' },
  { k: '72,890', v: 'Residents (2024 Census) — most populous in the province' },
  { k: '16,161 ha', v: 'Land area, with no boundary conflicts' },
]

// Milestones drawn from the "History of Bayombong" text on the original homepage.
const TIMELINE = [
  { year: '1718', text: 'Gaddangs from Isabela and Cagayan settle the area, followed by the Malaates.' },
  { year: '1739', text: 'April 12: first Mass by Fr. Pedro Freire, OSA, in a chapel at the foot of Bangan Hill.' },
  { year: '1754', text: 'Formal local government begins with the first Capitan del Pueblo.' },
  { year: '1789', text: 'The chief executive becomes the Gobernadorcillo.' },
  { year: '1893', text: 'Title changed to Capitan Municipal.' },
  { year: '1896', text: 'Revolutionary government: the Presidente Local.' },
  { year: '1937', text: 'The title Mayor is adopted under the Commonwealth Constitution.' },
]

export function Home() {
  const { history, mayor, missionVision } = useContent()
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-forest text-white">
        <img src={img(ASSETS.aerials[0])} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" fetchPriority="high" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b2a1e]/95 via-[#0b2a1e]/75 to-[#0b2a1e]/20" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#0b2a1e]/60 to-transparent" />
        <Container className="grid min-h-[min(82svh,760px)] content-center gap-10 py-20 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <div className="mb-6 flex items-center gap-3">
              <img src={img(ASSETS.townSeal, 'sm')} alt="Seal of Bayombong" width={64} height={64} className="size-16 rounded-full bg-white/95 p-0.5 shadow-lg" />
              <img src={img(ASSETS.bagongPilipinas, 'sm')} alt="Bagong Pilipinas" width={64} height={64} className="size-16 rounded-full bg-white/95 object-contain p-1 shadow-lg" />
              <Badge className="ml-1 border-white/20 bg-white/10 text-white backdrop-blur">Capital of Nueva Vizcaya</Badge>
            </div>
            <p className="text-sm font-semibold tracking-[0.2em] text-gold uppercase">The official website of the</p>
            <h1 className="mt-2 font-heading text-5xl leading-[0.98] font-semibold tracking-tight md:text-7xl">
              Municipality of <span className="text-gold italic">Bayombong</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/85 md:text-xl">
              A premier center of quality education and eco-governance in the region — in a safe, healthy and resilient community.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 gap-2 rounded-full bg-gold px-6 text-base text-[#10241a] hover:bg-gold/90">
                <a href={contact.online} target="_blank" rel="noreferrer">Transact online <ArrowUpRight /></a>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 gap-2 rounded-full border-white/30 bg-white/5 px-6 text-base text-white backdrop-blur hover:bg-white/15 hover:text-white">
                <Link to="/offices">Find an office <ArrowRight /></Link>
              </Button>
            </div>
            <button
              type="button"
              onClick={() => dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}
              className="mt-8 flex w-full max-w-md items-center gap-3 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-left text-white/75 backdrop-blur transition hover:bg-white/15"
            >
              <Search className="size-4" /> Search forms, offices, places…
              <kbd className="ml-auto hidden rounded border border-white/25 px-1.5 font-mono text-[0.65rem] whitespace-nowrap sm:inline">Ctrl K</kbd>
            </button>
          </div>
          <div className="flex items-end lg:justify-end">
            <Card className="w-full max-w-sm flex-row gap-0 overflow-hidden border-white/10 bg-white/10 py-0 text-white ring-white/10 backdrop-blur-xl lg:flex-col">
              <img src={img(ASSETS.mayorPhoto, 'sm')} alt={mayor.name} className="h-auto w-28 shrink-0 bg-gradient-to-b from-gold/40 to-transparent object-contain object-bottom sm:w-36 lg:h-60 lg:w-full" />
              <CardContent className="self-center p-4 lg:p-5">
                <p className="text-xs font-semibold tracking-widest text-gold uppercase">Municipal Mayor</p>
                <p className="mt-1 font-heading text-xl font-semibold">{mayor.name}</p>
                <Link to="/mayors-corner" className="mt-3 inline-flex items-center gap-1 text-sm text-white/80 hover:text-white">Read the mayor’s message <ArrowRight className="size-4" /></Link>
              </CardContent>
            </Card>
          </div>
        </Container>
      </section>

      {/* Services */}
      <Container className="relative z-10 -mt-12">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map(({ icon: Icon, ...s }) => {
            const body = (
              <>
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground transition group-hover:bg-primary group-hover:text-primary-foreground"><Icon className="size-5" /></span>
                <span>
                  <span className="flex items-center gap-1 font-semibold">{s.title}{s.external && <ArrowUpRight className="size-3.5 text-muted-foreground" />}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{s.desc}</span>
                </span>
              </>
            )
            const cls = 'group flex gap-4 rounded-2xl border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md'
            return s.external
              ? <a key={s.title} href={s.to} target="_blank" rel="noreferrer" className={cls}>{body}</a>
              : <Link key={s.title} to={s.to} className={cls}>{body}</Link>
          })}
        </div>
      </Container>

      {/* Facts */}
      <Container className="mt-20">
        <dl className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.k} className="bg-card p-6">
              <dt className="font-heading text-4xl font-semibold tracking-tight text-primary dark:text-gold">{f.k}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{f.v}</dd>
            </div>
          ))}
        </dl>
      </Container>

      {/* History */}
      <Container className="mt-24 grid gap-12 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <SectionTitle eyebrow="Since 1739" title="History of Bayombong">
            From a temporary chapel at the foot of Bangan Hill to the first-class capital of Nueva Vizcaya and the educational center of the province.
          </SectionTitle>
          <figure className="rounded-2xl border-l-4 border-gold bg-accent/50 p-6">
            <blockquote className="font-heading text-xl leading-snug italic">
              “Bayombong” comes from the Gaddang word <span className="not-italic font-semibold">bayongyong</span> — the confluence of a mighty river, and the bamboo poles used to carry its water.
            </blockquote>
          </figure>
          <Accordion type="single" collapsible className="mt-6">
            <AccordionItem value="full">
              <AccordionTrigger className="text-base">Read the full history</AccordionTrigger>
              <AccordionContent className="space-y-4 text-[0.98rem] leading-relaxed text-foreground/85">
                {history.map((p, i) => <p key={i}>{p}</p>)}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
        <ol className="relative space-y-6 border-l-2 border-dashed border-gold/60 pl-8">
          {TIMELINE.map((t) => (
            <li key={t.year} className="relative">
              <span className="absolute top-1.5 -left-[41px] size-4 rounded-full border-4 border-background bg-gold" />
              <p className="font-heading text-2xl font-semibold text-primary dark:text-gold">{t.year}</p>
              <p className="text-muted-foreground">{t.text}</p>
            </li>
          ))}
        </ol>
      </Container>

      {/* Mission strip */}
      <section className="mt-24 bg-forest py-16 text-white">
        <Container className="grid gap-10 md:grid-cols-2">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-gold uppercase">Our vision</p>
            <p className="mt-3 font-heading text-2xl leading-snug md:text-3xl">“{missionVision.vision}”</p>
          </div>
          <div className="flex flex-col justify-between gap-6">
            <p className="text-white/80">{missionVision.mission}</p>
            <Button asChild variant="outline" className="w-fit gap-2 rounded-full border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
              <Link to="/mission-vision">Mission &amp; vision <ArrowRight /></Link>
            </Button>
          </div>
        </Container>
      </section>

      {/* Gallery + map */}
      <Container className="mt-24">
        <SectionTitle eyebrow="From above" title="Bayombong at a glance" />
        <div className="grid gap-3 md:grid-cols-4 md:grid-rows-2">
          <Zoomable src={ASSETS.aerials[0]} alt="Aerial view of Bayombong" className="aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto" />
          <Zoomable src={ASSETS.aerials[1]} alt="Aerial view of the town center" className="aspect-[4/3]" />
          <Zoomable src={ASSETS.aerials[2]} alt="Aerial view over the municipality" className="aspect-[4/3]" />
          <div className="relative overflow-hidden rounded-xl border md:col-span-2">
            <iframe title="Map of Bayombong" loading="lazy" src="https://maps.google.com/maps?q=bayombong&t=m&z=11&output=embed&iwloc=near" className="h-full min-h-56 w-full" />
            <a href="https://maps.google.com/?q=Municipal+Hall+of+Bayombong" target="_blank" rel="noreferrer" className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-background/95 px-3 py-1.5 text-xs font-semibold shadow">
              <MapPin className="size-3.5" /> Directions to the Municipal Hall
            </a>
          </div>
        </div>
      </Container>

      {/* Recognition */}
      <Container className="mt-24">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border bg-card p-8 md:flex-row md:items-center md:p-10">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-primary dark:text-gold"><BadgeCheck className="size-4" /> Recognized for good governance</p>
            <p className="mt-2 max-w-2xl font-heading text-2xl font-semibold">{mayor.achievements.length} national awards, including the Seal of Child-Friendly Local Governance and the Gawad KALASAG Seal of Excellence.</p>
          </div>
          <Button asChild size="lg" className="h-11 shrink-0 gap-2 rounded-full px-5"><Link to="/mayors-corner">See achievements <ArrowRight /></Link></Button>
        </div>
      </Container>
    </>
  )
}

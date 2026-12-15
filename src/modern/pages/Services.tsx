import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight, ArrowUpRight, Building2, CreditCard, Download, FileSignature, Mail, MapPin, Phone, Radio, Search, Siren,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { ASSETS, OFFICES, officeBySlug } from '@/content/site'
import { useContent } from '@/content/query'
import { contact, hotlines, radioFrequency, tel } from '@/content/structured'
import { type Section } from '@/content/structured'
import { Container, DocLink, EmptyNotice, FacebookIcon, Linkify, PageHeader, SectionTitle, Zoomable } from '../ui'
import { hasContent } from '../RemasteredLayout'

const svcCrumb = [{ to: '/clearance-permits', label: 'Online services' }]

export function OnlineServices() {
  const items = [
    { icon: CreditCard, title: 'Online Transactions', desc: 'Apply for and pay business permits, real property tax and other fees online through Filipizen, the LGU’s partner platform.', href: contact.online, cta: 'Open Filipizen', external: true },
    { icon: FileSignature, title: 'Business Permit and Licensing', desc: 'Everything about registering, renewing and retiring a business in Bayombong.', href: '/business-permit-and-licensing', cta: 'View details' },
    { icon: Download, title: 'Downloadables', desc: 'Application forms from the MPDO, MEO, MBO and MEEO, ready to download and fill out.', href: '/downloadables', cta: 'Browse forms' },
  ]
  return (
    <>
      <PageHeader eyebrow="Online business transaction" title="Transact with the LGU from home" lead="Skip the trip to the Municipal Hall for the steps you can do online." />
      <Container className="mt-12 grid gap-4 md:grid-cols-3">
        {items.map(({ icon: Icon, ...i }) => (
          <Card key={i.title} className="justify-between">
            <CardHeader>
              <span className="mb-3 grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground"><Icon /></span>
              <CardTitle className="font-heading text-2xl">{i.title}</CardTitle>
              <CardDescription className="text-[0.95rem]">{i.desc}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full gap-2 rounded-full" variant={i.external ? 'default' : 'outline'}>
                {i.external ? <a href={i.href} target="_blank" rel="noreferrer">{i.cta} <ArrowUpRight /></a> : <Link to={i.href}>{i.cta} <ArrowRight /></Link>}
              </Button>
            </CardContent>
          </Card>
        ))}
      </Container>
    </>
  )
}

export function BusinessPermits() {
  const { sectionsOf } = useContent()
  const mbplo = sectionsOf('mbplo').sections
  const charter = mbplo.find((s) => /CHARTER/.test(s.heading))?.links[0]?.href
  const dl = mbplo.find((s) => /DOWNLOAD/.test(s.heading))?.links[0]?.href
  const email = mbplo.find((s) => /DIRECTOR/.test(s.heading))?.paras[0]
  return (
    <>
      <PageHeader eyebrow="Business Permit and Licensing" title="Start or renew your business" lead="Handled by the Municipal Business Permit and Licensing Office (MBPLO) — “to make Bayombong the most business-friendly Local Government Unit.”" crumbs={svcCrumb} />
      <Container className="mt-12 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-3">
          <DocLink href={contact.online} title="Apply and pay online (Filipizen)" meta="New and renewal applications, assessment and payment" />
          {charter && <DocLink href={charter} title="MBPLO Citizen’s Charter" meta="Requirements, steps, fees and processing times" />}
          {dl && <DocLink href={dl} title="MBPLO downloadable forms" meta="Folder · opens in a new tab" />}
          <DocLink href="/downloadables" title="All downloadable forms" meta="Zoning, building and other forms you may need" />
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Building2 className="size-5 text-gold" /> MBPLO</CardTitle>
            <CardDescription>Regulates local business establishments, motorized tricycles-for-hire, occupational permits and other fees.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            {email && <p className="flex items-center gap-2"><Mail className="size-4 text-muted-foreground" /><Linkify text={email} /></p>}
            <Button asChild variant="outline" className="gap-2 rounded-full"><Link to="/mbplo">Office page <ArrowRight /></Link></Button>
          </CardContent>
        </Card>
      </Container>
    </>
  )
}

export function Downloadables() {
  const { downloads } = useContent()
  const [q, setQ] = useState('')
  const offices = [...new Set(downloads.map((d) => d.office))]
  const filtered = downloads.filter((d) => `${d.title} ${d.office}`.toLowerCase().includes(q.toLowerCase()))
  const officeName: Record<string, string> = { MPDO: 'Planning & Development', MEO: 'Engineering', MBO: 'Budget', MEEO: 'Economic Enterprise' }
  const officeSlug: Record<string, string> = { MPDO: 'mpdo', MEO: 'meo', MBO: 'mbo', MEEO: 'meeo' }
  return (
    <>
      <PageHeader eyebrow="Downloadable forms" title="Forms & applications" lead={`${downloads.length} official forms from ${offices.length} offices. Open, download, fill out, and bring them to the office concerned.`} crumbs={svcCrumb}>
        <InputGroup className="h-12 max-w-lg rounded-full bg-background">
          <InputGroupAddon><Search /></InputGroupAddon>
          <InputGroupInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search forms — e.g. zoning, building, cemetery" aria-label="Search forms" />
        </InputGroup>
      </PageHeader>
      <Container className="mt-12 grid grid-cols-1 gap-10">
        {offices.map((o) => {
          const list = filtered.filter((d) => d.office === o)
          if (!list.length) return null
          return (
            <section key={o} aria-labelledby={`dl-${o}`}>
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 id={`dl-${o}`} className="font-heading text-2xl font-semibold">{officeName[o] ?? o} <span className="font-sans text-sm font-semibold text-muted-foreground">· {o}</span></h2>
                {officeSlug[o] && <Link to={`/${officeSlug[o]}`} className="text-sm font-medium text-primary hover:underline dark:text-gold">Office page →</Link>}
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {list.map((d) => <DocLink key={d.href} href={d.href} title={d.title} />)}
              </div>
            </section>
          )
        })}
        {!filtered.length && <EmptyNotice title="No forms match">Try a different word, or <Link className="underline" to="/contact">contact the LGU</Link>.</EmptyNotice>}
      </Container>
    </>
  )
}

export function OfficesIndex() {
  const { pages } = useContent()
  const [q, setQ] = useState('')
  const list = OFFICES.filter((o) => `${o.name} ${o.abbr}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <PageHeader eyebrow="Local offices" title="Municipal offices" lead="Find the right office: mandates, citizen’s charters, organizational charts and contact details." image={ASSETS.townHallBg}>
        <InputGroup className="h-12 max-w-lg rounded-full bg-background">
          <InputGroupAddon><Search /></InputGroupAddon>
          <InputGroupInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search offices — e.g. health, MPDO, treasurer" aria-label="Search offices" />
        </InputGroup>
      </PageHeader>
      <Container className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((o) => {
          const ready = hasContent(pages, o.slug)
          return (
            <Link key={o.slug} to={`/${o.slug}`} className="group flex items-start gap-4 rounded-2xl border bg-card p-5 transition hover:border-primary/40 hover:shadow-md">
              <span className="grid h-12 min-w-12 place-items-center rounded-xl bg-accent px-2 font-mono text-xs font-bold text-accent-foreground">{o.abbr ?? 'MMO'}</span>
              <span className="min-w-0 flex-1">
                <span className="block leading-snug font-semibold">{o.name}</span>
                <span className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  {ready ? <><span className="size-1.5 rounded-full bg-emerald-500" /> Mandate, charter & contacts</> : <><span className="size-1.5 rounded-full bg-amber-500" /> Details coming soon</>}
                </span>
              </span>
              <ArrowRight className="mt-1 size-4 text-muted-foreground transition group-hover:translate-x-0.5" />
            </Link>
          )
        })}
      </Container>
    </>
  )
}

const STATEMENT = /^(MANDATE|VISION|MISSION|SERVICE PLEDGE|ORGANIZATIONAL OUTCOME)$/
export function OfficePage({ slug }: { slug: string }) {
  const { sectionsOf } = useContent()
  const office = officeBySlug[slug]
  const { sections } = useMemo(() => sectionsOf(slug), [slug])
  const statements = sections.filter((s) => STATEMENT.test(s.heading))
  const rest = sections.filter((s) => !STATEMENT.test(s.heading) && s.heading)
  const docs = rest.filter((s) => s.links.length && !s.images.length && !s.paras.length)
  const content = rest.filter((s) => !docs.includes(s))
  const ready = sections.length > 0
  return (
    <>
      <PageHeader eyebrow={office.abbr ? `${office.abbr} · Local office` : 'Local office'} title={office.name} crumbs={[{ to: '/offices', label: 'Offices' }]} />
      <Container className="mt-12">
        {!ready ? (
          <EmptyNotice title="Details for this office are being prepared">
            The original website doesn’t list information for the {office.name} yet. For now, reach the office through the
            {' '}<a className="font-medium text-primary underline dark:text-gold" href={contact.emails} target="_blank" rel="noreferrer">offices email directory</a> or visit the Municipal Hall.
          </EmptyNotice>
        ) : (
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="min-w-0 space-y-14">
              {statements.length > 0 && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {statements.map((s) => {
                    const others = statements.filter((x) => x.heading !== 'MANDATE')
                    const wide = s.heading === 'MANDATE' || (others.length % 2 === 1 && s === others[others.length - 1])
                    return (
                    <Card key={s.heading} className={`gap-3 p-6 ${wide ? 'md:col-span-2' : ''}`}>
                      <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase dark:text-gold">{s.heading.toLowerCase()}</p>
                      {s.paras.map((p, i) => <p key={i} className="leading-relaxed whitespace-pre-line text-foreground/90 [overflow-wrap:anywhere]">{p.replace(/^[“"]|[”"]$/g, '')}</p>)}
                    </Card>
                    )
                  })}
                </div>
              )}
              {content.map((s) => <OfficeSection key={s.heading} s={s} />)}
            </div>
            <aside className="space-y-3 lg:sticky lg:top-24 lg:self-start">
              {docs.length > 0 && <p className="text-xs font-bold tracking-[0.18em] text-muted-foreground uppercase">Documents & links</p>}
              {docs.flatMap((s) => s.links.map((l) => <DocLink key={l.href + s.heading} href={l.href} title={titleCase(s.heading)} />))}
              <Card className="mt-6 gap-2 p-5 text-sm">
                <p className="font-semibold">Need help?</p>
                <p className="text-muted-foreground">Visit the Municipal Hall at {contact.address.split(',').slice(0, 2).join(',')}.</p>
                <a href={contact.emails} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-primary dark:text-gold">Offices email directory <ArrowUpRight className="size-3.5" /></a>
              </Card>
            </aside>
          </div>
        )}
      </Container>
    </>
  )
}

function titleCase(s: string) {
  const t = s.toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase()).replace(/Activties/g, 'Activities').replace(/'S\b/g, "'s").replace(/\b(And|Of)\b/g, (m) => m.toLowerCase())
  return t.replace(/^Citizen Charter$/, "Citizen's Charter")
}

function OfficeSection({ s }: { s: Section }) {
  const isList = s.paras.some((p) => /^(\d+\.|[a-z]\)|[A-Z]\.|•)/.test(p) || p.includes('\n•') || p.includes('\n● ') || /^\d\)/.test(p))
  const bullets = s.paras.flatMap((p) => p.split(/\n+/)).map((p) => p.trim()).filter(Boolean)
  return (
    <section>
      <h2 className="mb-5 font-heading text-2xl font-semibold tracking-tight md:text-3xl">{titleCase(s.heading)}</h2>
      {s.paras.length > 0 && (isList ? (
        <ul className="space-y-2.5">
          {bullets.map((b, i) => {
            const heading = /^(\d+\.|[A-Z]\.)\s/.test(b) && b.length < 70
            return heading
              ? <li key={i} className="pt-3 font-semibold first:pt-0">{b}</li>
              : <li key={i} className="flex gap-3 leading-relaxed text-foreground/85"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-gold" /><span><Linkify text={b.replace(/^[•●]\s*/, '')} /></span></li>
          })}
        </ul>
      ) : (
        <div className="space-y-3 leading-relaxed text-foreground/85">{s.paras.map((p, i) => <p key={i} className="whitespace-pre-line"><Linkify text={p.replace(/^[“"]|[”"]$/g, '')} /></p>)}</div>
      ))}
      {s.images.length > 0 && (
        <div className={`mt-5 grid gap-3 ${s.images.length > 1 ? 'sm:grid-cols-2 lg:grid-cols-3' : ''}`}>
          {s.images.map((src) => <Zoomable key={src} src={src} alt={titleCase(s.heading)} className={s.images.length > 1 ? 'aspect-[4/3]' : 'max-h-[560px] border bg-white'} imgClassName={s.images.length > 1 ? '' : 'object-contain'} />)}
        </div>
      )}
      {s.links.length > 0 && <div className="mt-4 grid gap-3 md:grid-cols-2">{s.links.map((l) => <DocLink key={l.href} href={l.href} title={l.label && !/click/i.test(l.label) ? l.label : titleCase(s.heading)} />)}</div>}
    </section>
  )
}

export function EmergencyHotlines() {
  return (
    <section id="hotlines-section" aria-labelledby="hotlines" className="scroll-mt-28 rounded-2xl border border-red-600/20 bg-red-50/60 p-5 sm:p-6 dark:border-red-400/20 dark:bg-red-950/20">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 id="hotlines" className="scroll-mt-28 flex items-center gap-2 font-heading text-2xl font-semibold"><Siren className="size-6 text-red-600 dark:text-red-400" /> Emergency hotlines</h2>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Radio className="size-4" /> Radio frequency <span className="font-semibold text-foreground tabular-nums">{radioFrequency}</span></p>
      </div>
      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {hotlines.map((h) => (
          <li key={h.agency} className="flex flex-col gap-2 rounded-xl border bg-card p-4">
            <div>
              <p className="font-semibold">{h.agency}</p>
              <p className="text-xs text-muted-foreground">{h.name}</p>
            </div>
            <div className="mt-auto flex flex-wrap gap-2">
              {h.numbers.map((n) => (
                <Button key={n} asChild size="sm" variant={n === '911' ? 'destructive' : 'outline'} className="tabular-nums">
                  <a href={tel(n)} aria-label={`Call ${h.agency} at ${n}`}><Phone /> {n}</a>
                </Button>
              ))}
            </div>
            {h.note && <p className="text-xs text-muted-foreground">{h.note}</p>}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">Tap a number to call it from your phone.</p>
    </section>
  )
}

export function Contact() {
  return (
    <>
      <PageHeader eyebrow="Contact us" title="Get in touch" lead="Emergency hotlines, the Municipal Hall’s address, and every office’s e-mail address." />
      <Container className="mt-12">
        <EmergencyHotlines />
      </Container>
      <Container className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div className="grid content-start gap-4">
          <Card className="gap-2 p-6">
            <p className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><MapPin className="size-4 text-gold" /> Office address</p>
            <p className="font-heading text-xl font-semibold">{contact.address}</p>
            <a href="https://maps.google.com/?q=Municipal+Hall+of+Bayombong" target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-primary dark:text-gold">Get directions <ArrowUpRight className="size-3.5" /></a>
          </Card>
          <DocLink href={contact.emails} title="Offices e-mail directory" meta="Spreadsheet of every office’s e-mail address" />
          <a href={contact.facebook} target="_blank" rel="noreferrer" className="group flex items-center gap-3 rounded-xl border bg-card p-3 transition hover:border-primary/40">
            <span className="grid size-10 place-items-center rounded-lg bg-[#1877f2] text-white"><FacebookIcon className="size-5" /></span>
            <span className="flex-1"><span className="block font-medium">LGU Bayombong on Facebook</span><span className="text-xs text-muted-foreground">Announcements and advisories</span></span>
            <ArrowUpRight className="size-4 text-muted-foreground" />
          </a>
        </div>
        <div className="overflow-hidden rounded-2xl border">
          <iframe title="Location of the Municipal Hall of Bayombong" src={contact.map} loading="lazy" className="h-full min-h-[440px] w-full" />
        </div>
      </Container>
      <Container className="mt-16">
        <SectionTitle eyebrow="Directory" title="Find an office" />
        <div className="flex flex-wrap gap-2">
          {OFFICES.map((o) => <Badge key={o.slug} asChild variant="outline" className="h-8 px-3 text-sm"><Link to={`/${o.slug}`}>{o.abbr ?? o.name}</Link></Badge>)}
        </div>
      </Container>
    </>
  )
}

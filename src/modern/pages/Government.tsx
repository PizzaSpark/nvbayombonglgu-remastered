import { Link } from '@tanstack/react-router'
import { ArrowRight, Award, Droplets, Eye, HandHeart, Target, Trees, Waves } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ASSETS, img } from '@/content/site'
import { useContent } from '@/content/query'
import { Container, FacebookIcon, PageHeader, SectionTitle, Zoomable } from '../ui'

const ABOUT = 'About'
const aboutCrumb = [{ to: '/about-us', label: ABOUT }]

export function AboutHub() {
  const { officials } = useContent()
  const links = [
    { to: '/list-of-lgu-officials', title: 'LGU Officials', desc: 'The vice mayor and members of the Sangguniang Bayan.', image: officials[0]?.photo },
    { to: '/mayors-corner', title: "Mayor's Corner", desc: 'A message from the mayor and the awards the town has earned.', image: ASSETS.mayorPhoto },
    { to: '/mission-vision', title: 'Mission & Vision', desc: 'What the Local Government Unit of Bayombong commits to.', image: ASSETS.aerials[2] },
    { to: '/official-seal-and-symbol', title: 'Official Seal & Symbol', desc: 'Bayanihan, two rivers, water carriers and bamboo.', image: ASSETS.townSeal },
  ]
  return (
    <>
      <PageHeader eyebrow="About us" title="Bayombong, the capital of Nueva Vizcaya" lead="A first-class municipality, the seat of the provincial government and the educational center of the province." image={ASSETS.aerials[1]} />
      <Container className="mt-12 grid gap-4 sm:grid-cols-2">
        {links.map((l) => (
          <Link key={l.to} to={l.to} className="group grid grid-cols-[96px_1fr] items-center gap-5 rounded-2xl border bg-card p-4 transition hover:border-primary/40 hover:shadow-md">
            <img src={img(l.image!, 'sm')} alt="" className="size-24 rounded-xl bg-muted object-cover" loading="lazy" />
            <div>
              <p className="font-heading text-xl font-semibold">{l.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{l.desc}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary dark:text-gold">Open <ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></span>
            </div>
          </Link>
        ))}
      </Container>
    </>
  )
}

const honor = (n: string) => n.replace(/^HON\.\s*/, '')

export function Officials() {
  const { officials, mayor } = useContent()
  const [vice, ...rest] = officials
  const councilors = rest.filter((o) => /Sangguniang Bayan Member/i.test(o.role))
  const exOfficio = rest.filter((o) => !/Sangguniang Bayan Member/i.test(o.role))
  return (
    <>
      <PageHeader eyebrow="Sangguniang Bayan" title="LGU Officials" lead="The legislative body of the Municipality of Bayombong, presided over by the Municipal Vice Mayor." crumbs={aboutCrumb} />
      <Container className="mt-12">
        <div className="grid gap-4 lg:grid-cols-2">
          <PersonFeature name={mayor.name} role="Municipal Mayor" photo={ASSETS.mayorPhoto} to="/mayors-corner" contain />
          {vice && <PersonFeature name={honor(vice.name)} role={vice.role} photo={vice.photo} />}
        </div>

        <SectionTitle className="mt-16" eyebrow={`${councilors.length} members`} title="Municipal Councilors" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {councilors.map((o) => <PersonCard key={o.name} {...o} />)}
        </div>

        <SectionTitle className="mt-16" eyebrow="Ex-officio members" title="Sectoral representatives" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {exOfficio.map((o) => <PersonCard key={o.name} {...o} />)}
        </div>
      </Container>
    </>
  )
}

function PersonFeature({ name, role, photo, to, contain }: { name: string; role: string; photo: string; to?: string; contain?: boolean }) {
  return (
    <Card className="flex-row items-center gap-0 overflow-hidden py-0">
      <img src={img(photo, 'sm')} alt={name} className={`h-44 w-40 shrink-0 bg-gradient-to-b from-accent to-secondary md:h-52 md:w-48 ${contain ? 'object-contain object-bottom' : 'object-cover'}`} loading="lazy" />
      <CardContent className="p-6">
        <Badge variant="secondary">{role}</Badge>
        <p className="mt-3 font-heading text-2xl leading-tight font-semibold">{name}</p>
        {to && <Link to={to} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary dark:text-gold">Mayor's Corner <ArrowRight className="size-4" /></Link>}
      </CardContent>
    </Card>
  )
}

function PersonCard({ name, role, photo }: { name: string; role: string; photo: string }) {
  return (
    <Card className="gap-0 overflow-hidden py-0 transition hover:shadow-md">
      <div className="aspect-[4/3] overflow-hidden bg-muted">
        <img src={img(photo, 'sm')} alt={honor(name)} loading="lazy" className="h-full w-full object-cover object-top" />
      </div>
      <CardContent className="flex items-start gap-3 p-4">
        <div>
          <p className="font-semibold leading-tight">{honor(name)}</p>
          <p className="mt-1 text-sm text-muted-foreground">{role.replace('kabataan', 'Kabataan')}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export function MayorsCorner() {
  const { mayor } = useContent()
  return (
    <>
      <section className="relative overflow-hidden border-b bg-forest text-white">
        <div aria-hidden className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: `url(${img(ASSETS.townHallBg, 'sm')})` }} />
        <Container className="relative grid items-end gap-8 pt-12 md:grid-cols-[1fr_auto]">
          <div className="pb-12">
            <p className="text-xs font-bold tracking-[0.18em] text-gold uppercase">Mayor’s Corner</p>
            <h1 className="mt-2 font-heading text-4xl font-semibold md:text-6xl">{mayor.name}</h1>
            <p className="mt-2 text-lg text-white/80">{mayor.title} · {mayor.term.replace(' - ', ' – ')}</p>
            <Button asChild variant="outline" className="mt-6 gap-2 rounded-full border-white/30 bg-white/5 text-white hover:bg-white/15 hover:text-white">
              <a href={mayor.facebook} target="_blank" rel="noreferrer"><FacebookIcon /> Follow on Facebook</a>
            </Button>
          </div>
          <img src={img(ASSETS.mayorPhoto)} alt={mayor.name} className="mx-auto h-72 w-auto object-contain md:h-96" />
        </Container>
      </section>
      <Container className="mt-14 grid gap-12 lg:grid-cols-[1.2fr_1fr]">
        <article>
          <SectionTitle eyebrow="Mayor's message" title="Welcome to Bayombong" />
          <div className="space-y-4 text-lg leading-relaxed text-foreground/85">
            {mayor.message.map((m, i) => <p key={i} className={i === 0 ? 'first-letter:float-left first-letter:mr-2 first-letter:font-heading first-letter:text-6xl first-letter:leading-none first-letter:text-primary dark:first-letter:text-gold' : ''}>{m}</p>)}
          </div>
        </article>
        <aside>
          <SectionTitle eyebrow="Recognition" title="Achievements" />
          <div className="grid grid-cols-2 gap-3">
            {mayor.achievements.map((a) => (
              <figure key={a.title} className="rounded-xl border bg-card p-2">
                <Zoomable src={a.img} alt={a.title} caption={a.title} className="aspect-square bg-secondary" imgClassName="object-contain p-2" />
                <figcaption className="flex gap-1.5 px-1 pt-2 pb-1 text-xs leading-snug font-medium"><Award className="size-3.5 shrink-0 text-gold" />{a.title}</figcaption>
              </figure>
            ))}
          </div>
        </aside>
      </Container>
    </>
  )
}

export function MissionVision() {
  const { missionVision } = useContent()
  return (
    <>
      <PageHeader eyebrow="Our commitment" title="Mission & Vision" crumbs={aboutCrumb} image={ASSETS.aerials[0]} />
      <Container className="mt-12 grid gap-6 lg:grid-cols-2">
        {[
          { icon: Eye, label: 'Our vision', text: missionVision.vision },
          { icon: Target, label: 'Our mission', text: missionVision.mission },
        ].map(({ icon: Icon, label, text }) => (
          <Card key={label} className="relative gap-0 overflow-hidden p-8 md:p-10">
            <span aria-hidden className="absolute -top-4 right-4 font-heading text-[10rem] leading-none text-gold/20">”</span>
            <span className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground"><Icon /></span>
            <p className="mt-6 text-xs font-bold tracking-[0.18em] text-primary uppercase dark:text-gold">{label}</p>
            <p className="mt-3 font-heading text-2xl leading-snug md:text-[1.7rem]">{text}</p>
          </Card>
        ))}
      </Container>
    </>
  )
}

const SEAL_ICONS = [HandHeart, Waves, Droplets, Trees]
export function Seal() {
  const { sealSymbols } = useContent()
  return (
    <>
      <PageHeader eyebrow="Seal symbolism" title="Official Seal & Symbol" lead="Bayombong Municipality Seal Symbolism — every element points back to the origin of the town’s name." crumbs={aboutCrumb} />
      <Container className="mt-12 grid items-start gap-12 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div className="lg:sticky lg:top-28">
          <Zoomable src={ASSETS.townSeal} alt="Official seal of the Municipality of Bayombong" className="aspect-square rounded-full bg-white p-4 shadow-xl ring-8 ring-gold/30" imgClassName="object-contain" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {sealSymbols.map((s, i) => {
            const Icon = SEAL_ICONS[i % SEAL_ICONS.length]
            return (
              <Card key={s.title}>
                <CardHeader>
                  <span className="mb-2 grid size-10 place-items-center rounded-lg bg-accent text-accent-foreground"><Icon className="size-5" /></span>
                  <CardTitle className="font-heading text-xl">{s.title}</CardTitle>
                  <CardDescription className="text-[0.95rem] leading-relaxed">{s.text}</CardDescription>
                </CardHeader>
              </Card>
            )
          })}
        </div>
      </Container>
    </>
  )
}

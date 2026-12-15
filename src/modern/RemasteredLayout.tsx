import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  ArrowUpRight, FileText, Globe, Landmark, MapPin, Menu, Moon, Mountain, Phone, Search, Sun,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut,
} from '@/components/ui/command'
import {
  NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { ASSETS, OFFICES, img } from '@/content/site'
import { useContent } from '@/content/query'
import type { Content } from '@/content/structured'
import { contact } from '@/content/structured'
import { GOV_LINKS } from '@/content/gov'
import { useDesign } from '@/hooks/use-design'
import { buildIndex } from './search-index'
import { useSafeTriangle } from './use-safe-triangle'
import { cn } from '@/lib/utils'

const hasContent = (pages: Content['pages'], slug: string) => (pages[slug]?.blocks ?? []).some((b) => b.t !== 'h1')

const ABOUT = [
  { to: '/list-of-lgu-officials', label: 'LGU Officials', desc: 'Vice mayor, councilors & ex-officio members' },
  { to: '/mayors-corner', label: "Mayor's Corner", desc: 'A message from the mayor and recent awards' },
  { to: '/mission-vision', label: 'Mission & Vision', desc: 'What the municipality commits to' },
  { to: '/official-seal-and-symbol', label: 'Official Seal & Symbol', desc: 'The meaning behind the seal' },
]
const SERVICES = [
  { to: contact.online, label: 'Online Transactions', desc: 'Apply, assess and pay online via Filipizen', external: true },
  { to: '/business-permit-and-licensing', label: 'Business Permit & Licensing', desc: 'Start, renew or retire a business' },
  { to: '/downloadables', label: 'Downloadable Forms', desc: 'Applications, clearances and LBP forms' },
]
const TOURISM = [
  { to: '/tourism-about', label: 'About Bayombong' },
  { to: '/tourist-attractions', label: 'Attractions' },
  { to: '/festival-events', label: 'Festivals & Events' },
  { to: '/travel-info', label: 'Travel Info' },
  { to: '/food-dining', label: 'Food & Dining' },
  { to: '/tourism-accomodations', label: 'Accommodations' },
]

function Brand({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn('flex items-center gap-2.5 rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none', className)}>
      <img src={img(ASSETS.townSeal, 'sm')} alt="" width={40} height={40} className="size-10 rounded-full bg-white object-contain p-0.5 ring-1 ring-black/5" />
      <span className="leading-tight">
        <span className="block font-heading text-lg font-semibold tracking-tight">Bayombong</span>
        <span className="block text-[0.7rem] font-medium tracking-wide whitespace-nowrap text-muted-foreground uppercase">Nueva Vizcaya · LGU</span>
      </span>
    </Link>
  )
}

function MenuCard({ to, label, desc, external }: { to: string; label: string; desc?: string; external?: boolean }) {
  const inner = (
    <div>
      <div className="flex items-center gap-1 text-sm font-semibold">{label}{external && <ArrowUpRight className="size-3.5 opacity-60" />}</div>
      {desc && <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-muted-foreground">{desc}</p>}
    </div>
  )
  return (
    <NavigationMenuLink asChild className="items-start">
      {external ? <a href={to} target="_blank" rel="noreferrer">{inner}</a> : <Link to={to}>{inner}</Link>}
    </NavigationMenuLink>
  )
}

function SearchDialog({ open, setOpen }: { open: boolean; setOpen: (o: boolean) => void }) {
  const navigate = useNavigate()
  const content = useContent()
  const items = useMemo(() => buildIndex(content), [content])
  const groups = useMemo(() => [...new Set(items.map((i) => i.group))], [items])
  return (
    <CommandDialog open={open} onOpenChange={setOpen} title="Search the site" description="Find pages, offices, forms and places">
      <CommandInput placeholder="Search offices, forms, officials, places…" />
      <CommandList className="max-h-[60vh]">
        <CommandEmpty>No results. Try “permit”, “MPDO” or “falls”.</CommandEmpty>
        {groups.map((g) => (
          <CommandGroup key={g} heading={g}>
            {items.filter((i) => i.group === g).map((i, n) => (
              <CommandItem
                key={`${g}${n}`}
                value={`${i.label} ${i.hint ?? ''} ${i.keywords ?? ''} ${g}`}
                onSelect={() => {
                  setOpen(false)
                  if (i.external) window.open(i.to, '_blank', 'noopener')
                  else navigate({ to: i.to })
                }}
              >
                <span className="truncate">{i.label}</span>
                {i.hint && <span className="ml-2 truncate text-xs text-muted-foreground">{i.hint}</span>}
                {i.external && <CommandShortcut><ArrowUpRight className="size-3.5" /></CommandShortcut>}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  )
}

function ThemeButton() {
  const { theme, setTheme } = useDesign()
  const dark = theme === 'dark'
  return (
    <Button variant="ghost" size="icon" aria-label={dark ? 'Use light theme' : 'Use dark theme'} onClick={() => setTheme(dark ? 'light' : 'dark')}>
      {dark ? <Sun /> : <Moon />}
    </Button>
  )
}

export function RemasteredLayout({ children }: { children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const nav = useSafeTriangle()

  // Tells the speed test on the report page (which loads this site in a frame) that content has rendered.
  useEffect(() => {
    if (window.parent !== window) window.parent.postMessage({ type: 'bayombong-ready' }, location.origin)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !(e.target as HTMLElement).closest('input,textarea'))) {
        e.preventDefault()
        setSearchOpen((o) => !o)
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="remastered flex min-h-svh flex-col bg-background font-sans text-foreground antialiased">
      <a href="#main" className="sr-only z-[70] rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>

      {/* GOVPH strip, as every Philippine LGU site carries */}
      <div className="bg-forest text-[0.72rem] text-white/80 dark:bg-black/40">
        <div className="mx-auto flex h-8 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <span className="font-bold tracking-wider text-white">GOVPH</span>
          <span className="hidden sm:inline">Republic of the Philippines · Province of Nueva Vizcaya</span>
          <Link to="/stats" className="ml-auto font-semibold text-gold underline-offset-2 hover:underline">Remaster report</Link>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-lg supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Brand />
          <NavigationMenu className="ml-4 hidden lg:flex" viewport={false} value={nav.value} onValueChange={nav.onValueChange}>
            <NavigationMenuList>
              <NavigationMenuItem value="about">
                <NavigationMenuTrigger {...nav.triggerProps('about')}>About</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="grid w-[460px] grid-cols-2 gap-1 p-1">
                    {ABOUT.map((a) => <MenuCard key={a.to} {...a} />)}
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem value="services">
                <NavigationMenuTrigger {...nav.triggerProps('services')}>Services</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="grid w-[340px] gap-1 p-1">
                    {SERVICES.map((a) => <MenuCard key={a.to} {...a} />)}
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem value="offices">
                <NavigationMenuTrigger {...nav.triggerProps('offices')}>Offices</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="w-[640px] p-1">
                    <div className="grid grid-cols-2 gap-0.5">
                      {OFFICES.map((o) => (
                        <NavigationMenuLink asChild key={o.slug} className="py-1.5">
                          <Link to={`/${o.slug}`}>
                            <span className="w-14 shrink-0 font-mono text-[0.68rem] font-semibold text-muted-foreground">{o.abbr ?? 'MMO'}</span>
                            <span className="truncate text-[0.8rem]">{o.name.replace(/^Municipal /, '')}</span>
                          </Link>
                        </NavigationMenuLink>
                      ))}
                    </div>
                    <Separator className="my-1" />
                    <NavigationMenuLink asChild><Link to="/offices" className="justify-center text-xs font-semibold">View all offices</Link></NavigationMenuLink>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem value="tourism">
                <NavigationMenuTrigger {...nav.triggerProps('tourism')}>Tourism</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="grid w-[420px] grid-cols-[150px_1fr] gap-2 p-1">
                    <NavigationMenuLink asChild className="h-full flex-col items-start justify-end overflow-hidden bg-cover bg-center p-3 text-white" style={{ backgroundImage: `linear-gradient(to top, rgb(0 0 0 / .7), transparent), url(${img(ASSETS.aerials[1], 'sm')})` }}>
                      <Link to="/tourism"><Mountain className="size-5" /><span className="font-heading text-base font-semibold">Visit Bayombong</span></Link>
                    </NavigationMenuLink>
                    <div className="grid gap-0.5">
                      {TOURISM.map((t) => <NavigationMenuLink asChild key={t.to}><Link to={t.to}>{t.label}</Link></NavigationMenuLink>)}
                    </div>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
                  <Link to="/contact">Contact</Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          <div className="ml-auto flex items-center gap-1">
            <Button variant="outline" className="hidden h-9 w-56 justify-start gap-2 text-muted-foreground md:flex" onClick={() => setSearchOpen(true)}>
              <Search className="size-4" /> Search the site
              <kbd className="ml-auto rounded border bg-muted px-1.5 font-mono text-[0.65rem]">Ctrl K</kbd>
            </Button>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Search" onClick={() => setSearchOpen(true)}><Search /></Button>
            <ThemeButton />
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu"><Menu /></Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[88vw] overflow-y-auto sm:max-w-sm">
                <SheetHeader><SheetTitle><Brand /></SheetTitle></SheetHeader>
                <nav className="px-4 pb-8" onClick={(e) => (e.target as HTMLElement).closest('a') && setMobileOpen(false)}>
                  <Link to="/" className="block py-3 font-medium">Home</Link>
                  <Accordion type="multiple">
                    {[
                      { k: 'About', items: ABOUT },
                      { k: 'Services', items: SERVICES },
                      { k: 'Offices', items: [{ to: '/offices', label: 'All offices' }, ...OFFICES.map((o) => ({ to: `/${o.slug}`, label: o.name }))] },
                      { k: 'Tourism', items: [{ to: '/tourism', label: 'Tourism home' }, ...TOURISM] },
                    ].map((g) => (
                      <AccordionItem key={g.k} value={g.k}>
                        <AccordionTrigger className="text-base">{g.k}</AccordionTrigger>
                        <AccordionContent className="grid gap-0.5">
                          {g.items.map((i) => 'external' in i && i.external
                            ? <a key={i.to} href={i.to} target="_blank" rel="noreferrer" className="rounded-md px-2 py-2 text-sm hover:bg-muted">{i.label} ↗</a>
                            : <Link key={i.to} to={i.to} className="rounded-md px-2 py-2 text-sm hover:bg-muted">{i.label}</Link>)}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                  <Link to="/contact" className="block py-3 font-medium">Contact</Link>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <SearchDialog open={searchOpen} setOpen={setSearchOpen} />

      <main id="main" className="flex-1">{children}</main>

      <footer className="mt-24 bg-forest text-white/80 dark:bg-black/30">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <img src={img(ASSETS.townSeal, 'sm')} alt="Seal of the Municipality of Bayombong" width={56} height={56} className="size-14 rounded-full bg-white p-0.5" loading="lazy" />
              <img src={img(ASSETS.phSeal, 'sm')} alt="Seal of the Republic of the Philippines" width={56} height={56} className="size-14 rounded-full bg-white p-0.5" loading="lazy" />
              <img src={img(ASSETS.bagongPilipinas, 'sm')} alt="Bagong Pilipinas" width={56} height={56} className="size-14 rounded-full bg-white object-contain p-0.5" loading="lazy" />
            </div>
            <p className="mt-5 font-heading text-xl font-semibold text-white">Municipality of Bayombong</p>
            <p className="mt-1 text-sm">The capital town of Nueva Vizcaya — the educational center of the province.</p>
            <p className="mt-4 flex items-start gap-2 text-sm"><MapPin className="mt-0.5 size-4 shrink-0 text-gold" />{contact.address}</p>
            <Link to="/contact" hash="hotlines" className="mt-3 inline-flex items-center gap-2 rounded-full bg-red-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-red-700"><Phone className="size-4" /> Emergency hotlines</Link>
          </div>
          <FooterCol title="Residents" links={[
            { to: contact.online, label: 'Online transactions', external: true },
            { to: '/downloadables', label: 'Downloadable forms' },
            { to: '/offices', label: 'Local offices' },
            { to: '/contact', label: 'Contact & directory' },
            { to: '/stats', label: 'Remaster report' },
          ]} icon={<FileText className="size-4" />} />
          <FooterCol title="Government" links={[
            { to: '/list-of-lgu-officials', label: 'LGU officials' },
            { to: '/mayors-corner', label: "Mayor's corner" },
            { to: '/mission-vision', label: 'Mission & vision' },
            { to: '/official-seal-and-symbol', label: 'Official seal' },
          ]} icon={<Landmark className="size-4" />} />
          <FooterCol title="Government links" links={GOV_LINKS.map((g) => ({ to: g.href, label: g.label, external: true }))} icon={<Globe className="size-4" />} />
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:px-6">
            <span>Republic of the Philippines. All content is in the public domain unless otherwise stated.</span>
            <span className="sm:ml-auto">Unofficial concept remaster · <a href="https://nvbayombonglgu.com/" className="underline hover:text-white">official site ↗</a> · <Link to="/stats" className="underline hover:text-white">remaster report</Link></span>
          </div>
        </div>
      </footer>
    </div>
  )
}

function FooterCol({ title, links, icon }: { title: string; links: { to: string; label: string; external?: boolean }[]; icon: ReactNode }) {
  return (
    <div>
      <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-white"><span className="text-gold">{icon}</span>{title}</p>
      <ul className="grid gap-2 text-sm">
        {links.map((l) => (
          <li key={l.label}>
            {l.external
              ? <a href={l.to} target="_blank" rel="noreferrer" className="hover:text-white hover:underline">{l.label}</a>
              : <Link to={l.to} className="hover:text-white hover:underline">{l.label}</Link>}
          </li>
        ))}
      </ul>
    </div>
  )
}

export { hasContent }

import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { officeBySlug } from '@/content/site'
import { useTitle } from '@/hooks/use-design'
import { RemasteredLayout } from './RemasteredLayout'
import { Container } from './ui'
import { Home } from './pages/Home'
import { AboutHub, MayorsCorner, MissionVision, Officials, Seal } from './pages/Government'
import { BusinessPermits, Contact, Downloadables, OfficePage, OfficesIndex, OnlineServices } from './pages/Services'
import { Stats } from './pages/Stats'
import { Accommodations, Attractions, Festivals, FoodDining, TourismAbout, TourismArticle, TourismHome, TravelInfo } from './pages/Tourism'

const SITE = 'Municipality of Bayombong'

const ARTICLES: Record<string, string> = {
  'history-and-cultural-heritage': 'History & Cultural Heritage',
  'geography-and-location-map': 'Geography & Location',
  'demographic-and-economic-profile': 'Demographic & Economic Profile',
  'tourism-mission-vision': 'Culture & Tourism Vision',
}

const PAGES: Record<string, { title: string; render: () => ReactNode }> = {
  'about-us': { title: 'About', render: () => <AboutHub /> },
  'list-of-lgu-officials': { title: 'LGU Officials', render: () => <Officials /> },
  'mayors-corner': { title: "Mayor's Corner", render: () => <MayorsCorner /> },
  'mission-vision': { title: 'Mission & Vision', render: () => <MissionVision /> },
  'official-seal-and-symbol': { title: 'Official Seal & Symbol', render: () => <Seal /> },
  'clearance-permits': { title: 'Online Services', render: () => <OnlineServices /> },
  'business-permit-and-licensing': { title: 'Business Permit & Licensing', render: () => <BusinessPermits /> },
  downloadables: { title: 'Downloadable Forms', render: () => <Downloadables /> },
  offices: { title: 'Local Offices', render: () => <OfficesIndex /> },
  contact: { title: 'Contact', render: () => <Contact /> },
  stats: { title: 'Remaster report', render: () => <Stats /> },
  tourism: { title: 'Visit Bayombong', render: () => <TourismHome /> },
  'tourism-about': { title: 'About Bayombong · Tourism', render: () => <TourismAbout /> },
  'tourist-attractions': { title: 'Tourist Attractions', render: () => <Attractions /> },
  'festival-events': { title: 'Festivals & Events', render: () => <Festivals /> },
  'travel-info': { title: 'Travel Info', render: () => <TravelInfo /> },
  'food-dining': { title: 'Food & Dining', render: () => <FoodDining /> },
  'tourism-accomodations': { title: 'Where to Stay', render: () => <Accommodations /> },
}
for (const [slug, title] of Object.entries(ARTICLES)) PAGES[slug] = { title, render: () => <TourismArticle slug={slug} title={title} /> }

export function RemasteredHome() {
  useTitle(`${SITE}, Nueva Vizcaya — Official Website`)
  return <RemasteredLayout><Home /></RemasteredLayout>
}

export function RemasteredPage({ slug }: { slug: string }) {
  const office = officeBySlug[slug]
  const page = PAGES[slug]
  const title = office ? (office.abbr ? `${office.abbr} · ${office.name}` : office.name) : page?.title ?? 'Page'
  useTitle(`${title} · ${SITE}`)
  return <RemasteredLayout>{office ? <OfficePage slug={slug} /> : page ? page.render() : <NotFoundBody />}</RemasteredLayout>
}

function NotFoundBody() {
  return (
    <Container className="grid min-h-[50vh] place-items-center text-center">
      <div>
        <p className="font-heading text-7xl font-semibold text-gold">404</p>
        <p className="mt-2 text-xl font-semibold">This page doesn’t exist.</p>
        <Button asChild className="mt-6 rounded-full"><Link to="/">Back to home</Link></Button>
      </div>
    </Container>
  )
}

export function RemasteredNotFound() {
  useTitle(`Page not found · ${SITE}`)
  return <RemasteredLayout><NotFoundBody /></RemasteredLayout>
}

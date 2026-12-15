import { useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, ChevronRight, ExternalLink, FileSpreadsheet, FileText, Folder, Image as ImageIcon, Maximize2 } from 'lucide-react'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { clean, img, imgSize, isImageUrl, route, type Block } from '@/content/site'
import { cn } from '@/lib/utils'

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6', className)}>{children}</div>
}

export function PageHeader({
  eyebrow, title, lead, crumbs = [], children, image,
}: { eyebrow?: string; title: string; lead?: ReactNode; crumbs?: { to: string; label: string }[]; children?: ReactNode; image?: string }) {
  return (
    <section className="relative overflow-hidden border-b bg-secondary/60">
      {image && (
        <div aria-hidden className="absolute inset-0 bg-cover bg-center opacity-[0.13] dark:opacity-[0.1]" style={{ backgroundImage: `url(${img(image, 'sm')})` }} />
      )}
      <div aria-hidden className="absolute -top-24 -right-24 size-72 rounded-full bg-gold/25 blur-3xl" />
      <Container className="relative py-10 md:py-14">
        <Breadcrumb className="mb-5">
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink asChild><Link to="/">Home</Link></BreadcrumbLink></BreadcrumbItem>
            {crumbs.map((c) => (
              <span key={c.to} className="contents">
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbLink asChild><Link to={c.to}>{c.label}</Link></BreadcrumbLink></BreadcrumbItem>
              </span>
            ))}
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage className="max-w-[50vw] truncate">{title}</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        {eyebrow && <p className="mb-2 text-xs font-bold tracking-[0.18em] text-primary uppercase dark:text-gold">{eyebrow}</p>}
        <h1 className="max-w-4xl font-heading text-4xl leading-[1.05] font-semibold tracking-tight md:text-5xl">{title}</h1>
        {lead && <div className="mt-4 max-w-2xl text-lg text-muted-foreground">{lead}</div>}
        {children && <div className="mt-6">{children}</div>}
      </Container>
    </section>
  )
}

export function SectionTitle({ eyebrow, title, children, className, id }: { eyebrow?: string; title: string; children?: ReactNode; className?: string; id?: string }) {
  return (
    <div className={cn('mb-8 max-w-3xl', className)} id={id}>
      {eyebrow && <p className="mb-2 text-xs font-bold tracking-[0.18em] text-primary uppercase dark:text-gold">{eyebrow}</p>}
      <h2 className="scroll-mt-24 font-heading text-3xl font-semibold tracking-tight md:text-4xl">{title}</h2>
      {children && <div className="mt-3 text-muted-foreground">{children}</div>}
    </div>
  )
}

/** Image that opens full-size in a dialog. */
export function Zoomable({ src, alt, className, imgClassName, caption }: { src: string; alt: string; className?: string; imgClassName?: string; caption?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn('group relative block overflow-hidden rounded-xl bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none', className)} aria-label={`Enlarge: ${alt}`}>
        <img src={img(src, 'sm')} alt={alt} loading="lazy" {...imgSize(src)} className={cn('h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]', imgClassName)} />
        <span className="absolute right-2 bottom-2 grid size-8 place-items-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur transition group-hover:opacity-100 group-focus-visible:opacity-100"><Maximize2 className="size-4" /></span>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[94vh] w-auto max-w-[96vw] overflow-auto p-2 sm:max-w-[min(96vw,1400px)]">
          <DialogTitle className="sr-only">{alt}</DialogTitle>
          <DialogDescription className="sr-only">Full-size image</DialogDescription>
          <img src={img(src)} alt={alt} className="mx-auto max-h-[86vh] w-auto rounded-lg object-contain" />
          {caption && <p className="px-2 pb-1 text-center text-sm text-muted-foreground">{caption}</p>}
        </DialogContent>
      </Dialog>
    </>
  )
}

export function docKind(href: string) {
  if (/spreadsheets/.test(href)) return { label: 'Spreadsheet', Icon: FileSpreadsheet }
  if (/drive\/folders|drive\.google\.com\/drive/.test(href)) return { label: 'Folder', Icon: Folder }
  if (/docs\.google\.com\/document/.test(href)) return { label: 'Document', Icon: FileText }
  if (/drive\.google\.com\/file/.test(href)) return { label: 'File', Icon: FileText }
  if (isImageUrl(href)) return { label: 'Image', Icon: ImageIcon }
  if (/facebook\.com/.test(href)) return { label: 'Facebook', Icon: ExternalLink }
  return { label: 'Link', Icon: ExternalLink }
}

/** A document / external resource rendered as a clear, labelled row. */
export function DocLink({ href, title, meta, className }: { href: string; title: string; meta?: string; className?: string }) {
  const r = route(href)
  const { label, Icon } = docKind(href)
  const body = (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground"><Icon className="size-5" /></span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{title}</span>
        <span className="block text-xs text-muted-foreground">{meta ?? (r.internal ? 'Page on this site' : `${label} · opens in a new tab`)}</span>
      </span>
      {r.internal ? <ChevronRight className="size-4 text-muted-foreground" /> : <ArrowUpRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
    </>
  )
  const cls = cn('group flex items-center gap-3 rounded-xl border bg-card p-3 transition hover:border-primary/40 hover:shadow-sm', className)
  return r.internal ? <Link to={r.to} className={cls}>{body}</Link> : <a href={href} target="_blank" rel="noreferrer" className={cls}>{body}</a>
}

/** Turns e-mail addresses and PH phone numbers in plain text into links. */
export function Linkify({ text }: { text: string }) {
  const parts = text.split(/([\w.+-]+@[\w-]+\.[\w.]+|(?:\+63|0)9\d{2}[\s-]?\d{3}[\s-]?\d{4}|\+63 \d{3} \d{3} \d{4})/g)
  return (
    <>
      {parts.map((p, i) => {
        if (/@/.test(p)) return <a key={i} href={`mailto:${p}`} className="font-medium text-primary underline-offset-4 hover:underline dark:text-gold">{p}</a>
        if (/^(\+63|0)9|^\+63 /.test(p)) return <a key={i} href={`tel:${p.replace(/[\s-]/g, '')}`} className="font-medium text-primary underline-offset-4 hover:underline dark:text-gold">{p}</a>
        return <span key={i}>{p}</span>
      })}
    </>
  )
}

/** Clean article rendering for free-form pages. */
export function Prose({ blocks }: { blocks: Block[] }) {
  const out: ReactNode[] = []
  let list: string[] = []
  const flush = () => { if (list.length) out.push(<ul key={`l${out.length}`} className="my-4 list-disc space-y-2 pl-6 marker:text-gold">{list.map((t, i) => <li key={i}>{t}</li>)}</ul>); list = [] }
  blocks.forEach((b, i) => {
    if (b.t !== 'li') flush()
    switch (b.t) {
      case 'h2': case 'h3': out.push(<h2 key={i} className="mt-12 mb-3 font-heading text-2xl font-semibold tracking-tight first:mt-0 md:text-3xl">{b.text}</h2>); break
      case 'h4': case 'h5': case 'h6': out.push(<h3 key={i} className="mt-8 mb-2 text-lg font-semibold">{b.text}</h3>); break
      case 'li': list.push(clean(b.text)); break
      case 'p': case 'text': {
        const lines = clean(b.text).split('\n').filter(Boolean)
        const m = lines[0].match(/^([^:]{3,40}):\s*(.+)$/)
        if (lines.length === 1 && m) out.push(<p key={i} className="my-3 leading-relaxed"><strong className="font-semibold">{m[1]}:</strong> {m[2]}</p>)
        else if (lines.length > 2) out.push(<div key={i} className="my-4 rounded-xl border bg-card p-4"><p className="font-semibold">{lines[0]}</p><ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">{lines.slice(1).map((l) => <li key={l} className="flex gap-2"><span className="text-gold">•</span>{l}</li>)}</ul></div>)
        else out.push(<p key={i} className="my-3 leading-relaxed whitespace-pre-line">{lines.join('\n')}</p>)
        break
      }
      case 'img': out.push(<Zoomable key={i} src={b.src} alt="Illustration" className="my-6 max-w-xl bg-transparent" imgClassName="object-contain" />); break
      case 'iframe': out.push(<iframe key={i} src={b.src} title="Map of Bayombong" loading="lazy" className="my-6 aspect-video w-full rounded-xl border" />); break
      case 'link':
        if (isImageUrl(b.href) && blocks[i + 1]?.t === 'img') break
        if (b.href !== '#') out.push(<DocLink key={i} href={b.href} title={b.text || 'Open link'} className="my-2 max-w-xl" />)
        break
    }
  })
  flush()
  return <div className="text-[1.02rem] text-foreground/90">{out}</div>
}

export function EmptyNotice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed bg-card p-8 text-center md:p-12">
      <p className="font-heading text-2xl font-semibold">{title}</p>
      <div className="mx-auto mt-2 max-w-xl text-muted-foreground">{children}</div>
    </div>
  )
}

export function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={cn('size-4', className)}>
      <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z" />
    </svg>
  )
}

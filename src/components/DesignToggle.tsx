import { Link } from '@tanstack/react-router'
import { BarChart3, Sparkles } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useDesign } from '@/hooks/use-design'

/** Fixed bottom-right switch between the original look and the remaster. */
export function DesignToggle() {
  const { design, toggle } = useDesign()
  const on = design === 'remastered'
  return (
    <div
      className="fixed right-4 bottom-4 z-[60] flex items-center rounded-full border border-black/10 bg-white/90 p-0.5 text-[11px] font-semibold text-neutral-800 shadow-lg shadow-black/10 backdrop-blur-md select-none sm:right-5 sm:bottom-5 dark:border-white/10 dark:bg-neutral-900/85 dark:text-neutral-100"
      style={{ fontFamily: "'Plus Jakarta Sans Variable', system-ui, sans-serif" }}
    >
      <Link to="/stats" className="flex items-center gap-1 rounded-full py-1 pr-2 pl-2 transition hover:bg-black/5 dark:hover:bg-white/10">
        <BarChart3 className="size-3 text-amber-500" aria-hidden /> Report
      </Link>
      <span aria-hidden className="h-3.5 w-px bg-black/10 dark:bg-white/15" />
      <Tooltip>
        <TooltipTrigger asChild>
          <label htmlFor="design-toggle" className="flex cursor-pointer items-center gap-1.5 rounded-full py-1 pr-1 pl-2 transition hover:bg-black/5 dark:hover:bg-white/10">
            <Sparkles className={`size-3 transition-colors ${on ? 'text-amber-500' : 'text-neutral-400'}`} aria-hidden />
            <span>{on ? 'Remastered' : 'Original'}</span>
            <Switch id="design-toggle" size="sm" checked={on} onCheckedChange={toggle} aria-label="Show the remastered design" />
          </label>
        </TooltipTrigger>
        <TooltipContent side="top" align="end" sideOffset={8}>
          {on ? 'Switch back to the original website design' : 'See the remastered design — same information, rebuilt'}
        </TooltipContent>
      </Tooltip>
    </div>
  )
}

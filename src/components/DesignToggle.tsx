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
    <div className="fixed right-4 bottom-4 z-[60] flex flex-col items-end gap-1.5 sm:right-5 sm:bottom-5 font-sans" style={{ fontFamily: "'Plus Jakarta Sans Variable', system-ui, sans-serif" }}>
      <Link
        to="/stats"
        className="flex items-center gap-1.5 rounded-full border border-black/10 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-neutral-800 shadow-lg shadow-black/10 backdrop-blur-md transition hover:bg-white dark:border-white/10 dark:bg-neutral-900/85 dark:text-neutral-100"
      >
        <BarChart3 className="size-3 text-amber-500" aria-hidden /> Remaster report
      </Link>
      <Tooltip>
        <TooltipTrigger asChild>
          <label
            htmlFor="design-toggle"
            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-black/10 bg-white/90 py-1 pr-1.5 pl-2.5 text-[11px] font-semibold text-neutral-800 shadow-lg shadow-black/10 backdrop-blur-md select-none dark:border-white/10 dark:bg-neutral-900/85 dark:text-neutral-100"
          >
            <Sparkles className={`size-3 transition-colors ${on ? 'text-amber-500' : 'text-neutral-400'}`} aria-hidden />
            <span>{on ? 'Remastered' : 'Original'}</span>
            <Switch id="design-toggle" size="sm" checked={on} onCheckedChange={toggle} aria-label="Show the remastered design" />
          </label>
        </TooltipTrigger>
        <TooltipContent side="left" sideOffset={8}>
          {on ? 'Switch back to the original website design' : 'See the remastered design — same information, rebuilt'}
        </TooltipContent>
      </Tooltip>
    </div>
  )
}

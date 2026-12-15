import { Sparkles } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useDesign } from '@/hooks/use-design'

/** Fixed top-right switch between the original look and the remaster. */
export function DesignToggle() {
  const { design, toggle } = useDesign()
  const on = design === 'remastered'
  return (
    <div className="fixed top-2.5 right-3 z-[60] font-sans" style={{ fontFamily: "'Plus Jakarta Sans Variable', system-ui, sans-serif" }}>
      <Tooltip>
        <TooltipTrigger asChild>
          <label
            htmlFor="design-toggle"
            className="flex cursor-pointer items-center gap-2 rounded-full border border-black/10 bg-white/90 py-1.5 pr-2 pl-3 text-xs font-semibold text-neutral-800 shadow-lg shadow-black/10 backdrop-blur-md select-none dark:border-white/10 dark:bg-neutral-900/85 dark:text-neutral-100"
          >
            <Sparkles className={`size-3.5 transition-colors ${on ? 'text-amber-500' : 'text-neutral-400'}`} aria-hidden />
            <span className="hidden sm:inline">{on ? 'Remastered' : 'Original'}</span>
            <Switch id="design-toggle" checked={on} onCheckedChange={toggle} aria-label="Show the remastered design" />
          </label>
        </TooltipTrigger>
        <TooltipContent side="bottom" align="end">
          {on ? 'Switch back to the original website design' : 'See the remastered design — same information, rebuilt'}
        </TooltipContent>
      </Tooltip>
    </div>
  )
}

import { cn } from '@/lib/class-names'
import { useTranslate } from '@/i18n/use-translate'

/**
 * Compact All / Free filter bar shown above long model lists whenever both free and paid models are present.
 * Hidden automatically when a catalog has no free models or only free models.
 */
export function AgentPickerFreeFilterBar({
  totalCount,
  freeCount,
  freeOnly,
  onChange
}: {
  totalCount: number
  freeCount: number
  freeOnly: boolean
  onChange: (freeOnly: boolean) => void
}): React.JSX.Element | null {
  const t = useTranslate()
  if (freeCount <= 0 || freeCount >= totalCount) {
    return null
  }
  return (
    <div
      data-free-filter-bar=""
      className="flex shrink-0 items-center gap-1 border-b border-border/50 px-2.5 py-1.5"
    >
      <button
        type="button"
        data-free-filter="all"
        aria-pressed={!freeOnly}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => onChange(false)}
        className={cn(
          'rounded-md px-2 py-0.5 text-[11px] leading-4 transition-colors',
          !freeOnly
            ? 'bg-foreground/10 font-medium text-foreground'
            : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground'
        )}
      >
        {t('agentPicker.filterAll', 'All')} ({totalCount})
      </button>
      <button
        type="button"
        data-free-filter="free"
        aria-pressed={freeOnly}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => onChange(true)}
        className={cn(
          'rounded-md px-2 py-0.5 text-[11px] leading-4 transition-colors',
          freeOnly
            ? 'bg-emerald-500/20 font-medium text-emerald-700 dark:text-emerald-300'
            : 'text-muted-foreground hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300'
        )}
      >
        {t('agentPicker.freeTag', 'Free')} ({freeCount})
      </button>
    </div>
  )
}

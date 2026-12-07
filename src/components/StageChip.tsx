import type { CSSProperties } from 'react'
import type { Stage } from '../lib/types'
import { cn, getStage } from '../lib/utils'
import { ChevronDownIcon } from './icons'

const FALLBACK_COLOR = '#64748b'

export function stageChipStyle(color: string): CSSProperties {
  return { '--stage-color': color } as CSSProperties
}

interface StageChipProps {
  stage: Stage
  className?: string
  dot?: boolean
}

export function StageChip({ stage, className, dot = true }: StageChipProps) {
  return (
    <span className={cn('stage-chip', className)} style={stageChipStyle(stage.color)}>
      {dot ? <span className="stage-dot" aria-hidden="true" /> : null}
      <span className="truncate">{stage.name}</span>
    </span>
  )
}

interface StageSelectProps {
  stages: Stage[]
  value: string
  applicationLabel: string
  onChange: (stage: string) => void
  className?: string
}

/** A chip-shaped native select, so a stage change is a single interaction. */
export function StageSelect({
  stages,
  value,
  applicationLabel,
  onChange,
  className,
}: StageSelectProps) {
  const known = getStage(stages, value)
  const color = known?.color ?? FALLBACK_COLOR

  return (
    <span className={cn('relative inline-flex max-w-full', className)}>
      <select
        value={value}
        aria-label={`Change stage for ${applicationLabel}`}
        onChange={(event) => onChange(event.target.value)}
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
        className="stage-chip cursor-pointer appearance-none pr-6 pl-2.5 focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-1 focus-visible:ring-offset-white focus-visible:outline-none dark:focus-visible:ring-offset-slate-950 [&>option]:bg-white [&>option]:text-slate-800 dark:[&>option]:bg-slate-900 dark:[&>option]:text-slate-100"
        style={stageChipStyle(color)}
      >
        {known ? null : <option value={value}>{value || 'Unknown stage'}</option>}
        {stages.map((stage) => (
          <option key={stage.id} value={stage.name}>
            {stage.name}
          </option>
        ))}
      </select>
      <ChevronDownIcon
        size={12}
        className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 opacity-60"
      />
    </span>
  )
}

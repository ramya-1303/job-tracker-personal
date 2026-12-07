import type { ApplicationStats } from '../lib/utils'

interface StatsBarProps {
  stats: ApplicationStats
}

const METRICS = [
  { key: 'total', label: 'Applications', detail: 'in your tracker' },
  { key: 'active', label: 'Active', detail: 'still in progress' },
  { key: 'interviews', label: 'Interviews', detail: 'in the pipeline' },
  { key: 'offers', label: 'Offers', detail: 'received so far' },
] as const

export function StatsBar({ stats }: StatsBarProps) {
  return (
    <section
      aria-label="Application overview"
      className="overflow-hidden rounded-2xl bg-neutral-950 text-white dark:bg-white dark:text-neutral-950"
    >
      <div className="grid grid-cols-2 divide-x divide-y divide-white/15 sm:grid-cols-4 sm:divide-y-0 dark:divide-neutral-950/15">
        {METRICS.map((metric, index) => {
          const value = stats[metric.key]
          const detail =
            metric.key === 'active' && stats.followUpsDue > 0
              ? `${stats.followUpsDue} follow-up${stats.followUpsDue === 1 ? '' : 's'} due`
              : metric.detail

          return (
            <div
              key={metric.key}
              className={`min-h-32 px-5 py-5 sm:px-6 sm:py-6 ${index === 0 ? 'bg-white/[0.06] dark:bg-neutral-950/[0.06]' : ''}`}
            >
              <p className="text-sm font-medium text-white/65 dark:text-neutral-950/60">
                {metric.label}
              </p>
              <p
                className="mt-2 text-3xl font-semibold tracking-[-0.05em] tabular-nums sm:text-4xl"
                aria-label={`${value} ${metric.label}`}
              >
                {value}
              </p>
              <p className="mt-1 text-xs text-white/50 dark:text-neutral-950/50">
                {detail}
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}

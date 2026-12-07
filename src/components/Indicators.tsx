import type { Application } from '../lib/types'
import {
  cn,
  daysSince,
  followUpStatus,
  formatDate,
  isStaleApplied,
} from '../lib/utils'
import { STALE_APPLIED_DAYS } from '../lib/constants'
import { AlertTriangleIcon, CalendarIcon, ClockIcon } from './icons'

interface ApplicationLike {
  followUpDate: string
  currentStage: string
  appliedDate: string
}

export function AppliedAge({ appliedDate }: { appliedDate: string }) {
  const days = daysSince(appliedDate)
  let label: string
  if (days < 0) label = `in ${Math.abs(days)} days`
  else if (days === 0) label = 'today'
  else if (days === 1) label = '1 day ago'
  else label = `${days} days ago`

  return <span className="text-xs text-slate-500 dark:text-slate-400">{label}</span>
}

export function FollowUpBadge({ application }: { application: Pick<Application, 'followUpDate'> }) {
  const status = followUpStatus(application)
  if (status === 'none' || status === 'upcoming') return null

  const isOverdue = status === 'overdue'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium',
        isOverdue
          ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300'
          : 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
      )}
      title={`Follow-up date: ${formatDate(application.followUpDate)}`}
    >
      <ClockIcon size={11} />
      {isOverdue ? 'Follow-up overdue' : 'Follow up today'}
    </span>
  )
}

export function FollowUpCell({
  application,
}: {
  application: Pick<Application, 'followUpDate'>
}) {
  const status = followUpStatus(application)
  if (status === 'none') {
    return <span className="text-xs text-slate-400 dark:text-slate-500">—</span>
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <span className="text-xs text-slate-600 dark:text-slate-300">
        {formatDate(application.followUpDate)}
      </span>
      {status === 'upcoming' ? (
        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
          <CalendarIcon size={11} />
          Upcoming
        </span>
      ) : (
        <FollowUpBadge application={application} />
      )}
    </div>
  )
}

export function StaleBadge({
  application,
}: {
  application: Pick<Application, 'currentStage' | 'appliedDate'>
}) {
  if (!isStaleApplied(application)) return null
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300"
      title={`Still in Applied after ${STALE_APPLIED_DAYS}+ days`}
    >
      <AlertTriangleIcon size={11} />
      No reply · {daysSince(application.appliedDate)}d
    </span>
  )
}

export function ApplicationFlags({
  application,
  className,
}: {
  application: ApplicationLike
  className?: string
}) {
  const hasFollowUp = ['today', 'overdue'].includes(followUpStatus(application))
  const stale = isStaleApplied(application)
  if (!hasFollowUp && !stale) return null

  return (
    <div className={cn('flex flex-wrap items-center gap-1.5', className)}>
      <FollowUpBadge application={application} />
      <StaleBadge application={application} />
    </div>
  )
}

export function needsAttention(application: ApplicationLike): boolean {
  const status = followUpStatus(application)
  return (
    status === 'today' || status === 'overdue' || isStaleApplied(application)
  )
}

import type { Stage } from './types'

export const STALE_APPLIED_DAYS = 14

export const STAGE_COLORS = [
  { name: 'Indigo', value: '#6366f1' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Sky', value: '#0ea5e9' },
  { name: 'Teal', value: '#14b8a6' },
  { name: 'Emerald', value: '#10b981' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Rose', value: '#f43f5e' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Violet', value: '#8b5cf6' },
  { name: 'Slate', value: '#64748b' },
  { name: 'Stone', value: '#78716c' },
] as const

export const DEFAULT_STAGES: Stage[] = [
  { id: 'stage-applied', name: 'Applied', color: '#6366f1' },
  { id: 'stage-reply', name: 'Reply Received', color: '#0ea5e9' },
  { id: 'stage-screening', name: 'Screening Call', color: '#8b5cf6' },
  { id: 'stage-interview-scheduled', name: 'Interview Scheduled', color: '#3b82f6' },
  { id: 'stage-interview-done', name: 'Interview Done', color: '#14b8a6' },
  { id: 'stage-offer', name: 'Offer', color: '#10b981' },
  { id: 'stage-rejected', name: 'Rejected', color: '#f43f5e' },
  { id: 'stage-withdrawn', name: 'Withdrawn', color: '#f97316' },
  { id: 'stage-ghosted', name: 'Ghosted', color: '#64748b' },
]

/** Stage names that are considered "closed" for the Active stat. */
export const TERMINAL_STAGE_NAMES = ['rejected', 'withdrawn', 'ghosted']

export const SORT_OPTIONS = [
  { value: 'applied-desc', label: 'Newest applied' },
  { value: 'applied-asc', label: 'Oldest applied' },
  { value: 'updated-desc', label: 'Recently updated' },
] as const

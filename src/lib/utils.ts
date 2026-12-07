import type { Application, Contact, ImportantEmail, Stage, StageHistoryEntry } from './types'
import { STALE_APPLIED_DAYS, TERMINAL_STAGE_NAMES } from './constants'

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

export function uuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0
    const value = char === 'x' ? random : (random & 0x3) | 0x8
    return value.toString(16)
  })
}

export function localDateISO(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayISO(): string {
  return localDateISO(new Date())
}

export function nowISO(): string {
  return new Date().toISOString()
}

export function parseISODate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }
  return date
}

export function isValidISODate(value: string): boolean {
  return parseISODate(value) !== null
}

export function addDaysISO(value: string, days: number): string {
  const date = parseISODate(value) ?? new Date()
  date.setDate(date.getDate() + days)
  return localDateISO(date)
}

/** Whole calendar days from `from` until today. Negative values mean future dates. */
export function daysSince(value: string): number {
  const from = parseISODate(value)
  if (!from) return 0
  const today = new Date()
  const fromUTC = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())
  const todayUTC = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.round((todayUTC - fromUTC) / 86_400_000)
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

export function formatDate(value: string): string {
  if (!value) return '—'
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? parseISODate(value) : new Date(value)
  if (!date || Number.isNaN(date.getTime())) return '—'
  return dateFormatter.format(date)
}

export function formatDateTime(value: string): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return dateTimeFormatter.format(date)
}

export function relativeTime(value: string): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 45) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86_400) return `${Math.floor(seconds / 3600)}h ago`
  const days = Math.floor(seconds / 86_400)
  if (days < 14) return `${days}d ago`
  return formatDate(value)
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`
}

export function dayCountLabel(days: number): string {
  if (days <= 0) return 'today'
  if (days === 1) return '1 day'
  return `${days} days`
}

export function initials(value: string): string {
  const parts = value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
  if (parts.length === 0) return '?'
  return parts.map((part) => part[0]?.toUpperCase() ?? '').join('')
}

/** Returns a normalized http(s) URL, or null when the input cannot be a URL. */
export function normalizeUrl(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return ''
  // Browsers happily percent-encode spaces in a host, so reject them up front.
  if (/\s/.test(trimmed)) return null
  const withScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`
  try {
    const url = new URL(withScheme)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    const host = url.hostname
    if (!host) return null
    const isLocalhost = host === 'localhost'
    const isIpv4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(host)
    const isIpv6 = host.includes(':')
    const isDomain = /^(?:[a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z\d-]{2,63}$/i.test(host)
    if (!isLocalhost && !isIpv4 && !isIpv6 && !isDomain) return null
    return url.toString()
  } catch {
    return null
  }
}

export function isValidEmail(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) return true
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
}

export function getStage(stages: Stage[], name: string): Stage | undefined {
  return stages.find((stage) => stage.name === name)
}

export function getStageColor(stages: Stage[], name: string): string {
  return getStage(stages, name)?.color ?? '#64748b'
}

export function isTerminalStage(name: string): boolean {
  return TERMINAL_STAGE_NAMES.includes(name.trim().toLowerCase())
}

export function isInterviewStage(name: string): boolean {
  return /interview/i.test(name)
}

export function isOfferStage(name: string): boolean {
  return name.trim().toLowerCase() === 'offer'
}

export function isAppliedStage(name: string): boolean {
  return name.trim().toLowerCase() === 'applied'
}

export type FollowUpStatus = 'none' | 'today' | 'overdue' | 'upcoming'

export function followUpStatus(
  application: Pick<Application, 'followUpDate'>,
  today = todayISO(),
): FollowUpStatus {
  if (!application.followUpDate || !isValidISODate(application.followUpDate)) return 'none'
  if (application.followUpDate < today) return 'overdue'
  if (application.followUpDate === today) return 'today'
  return 'upcoming'
}

export function isStaleApplied(
  application: Pick<Application, 'currentStage' | 'appliedDate'>,
): boolean {
  return isAppliedStage(application.currentStage) && daysSince(application.appliedDate) >= STALE_APPLIED_DAYS
}

export interface ApplicationStats {
  total: number
  active: number
  interviews: number
  offers: number
  followUpsDue: number
}

export function getApplicationStats(applications: Application[]): ApplicationStats {
  const today = todayISO()
  return applications.reduce<ApplicationStats>(
    (stats, app) => {
      stats.total += 1
      if (!isTerminalStage(app.currentStage)) stats.active += 1
      if (isInterviewStage(app.currentStage)) stats.interviews += 1
      if (isOfferStage(app.currentStage)) stats.offers += 1
      const followUp = followUpStatus(app, today)
      if (followUp === 'today' || followUp === 'overdue') stats.followUpsDue += 1
      return stats
    },
    { total: 0, active: 0, interviews: 0, offers: 0, followUpsDue: 0 },
  )
}

export function buildStageHistory(stage: string, date: string, note = ''): StageHistoryEntry[] {
  return [{ stage, date, note }]
}

export function createEmail(): ImportantEmail {
  return { id: uuid(), subject: '', from: '', date: todayISO(), body: '' }
}

export function createContact(): Contact {
  return { name: '', role: '', email: '' }
}

/** Merge stage lists by case-insensitive name, keeping existing stages in place. */
export function mergeStages(existing: Stage[], incoming: Stage[]): Stage[] {
  const result = [...existing]
  const seen = new Set(existing.map((stage) => stage.name.trim().toLowerCase()))
  for (const stage of incoming) {
    const key = stage.name.trim().toLowerCase()
    if (!seen.has(key)) {
      result.push(stage)
      seen.add(key)
    }
  }
  return result
}

export function countStageUsage(applications: Application[], stageName: string): number {
  return applications.filter((app) => app.currentStage === stageName).length
}

export function readableError(error: unknown): string {
  if (error instanceof Error) return error.message
  return typeof error === 'string' ? error : 'Something went wrong.'
}

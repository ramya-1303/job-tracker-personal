import { DEFAULT_STAGES, STAGE_COLORS } from './constants'
import type {
  Application,
  Contact,
  ExportBundle,
  ImportantEmail,
  Stage,
  StageHistoryEntry,
} from './types'
import {
  isValidISODate,
  localDateISO,
  normalizeUrl,
  nowISO,
  todayISO,
  uuid,
} from './utils'

function downloadFile(content: string, mimeType: string, filename: string): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function buildExportBundle(
  applications: Application[],
  stages: Stage[],
): ExportBundle {
  return {
    app: 'job-tracker',
    version: 1,
    exportedAt: nowISO(),
    stages,
    applications,
  }
}

export function exportJSON(applications: Application[], stages: Stage[]): void {
  const bundle = buildExportBundle(applications, stages)
  downloadFile(
    JSON.stringify(bundle, null, 2),
    'application/json',
    `job-tracker-backup-${localDateISO()}.json`,
  )
}

function csvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`
  }
  return value
}

export function exportCSV(applications: Application[]): void {
  const headers = [
    'Company',
    'Role',
    'Stage',
    'Applied Date',
    'Follow-up Date',
    'Source',
    'Location',
    'Salary',
    'Job Link',
    'Notes',
    'Created At',
    'Updated At',
  ]
  const rows = applications.map((application) =>
    [
      application.company,
      application.role,
      application.currentStage,
      application.appliedDate,
      application.followUpDate,
      application.source,
      application.location,
      application.salary,
      application.jobLink,
      application.notes,
      application.createdAt,
      application.updatedAt,
    ]
      .map(csvCell)
      .join(','),
  )

  // A BOM helps spreadsheet apps detect UTF-8. This is still a local download.
  const csv = `\uFEFF${[headers.join(','), ...rows].join('\r\n')}`
  downloadFile(csv, 'text/csv;charset=utf-8', `job-applications-${localDateISO()}.csv`)
}

export interface ParsedImport {
  applications: Application[]
  stages: Stage[]
  warnings: string[]
  exportedAt: string | null
}

export class ImportValidationError extends Error {
  details: string[]

  constructor(message: string, details: string[] = []) {
    super(message)
    this.name = 'ImportValidationError'
    this.details = details
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function hexColor(value: unknown): string | null {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : null
}

function firstName(): string {
  return DEFAULT_STAGES[0].name
}

function sanitizeEmail(raw: unknown): ImportantEmail | null {
  if (!isRecord(raw)) return null
  const subject = asString(raw.subject).trim()
  const body = asString(raw.body).trim()
  if (!subject && !body) return null
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uuid(),
    subject: subject || 'Untitled email',
    from: asString(raw.from).trim(),
    date: isValidISODate(asString(raw.date)) ? asString(raw.date) : todayISO(),
    body,
  }
}

function sanitizeContact(raw: unknown): Contact | null {
  if (!isRecord(raw)) return null
  const name = asString(raw.name).trim()
  if (!name) return null
  return {
    name,
    role: asString(raw.role).trim(),
    email: asString(raw.email).trim(),
  }
}

function validDateTime(value: unknown): string | null {
  if (typeof value !== 'string' || !value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

export function parseImportData(raw: unknown): ParsedImport {
  if (!isRecord(raw)) {
    throw new ImportValidationError('This file does not contain a JSON object.')
  }
  if (!Array.isArray(raw.applications)) {
    throw new ImportValidationError(
      'This backup is missing an applications array.',
      ['Expected a file exported from this app with an "applications" list.'],
    )
  }

  const warnings: string[] = []
  const stages: Stage[] = []
  const stageNames = new Map<string, string>()

  const ensureStage = (nameValue: string, preferredColor?: string): string => {
    const trimmed = nameValue.trim() || firstName()
    const key = trimmed.toLowerCase()
    const existing = stageNames.get(key)
    if (existing) return existing
    const color =
      hexColor(preferredColor) ?? STAGE_COLORS[stages.length % STAGE_COLORS.length].value
    stages.push({ id: uuid(), name: trimmed, color })
    stageNames.set(key, trimmed)
    return trimmed
  }

  if (Array.isArray(raw.stages)) {
    raw.stages.forEach((stage) => {
      if (!isRecord(stage)) return
      const name = asString(stage.name).trim()
      if (!name) return
      if (stageNames.has(name.toLowerCase())) return
      ensureStage(name, asString(stage.color))
    })
  }

  const rawApplications = raw.applications
  const applications: Application[] = []

  rawApplications.forEach((item, index) => {
    if (!isRecord(item)) {
      warnings.push(`Skipped item ${index + 1}: it is not an application object.`)
      return
    }

    const company = asString(item.company).trim()
    const role = asString(item.role).trim()
    if (!company || !role) {
      warnings.push(
        `Skipped application ${index + 1}: company and role are both required.`,
      )
      return
    }

    const appliedDate = isValidISODate(asString(item.appliedDate))
      ? asString(item.appliedDate)
      : todayISO()
    if (asString(item.appliedDate) && !isValidISODate(asString(item.appliedDate))) {
      warnings.push(`"${company}" had an invalid applied date; today was used instead.`)
    }

    const rawStage = asString(item.currentStage).trim()
    const currentStage = ensureStage(rawStage || firstName())

    const stageHistory: StageHistoryEntry[] = []
    if (Array.isArray(item.stageHistory)) {
      item.stageHistory.forEach((entry) => {
        if (!isRecord(entry)) return
        const stageName = asString(entry.stage).trim()
        if (!stageName) return
        stageHistory.push({
          stage: ensureStage(stageName),
          date: isValidISODate(asString(entry.date)) ? asString(entry.date) : appliedDate,
          note: asString(entry.note),
        })
      })
    }
    if (stageHistory.length === 0) {
      stageHistory.push({ stage: currentStage, date: appliedDate, note: '' })
    }

    const importantEmails = Array.isArray(item.importantEmails)
      ? item.importantEmails
          .map(sanitizeEmail)
          .filter((email): email is ImportantEmail => email !== null)
      : []

    const contacts = Array.isArray(item.contacts)
      ? item.contacts
          .map(sanitizeContact)
          .filter((contact): contact is Contact => contact !== null)
      : []

    let jobLink = asString(item.jobLink).trim()
    if (jobLink) {
      const normalized = normalizeUrl(jobLink)
      if (normalized === null) {
        warnings.push(`"${company}" had an invalid job link; it was left empty.`)
        jobLink = ''
      } else {
        jobLink = normalized
      }
    }

    const createdAt = validDateTime(item.createdAt) ?? nowISO()
    const updatedAt = validDateTime(item.updatedAt) ?? createdAt

    applications.push({
      id: uuid(),
      company,
      role,
      appliedDate,
      jobLink,
      source: asString(item.source).trim(),
      location: asString(item.location).trim(),
      salary: asString(item.salary).trim(),
      currentStage,
      stageHistory,
      importantEmails,
      contacts,
      notes: asString(item.notes),
      followUpDate: isValidISODate(asString(item.followUpDate))
        ? asString(item.followUpDate)
        : '',
      createdAt,
      updatedAt,
    })
  })

  if (applications.length === 0) {
    throw new ImportValidationError(
      'No valid applications were found in this file.',
      warnings.slice(0, 5),
    )
  }

  if (stages.length === 0) {
    ensureStage(firstName())
  }

  const exportedAt = validDateTime(raw.exportedAt)

  return { applications, stages, warnings, exportedAt }
}

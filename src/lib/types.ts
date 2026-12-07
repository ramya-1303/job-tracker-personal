/** A single stage in the pipeline. Applications reference stages by `name`. */
export interface Stage {
  id: string
  name: string
  color: string
}

/** One entry in an application's progress timeline. */
export interface StageHistoryEntry {
  stage: string
  date: string
  note: string
}

/** A manually pasted-in email. No mailbox integration, ever. */
export interface ImportantEmail {
  id: string
  subject: string
  from: string
  date: string
  body: string
}

export interface Contact {
  name: string
  role: string
  email: string
}

export interface Application {
  id: string
  company: string
  role: string
  appliedDate: string
  jobLink: string
  source: string
  location: string
  salary: string
  currentStage: string
  stageHistory: StageHistoryEntry[]
  importantEmails: ImportantEmail[]
  contacts: Contact[]
  notes: string
  followUpDate: string
  createdAt: string
  updatedAt: string
}

/** Data needed to create an application; the store adds id + timestamps. */
export type NewApplication = Omit<Application, 'id' | 'createdAt' | 'updatedAt'>

/** A patch for an existing application. */
export type ApplicationPatch = Partial<Omit<Application, 'id' | 'createdAt' | 'updatedAt'>>

export type StageName = string

export type ViewMode = 'list' | 'board'

export type ThemePreference = 'light' | 'dark' | 'system'

export type SortMode = 'applied-desc' | 'applied-asc' | 'updated-desc'

export interface AppSettings {
  stages: Stage[]
}

export interface ExportBundle {
  app: 'job-tracker'
  version: 1
  exportedAt: string
  stages: Stage[]
  applications: Application[]
}

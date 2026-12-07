import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { DEFAULT_STAGES } from './constants'
import type { AppSettings, Application, Stage } from './types'

interface JobTrackerDB extends DBSchema {
  applications: {
    key: string
    value: Application
  }
  settings: {
    key: 'app'
    value: AppSettings
  }
}

const DB_NAME = 'job-tracker'
const DB_VERSION = 1
const SETTINGS_KEY = 'app'

let dbPromise: Promise<IDBPDatabase<JobTrackerDB>> | null = null

function defaultSettings(): AppSettings {
  return { stages: DEFAULT_STAGES.map((stage) => ({ ...stage })) }
}

function getDB(): Promise<IDBPDatabase<JobTrackerDB>> {
  if (!dbPromise) {
    dbPromise = openDB<JobTrackerDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('applications')) {
          db.createObjectStore('applications', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings')
        }
      },
    })
  }
  return dbPromise
}

function sanitizeSettings(value: unknown): AppSettings {
  if (!value || typeof value !== 'object') return defaultSettings()
  const raw = value as Partial<AppSettings>
  if (!Array.isArray(raw.stages) || raw.stages.length === 0) return defaultSettings()

  const stages: Stage[] = raw.stages
    .filter(
      (stage): stage is Stage =>
        Boolean(stage) &&
        typeof stage === 'object' &&
        typeof (stage as Stage).id === 'string' &&
        typeof (stage as Stage).name === 'string' &&
        (stage as Stage).name.trim().length > 0 &&
        typeof (stage as Stage).color === 'string',
    )
    .map((stage) => ({ id: stage.id, name: stage.name.trim(), color: stage.color }))

  return { stages: stages.length > 0 ? stages : defaultSettings().stages }
}

export async function loadApplications(): Promise<Application[]> {
  const db = await getDB()
  return db.getAll('applications')
}

export async function saveApplication(application: Application): Promise<void> {
  const db = await getDB()
  await db.put('applications', application)
}

export async function saveApplications(applications: Application[]): Promise<void> {
  if (applications.length === 0) return
  const db = await getDB()
  const tx = db.transaction('applications', 'readwrite')
  await Promise.all([...applications.map((application) => tx.store.put(application)), tx.done])
}

export async function deleteApplication(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('applications', id)
}

export async function replaceApplications(applications: Application[]): Promise<void> {
  const db = await getDB()
  const tx = db.transaction('applications', 'readwrite')
  await tx.store.clear()
  for (const application of applications) {
    await tx.store.put(application)
  }
  await tx.done
}

export async function loadSettings(): Promise<AppSettings> {
  const db = await getDB()
  const existing = await db.get('settings', SETTINGS_KEY)
  if (!existing) {
    const settings = defaultSettings()
    await db.put('settings', settings, SETTINGS_KEY)
    return settings
  }
  const settings = sanitizeSettings(existing)
  return settings
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = await getDB()
  await db.put('settings', settings, SETTINGS_KEY)
}

export async function saveStages(stages: Stage[]): Promise<void> {
  await saveSettings({ stages })
}

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Application, ApplicationPatch, NewApplication, StageHistoryEntry } from '../lib/types'
import {
  deleteApplication as deleteFromDb,
  loadApplications,
  replaceApplications,
  saveApplication,
  saveApplications,
} from '../lib/storage'
import { nowISO, readableError, todayISO, uuid } from '../lib/utils'

export interface ApplicationsApi {
  applications: Application[]
  loading: boolean
  error: string | null
  addApplication: (data: NewApplication) => Application
  updateApplication: (id: string, patch: ApplicationPatch) => Application | undefined
  changeStage: (
    id: string,
    stage: string,
    date?: string,
    note?: string,
  ) => Application | undefined
  removeApplication: (id: string) => void
  addApplications: (applications: Application[]) => void
  replaceAllApplications: (applications: Application[]) => void
  renameStageReferences: (oldName: string, newName: string) => void
}

export function useApplications(): ApplicationsApi {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const applicationsRef = useRef<Application[]>([])

  useEffect(() => {
    let cancelled = false
    loadApplications()
      .then((loaded) => {
        if (cancelled) return
        applicationsRef.current = loaded
        setApplications(loaded)
      })
      .catch((cause: unknown) => {
        if (cancelled) return
        setError(`Could not load your applications. ${readableError(cause)}`)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const commit = useCallback((next: Application[]) => {
    applicationsRef.current = next
    setApplications(next)
  }, [])

  const persistOne = useCallback((application: Application) => {
    saveApplication(application).catch((cause: unknown) => {
      setError(`Could not save changes. ${readableError(cause)}`)
    })
  }, [])

  const addApplication = useCallback(
    (data: NewApplication): Application => {
      const timestamp = nowISO()
      const application: Application = {
        ...data,
        id: uuid(),
        createdAt: timestamp,
        updatedAt: timestamp,
      }
      commit([application, ...applicationsRef.current])
      persistOne(application)
      return application
    },
    [commit, persistOne],
  )

  const updateApplication = useCallback(
    (id: string, patch: ApplicationPatch): Application | undefined => {
      let updated: Application | undefined
      const next = applicationsRef.current.map((application) => {
        if (application.id !== id) return application
        updated = { ...application, ...patch, updatedAt: nowISO() }
        return updated
      })
      if (!updated) return undefined
      commit(next)
      persistOne(updated)
      return updated
    },
    [commit, persistOne],
  )

  const changeStage = useCallback(
    (id: string, stage: string, date = todayISO(), note = ''): Application | undefined => {
      let updated: Application | undefined
      const next = applicationsRef.current.map((application) => {
        if (application.id !== id) return application
        const entry: StageHistoryEntry = { stage, date, note }
        updated = {
          ...application,
          currentStage: stage,
          stageHistory: [...application.stageHistory, entry],
          updatedAt: nowISO(),
        }
        return updated
      })
      if (!updated) return undefined
      commit(next)
      persistOne(updated)
      return updated
    },
    [commit, persistOne],
  )

  const removeApplication = useCallback(
    (id: string) => {
      commit(applicationsRef.current.filter((application) => application.id !== id))
      deleteFromDb(id).catch((cause: unknown) => {
        setError(`Could not delete the application. ${readableError(cause)}`)
      })
    },
    [commit],
  )

  const addApplications = useCallback(
    (incoming: Application[]) => {
      if (incoming.length === 0) return
      const next = [...incoming, ...applicationsRef.current]
      commit(next)
      saveApplications(incoming).catch((cause: unknown) => {
        setError(`Could not import applications. ${readableError(cause)}`)
      })
    },
    [commit],
  )

  const replaceAllApplications = useCallback(
    (incoming: Application[]) => {
      commit(incoming)
      replaceApplications(incoming).catch((cause: unknown) => {
        setError(`Could not import applications. ${readableError(cause)}`)
      })
    },
    [commit],
  )

  const renameStageReferences = useCallback(
    (oldName: string, newName: string) => {
      const changed: Application[] = []
      const next = applicationsRef.current.map((application) => {
        const hasReference =
          application.currentStage === oldName ||
          application.stageHistory.some((entry) => entry.stage === oldName)
        if (!hasReference) return application
        const updated: Application = {
          ...application,
          currentStage:
            application.currentStage === oldName ? newName : application.currentStage,
          stageHistory: application.stageHistory.map((entry) =>
            entry.stage === oldName ? { ...entry, stage: newName } : entry,
          ),
        }
        changed.push(updated)
        return updated
      })
      if (changed.length === 0) return
      commit(next)
      saveApplications(changed).catch((cause: unknown) => {
        setError(`Could not rename the stage. ${readableError(cause)}`)
      })
    },
    [commit],
  )

  return {
    applications,
    loading,
    error,
    addApplication,
    updateApplication,
    changeStage,
    removeApplication,
    addApplications,
    replaceAllApplications,
    renameStageReferences,
  }
}

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Stage } from '../lib/types'
import { loadSettings, saveStages } from '../lib/storage'
import { mergeStages, readableError, uuid } from '../lib/utils'
import { DEFAULT_STAGES } from '../lib/constants'

export interface StagesApi {
  stages: Stage[]
  loading: boolean
  error: string | null
  addStage: (name: string, color: string) => Stage | null
  renameStage: (id: string, name: string) => boolean
  setStageColor: (id: string, color: string) => void
  moveStage: (id: string, direction: -1 | 1) => void
  removeStage: (id: string) => boolean
  addStages: (stages: Stage[]) => void
  replaceStages: (stages: Stage[]) => void
}

export function useStages(): StagesApi {
  const [stages, setStages] = useState<Stage[]>(() =>
    DEFAULT_STAGES.map((stage) => ({ ...stage })),
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const stagesRef = useRef<Stage[]>(stages)

  useEffect(() => {
    let cancelled = false
    loadSettings()
      .then((settings) => {
        if (cancelled) return
        stagesRef.current = settings.stages
        setStages(settings.stages)
      })
      .catch((cause: unknown) => {
        if (cancelled) return
        setError(`Could not load your stages. ${readableError(cause)}`)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const commit = useCallback((next: Stage[]) => {
    stagesRef.current = next
    setStages(next)
    saveStages(next).catch((cause: unknown) => {
      setError(`Could not save stages. ${readableError(cause)}`)
    })
  }, [])

  const addStage = useCallback(
    (name: string, color: string): Stage | null => {
      const trimmed = name.trim()
      if (!trimmed) return null
      if (
        stagesRef.current.some(
          (stage) => stage.name.toLowerCase() === trimmed.toLowerCase(),
        )
      ) {
        return null
      }
      const stage: Stage = { id: uuid(), name: trimmed, color }
      commit([...stagesRef.current, stage])
      return stage
    },
    [commit],
  )

  const renameStage = useCallback(
    (id: string, name: string): boolean => {
      const trimmed = name.trim()
      if (!trimmed) return false
      const duplicate = stagesRef.current.some(
        (stage) => stage.id !== id && stage.name.toLowerCase() === trimmed.toLowerCase(),
      )
      if (duplicate) return false
      const target = stagesRef.current.find((stage) => stage.id === id)
      if (!target || target.name === trimmed) return true
      commit(
        stagesRef.current.map((stage) =>
          stage.id === id ? { ...stage, name: trimmed } : stage,
        ),
      )
      return true
    },
    [commit],
  )

  const setStageColor = useCallback(
    (id: string, color: string) => {
      commit(
        stagesRef.current.map((stage) => (stage.id === id ? { ...stage, color } : stage)),
      )
    },
    [commit],
  )

  const moveStage = useCallback(
    (id: string, direction: -1 | 1) => {
      const index = stagesRef.current.findIndex((stage) => stage.id === id)
      if (index === -1) return
      const nextIndex = index + direction
      if (nextIndex < 0 || nextIndex >= stagesRef.current.length) return
      const next = [...stagesRef.current]
      const [moved] = next.splice(index, 1)
      next.splice(nextIndex, 0, moved)
      commit(next)
    },
    [commit],
  )

  const removeStage = useCallback(
    (id: string): boolean => {
      if (stagesRef.current.length <= 1) return false
      commit(stagesRef.current.filter((stage) => stage.id !== id))
      return true
    },
    [commit],
  )

  const addStages = useCallback(
    (incoming: Stage[]) => {
      const merged = mergeStages(stagesRef.current, incoming)
      if (merged.length === stagesRef.current.length) return
      commit(merged)
    },
    [commit],
  )

  const replaceStages = useCallback(
    (incoming: Stage[]) => {
      if (incoming.length === 0) return
      commit(incoming)
    },
    [commit],
  )

  return {
    stages,
    loading,
    error,
    addStage,
    renameStage,
    setStageColor,
    moveStage,
    removeStage,
    addStages,
    replaceStages,
  }
}

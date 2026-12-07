import { useState } from 'react'
import type { Stage, StageHistoryEntry } from '../lib/types'
import { formatDate, getStage, getStageColor, isValidISODate } from '../lib/utils'
import { PencilIcon } from './icons'
import { StageChip } from './StageChip'

interface TimelineProps {
  entries: StageHistoryEntry[]
  stages: Stage[]
  onUpdate: (index: number, entry: StageHistoryEntry) => void
}

export function Timeline({ entries, stages, onUpdate }: TimelineProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [draftDate, setDraftDate] = useState('')
  const [draftNote, setDraftNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  const sorted = entries
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) =>
      a.entry.date === b.entry.date
        ? a.index - b.index
        : a.entry.date.localeCompare(b.entry.date),
    )

  const startEditing = (index: number, entry: StageHistoryEntry) => {
    setEditingIndex(index)
    setDraftDate(entry.date)
    setDraftNote(entry.note)
    setError(null)
  }

  const save = (index: number, entry: StageHistoryEntry) => {
    if (!isValidISODate(draftDate)) {
      setError('Enter a valid date.')
      return
    }
    onUpdate(index, { ...entry, date: draftDate, note: draftNote.trim() })
    setEditingIndex(null)
    setError(null)
  }

  if (entries.length === 0) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">
        No stage history yet. Updating the stage will start the timeline.
      </p>
    )
  }

  return (
    <ol className="space-y-0">
      {sorted.map(({ entry, index }, position) => {
        const isEditing = editingIndex === index
        const stage = getStage(stages, entry.stage)
        const color = stage?.color ?? getStageColor(stages, entry.stage)
        const isLast = position === sorted.length - 1

        return (
          <li key={`${entry.stage}-${entry.date}-${index}`} className="relative pb-5 pl-7 last:pb-0">
            {!isLast ? (
              <span
                className="absolute top-4 bottom-0 left-[5.5px] w-px bg-slate-200 dark:bg-slate-700"
                aria-hidden="true"
              />
            ) : null}
            <span
              className="absolute top-1 left-0 size-3 rounded-full border-2 border-white shadow-sm dark:border-slate-900"
              style={{ backgroundColor: color }}
              aria-hidden="true"
            />

            {isEditing ? (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3 dark:border-indigo-900/60 dark:bg-indigo-950/20">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {entry.stage}
                  </span>
                  <input
                    type="date"
                    aria-label="Timeline entry date"
                    className="field field-sm w-auto"
                    value={draftDate}
                    onChange={(event) => setDraftDate(event.target.value)}
                    autoFocus
                  />
                </div>
                <label className="sr-only" htmlFor={`timeline-note-${index}`}>
                  Timeline note
                </label>
                <textarea
                  id={`timeline-note-${index}`}
                  className="field min-h-16 resize-y text-xs"
                  value={draftNote}
                  onChange={(event) => setDraftNote(event.target.value)}
                  placeholder="What happened?"
                />
                {error ? (
                  <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {error}
                  </p>
                ) : null}
                <div className="mt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    className="btn-ghost px-2 py-1 text-xs"
                    onClick={() => setEditingIndex(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn-primary px-2.5 py-1 text-xs"
                    onClick={() => save(index, entry)}
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <div className="group">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <StageChip
                    stage={stage ?? { id: entry.stage, name: entry.stage, color }}
                    dot={false}
                  />
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {formatDate(entry.date)}
                  </span>
                  <button
                    type="button"
                    className="rounded p-1 text-slate-400 opacity-100 transition hover:bg-slate-900/5 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-indigo-500/50 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 dark:hover:bg-white/5 dark:hover:text-slate-200"
                    aria-label={`Edit ${entry.stage} entry`}
                    onClick={() => startEditing(index, entry)}
                  >
                    <PencilIcon size={13} />
                  </button>
                </div>
                {entry.note ? (
                  <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap text-slate-600 dark:text-slate-400">
                    {entry.note}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-slate-400 italic dark:text-slate-500">
                    No note
                  </p>
                )}
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

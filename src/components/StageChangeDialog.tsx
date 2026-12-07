import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Application, Stage } from '../lib/types'
import { getStage, isValidISODate, todayISO } from '../lib/utils'
import { Modal } from './Modal'
import { Field } from './FormField'
import { StageChip } from './StageChip'
import { ArrowRightIcon } from './icons'

interface StageChangeDialogProps {
  open: boolean
  application: Application | null
  stages: Stage[]
  onClose: () => void
  onConfirm: (stage: string, date: string, note: string) => void
}

export function StageChangeDialog({
  open,
  application,
  stages,
  onClose,
  onConfirm,
}: StageChangeDialogProps) {
  const [stage, setStage] = useState('')
  const [date, setDate] = useState(todayISO())
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !application) return
    const currentIndex = stages.findIndex((item) => item.name === application.currentStage)
    const nextStage =
      stages[currentIndex + 1] ??
      stages.find((item) => item.name !== application.currentStage) ??
      stages[0]
    setStage(nextStage?.name ?? application.currentStage)
    setDate(todayISO())
    setNote('')
    setError(null)
  }, [open, application, stages])

  if (!application) {
    return null
  }

  const currentStage = getStage(stages, application.currentStage)
  const selectedStage = getStage(stages, stage)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!stage) {
      setError('Choose a stage.')
      return
    }
    if (stage === application.currentStage) {
      setError('Choose a different stage to add a timeline entry.')
      return
    }
    if (!isValidISODate(date)) {
      setError('Enter a valid date.')
      return
    }
    onConfirm(stage, date, note.trim())
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Update stage"
      description={`${application.company} · ${application.role}`}
      size="sm"
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="stage-change-form" className="btn-primary">
            Add to timeline
          </button>
        </div>
      }
    >
      <form id="stage-change-form" noValidate onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-900/50">
          {currentStage ? <StageChip stage={currentStage} /> : <span>{application.currentStage}</span>}
          <ArrowRightIcon size={14} className="text-slate-400" />
          {selectedStage ? (
            <StageChip stage={selectedStage} />
          ) : (
            <span className="text-xs text-slate-500">Choose a new stage</span>
          )}
        </div>

        <Field label="New stage" htmlFor="stage-change-stage">
          <select
            id="stage-change-stage"
            className="field"
            value={stage}
            onChange={(event) => {
              setStage(event.target.value)
              setError(null)
            }}
            data-autofocus
          >
            {stages.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Date" htmlFor="stage-change-date">
          <input
            id="stage-change-date"
            type="date"
            className="field"
            value={date}
            onChange={(event) => {
              setDate(event.target.value)
              setError(null)
            }}
          />
        </Field>

        <Field
          label="Note"
          htmlFor="stage-change-note"
          hint="Optional. This appears in the timeline."
        >
          <textarea
            id="stage-change-note"
            className="field min-h-20 resize-y"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Recruiter called, scheduled for Thursday…"
          />
        </Field>

        {error ? (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  )
}

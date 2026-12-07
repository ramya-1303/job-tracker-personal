import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Application, Stage } from '../lib/types'
import { STAGE_COLORS } from '../lib/constants'
import { cn, countStageUsage } from '../lib/utils'
import { Modal } from './Modal'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  PlusIcon,
  SettingsIcon,
  TrashIcon,
} from './icons'

interface StageManagerProps {
  open: boolean
  stages: Stage[]
  applications: Application[]
  onClose: () => void
  onAdd: (name: string, color: string) => boolean
  onRename: (id: string, name: string) => boolean
  onColorChange: (id: string, color: string) => void
  onMove: (id: string, direction: -1 | 1) => void
  onRemove: (id: string) => void
}

interface StageRowProps {
  stage: Stage
  index: number
  total: number
  usage: number
  onRename: (id: string, name: string) => boolean
  onColorChange: (id: string, color: string) => void
  onMove: (id: string, direction: -1 | 1) => void
  onRemove: (id: string) => void
}

function Swatches({
  value,
  onSelect,
  labelPrefix,
}: {
  value: string
  onSelect: (color: string) => void
  labelPrefix: string
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {STAGE_COLORS.map((color) => (
        <button
          key={color.value}
          type="button"
          className={cn(
            'size-6 rounded-full transition duration-150 hover:scale-110 focus-visible:ring-2 focus-visible:ring-indigo-500/70 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-slate-900',
            value === color.value
              ? 'ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900'
              : 'ring-1 ring-slate-900/10 dark:ring-white/20',
          )}
          style={{ backgroundColor: color.value }}
          onClick={() => onSelect(color.value)}
          aria-label={`${labelPrefix}: ${color.name}`}
          aria-pressed={value === color.value}
          title={color.name}
        />
      ))}
    </div>
  )
}

function StageRow({
  stage,
  index,
  total,
  usage,
  onRename,
  onColorChange,
  onMove,
  onRemove,
}: StageRowProps) {
  const [name, setName] = useState(stage.name)
  const [error, setError] = useState<string | null>(null)
  const [colorOpen, setColorOpen] = useState(false)

  useEffect(() => {
    setName(stage.name)
  }, [stage.name])

  const commitRename = () => {
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Stage name is required.')
      return
    }
    if (trimmed === stage.name) {
      setError(null)
      return
    }
    const success = onRename(stage.id, trimmed)
    if (!success) {
      setError('That stage name is already in use.')
    } else {
      setError(null)
    }
  }

  const removeBlocked = usage > 0 || total <= 1
  const removeTitle =
    usage > 0
      ? 'Move applications out of this stage before deleting it.'
      : total <= 1
        ? 'Keep at least one stage.'
        : 'Delete stage'

  return (
    <li className="px-3 py-2.5 sm:px-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="relative size-7 shrink-0 rounded-full ring-1 ring-slate-900/10 transition hover:scale-105 focus-visible:ring-2 focus-visible:ring-indigo-500/70 focus-visible:ring-offset-2 focus-visible:outline-none dark:ring-white/20 dark:focus-visible:ring-offset-slate-900"
          style={{ backgroundColor: stage.color }}
          onClick={() => setColorOpen((previous) => !previous)}
          aria-label={`Change color for ${stage.name}`}
          aria-expanded={colorOpen}
          title="Change color"
        />

        <div className="min-w-0 flex-1">
          <label htmlFor={`stage-name-${stage.id}`} className="sr-only">
            Stage name
          </label>
          <input
            id={`stage-name-${stage.id}`}
            className={cn(
              'w-full max-w-[18rem] rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-sm font-medium text-slate-800 transition hover:border-slate-200 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 focus:outline-none dark:text-slate-200 dark:hover:border-slate-700 dark:focus:bg-slate-900',
              error && 'border-rose-300 dark:border-rose-800',
            )}
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setError(null)
            }}
            onBlur={commitRename}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                event.currentTarget.blur()
              }
              if (event.key === 'Escape') {
                setName(stage.name)
                setError(null)
                event.currentTarget.blur()
              }
            }}
          />
          {error ? (
            <p className="px-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          ) : (
            <p className="px-1.5 text-[11px] text-slate-400 dark:text-slate-500">
              {usage === 0
                ? 'Not used yet'
                : `${usage} application${usage === 1 ? '' : 's'} in this stage`}
            </p>
          )}
        </div>

        <div className="ml-auto flex items-center gap-0.5">
          <button
            type="button"
            className="icon-btn size-8"
            onClick={() => onMove(stage.id, -1)}
            disabled={index === 0}
            aria-label={`Move ${stage.name} up`}
            title="Move up"
          >
            <ArrowUpIcon size={15} />
          </button>
          <button
            type="button"
            className="icon-btn size-8"
            onClick={() => onMove(stage.id, 1)}
            disabled={index === total - 1}
            aria-label={`Move ${stage.name} down`}
            title="Move down"
          >
            <ArrowDownIcon size={15} />
          </button>
          <button
            type="button"
            className="icon-btn size-8 hover:bg-rose-500/10 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-500 dark:hover:text-rose-400 dark:disabled:hover:text-slate-400"
            onClick={() => onRemove(stage.id)}
            disabled={removeBlocked}
            aria-label={`Delete ${stage.name}`}
            title={removeTitle}
          >
            <TrashIcon size={15} />
          </button>
        </div>
      </div>

      {colorOpen ? (
        <div className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-700 dark:bg-slate-900/50">
          <p className="mb-2 px-0.5 text-[10px] font-medium tracking-[0.08em] text-slate-400 uppercase dark:text-slate-500">
            Stage color
          </p>
          <Swatches
            value={stage.color}
            onSelect={(color) => {
              onColorChange(stage.id, color)
              setColorOpen(false)
            }}
            labelPrefix={`Set color for ${stage.name}`}
          />
        </div>
      ) : null}
    </li>
  )
}

export function StageManager({
  open,
  stages,
  applications,
  onClose,
  onAdd,
  onRename,
  onColorChange,
  onMove,
  onRemove,
}: StageManagerProps) {
  const [addName, setAddName] = useState('')
  const [addColor, setAddColor] = useState<string>(STAGE_COLORS[0].value)
  const [addError, setAddError] = useState<string | null>(null)

  useEffect(() => {
    if (open) setAddError(null)
  }, [open])

  const handleAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = addName.trim()
    if (!trimmed) {
      setAddError('Stage name is required.')
      return
    }
    if (stages.some((stage) => stage.name.toLowerCase() === trimmed.toLowerCase())) {
      setAddError('That stage name is already in use.')
      return
    }
    const success = onAdd(trimmed, addColor)
    if (!success) {
      setAddError('Could not add that stage.')
      return
    }
    setAddName('')
    setAddError(null)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Stages"
      description="Your pipeline. Renaming a stage updates every application."
      size="lg"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            Changes save automatically. Stages in use cannot be deleted.
          </p>
          <button type="button" className="btn-secondary" onClick={onClose}>
            Done
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <SettingsIcon size={14} />
          <span>
            {stages.length} stage{stages.length === 1 ? '' : 's'} · click a name to rename,
            use the arrows to reorder
          </span>
        </div>

        <ul className="divide-y divide-slate-200/80 rounded-xl border border-slate-200 bg-white/50 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/30">
          {stages.map((stage, index) => (
            <StageRow
              key={stage.id}
              stage={stage}
              index={index}
              total={stages.length}
              usage={countStageUsage(applications, stage.name)}
              onRename={onRename}
              onColorChange={onColorChange}
              onMove={onMove}
              onRemove={onRemove}
            />
          ))}
        </ul>

        <form
          onSubmit={handleAdd}
          className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 dark:border-slate-800 dark:bg-slate-900/30"
        >
          <h3 className="mb-3 text-sm font-medium text-slate-800 dark:text-slate-200">
            Add a stage
          </h3>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
            <div className="min-w-0 flex-1">
              <label htmlFor="new-stage-name" className="sr-only">
                New stage name
              </label>
              <input
                id="new-stage-name"
                className="field"
                value={addName}
                onChange={(event) => {
                  setAddName(event.target.value)
                  setAddError(null)
                }}
                placeholder="e.g. Take-home task"
                aria-invalid={Boolean(addError)}
              />
              {addError ? (
                <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {addError}
                </p>
              ) : null}
            </div>
            <button type="submit" className="btn-primary shrink-0 py-2.5">
              <PlusIcon size={15} />
              Add stage
            </button>
          </div>
          <div className="mt-3.5">
            <p className="mb-2 text-[10px] font-medium tracking-[0.08em] text-slate-400 uppercase dark:text-slate-500">
              Color
            </p>
            <Swatches
              value={addColor}
              onSelect={setAddColor}
              labelPrefix="New stage color"
            />
          </div>
        </form>

        <p className="text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
          Your data is stored only in this browser. Renaming a stage also updates its past
          timeline entries.
        </p>
      </div>
    </Modal>
  )
}

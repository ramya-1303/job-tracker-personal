import { useState } from 'react'
import type { DragEvent } from 'react'
import type { Application, Stage } from '../lib/types'
import { cn, followUpStatus, formatDate } from '../lib/utils'
import { CompanyAvatar } from './CompanyAvatar'
import { StageSelect } from './StageChip'
import { AppliedAge, ApplicationFlags, needsAttention } from './Indicators'
import { CalendarIcon } from './icons'

interface KanbanBoardProps {
  applications: Application[]
  stages: Stage[]
  onOpen: (application: Application) => void
  onStageChange: (application: Application, stage: string) => void
}

export function KanbanBoard({
  applications,
  stages,
  onOpen,
  onStageChange,
}: KanbanBoardProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [overStage, setOverStage] = useState<string | null>(null)

  const knownNames = new Set(stages.map((stage) => stage.name))
  const unknownStages: Stage[] = Array.from(
    new Set(
      applications
        .map((application) => application.currentStage)
        .filter((name) => !knownNames.has(name)),
    ),
  ).map((name) => ({ id: `unknown-${name}`, name, color: '#64748b' }))
  const columns = [...stages, ...unknownStages]

  const handleDragStart = (event: DragEvent<HTMLElement>, application: Application) => {
    setDraggingId(application.id)
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', application.id)
  }

  const handleDragEnd = () => {
    setDraggingId(null)
    setOverStage(null)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>, stageName: string) => {
    event.preventDefault()
    const id = event.dataTransfer.getData('text/plain') || draggingId
    const application = applications.find((item) => item.id === id)
    if (application && application.currentStage !== stageName) {
      onStageChange(application, stageName)
    }
    setDraggingId(null)
    setOverStage(null)
  }

  return (
    <section aria-label="Kanban board">
      <p className="mb-2.5 px-0.5 text-xs text-slate-400 dark:text-slate-500">
        Drag cards between columns, or use the stage menu on a card.
      </p>
      <div className="scrollbar-subtle -mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <div className="flex min-h-[58vh] items-stretch gap-3 sm:gap-4">
          {columns.map((stage) => {
            const cards = applications.filter(
              (application) => application.currentStage === stage.name,
            )
            const isOver = overStage === stage.name

            return (
              <section
                key={stage.id}
                aria-labelledby={`kanban-heading-${stage.id}`}
                className="flex w-[17.25rem] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100/70 dark:border-neutral-800 dark:bg-neutral-900/50"
              >
                <header className="flex items-center gap-2 border-b border-slate-200/70 px-3.5 py-3 dark:border-slate-800/80">
                  <span
                    className="size-2 shrink-0 rounded-full bg-neutral-500 dark:bg-neutral-400"
                    aria-hidden="true"
                  />
                  <h2
                    id={`kanban-heading-${stage.id}`}
                    className="min-w-0 flex-1 truncate text-[13px] font-semibold text-slate-800 dark:text-slate-200"
                  >
                    {stage.name}
                  </h2>
                  <span className="rounded-full bg-slate-900/5 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 tabular-nums dark:bg-white/10 dark:text-slate-400">
                    {cards.length}
                  </span>
                </header>

                <div
                  className={cn(
                    'scrollbar-subtle flex max-h-[calc(100svh-19rem)] flex-1 flex-col gap-2.5 overflow-y-auto p-2.5 transition-colors duration-150',
                    isOver && 'bg-neutral-900/[0.04] ring-2 ring-neutral-400/50 ring-inset dark:bg-white/[0.04] dark:ring-neutral-600',
                  )}
                  onDragOver={(event) => {
                    event.preventDefault()
                    event.dataTransfer.dropEffect = 'move'
                    if (overStage !== stage.name) setOverStage(stage.name)
                  }}
                  onDragLeave={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                      setOverStage((previous) =>
                        previous === stage.name ? null : previous,
                      )
                    }
                  }}
                  onDrop={(event) => handleDrop(event, stage.name)}
                >
                  {cards.length === 0 ? (
                    <div
                      className={cn(
                        'flex min-h-24 flex-1 flex-col items-center justify-center rounded-xl border border-dashed px-4 py-6 text-center text-xs transition-colors',
                        isOver
                          ? 'border-neutral-500 text-neutral-800 dark:border-neutral-500 dark:text-neutral-200'
                          : 'border-slate-200 text-slate-400 dark:border-slate-700/80 dark:text-slate-500',
                      )}
                    >
                      {isOver ? 'Drop to move here' : 'Drop applications here'}
                    </div>
                  ) : (
                    cards.map((application) => {
                      const attention = needsAttention(application)
                      return (
                        <article
                          key={application.id}
                          draggable
                          onDragStart={(event) => handleDragStart(event, application)}
                          onDragEnd={handleDragEnd}
                          onClick={() => onOpen(application)}
                          className={cn(
                            'group cursor-grab rounded-xl border bg-white p-3 shadow-xs transition duration-150 hover:border-slate-300 hover:shadow-md active:cursor-grabbing dark:bg-slate-900/80 dark:hover:border-slate-600',
                            attention
                              ? 'border-amber-300/70 dark:border-amber-500/30'
                              : 'border-slate-200/90 dark:border-slate-800',
                            draggingId === application.id && 'opacity-40',
                          )}
                        >
                          <div className="flex items-start gap-2.5">
                            <CompanyAvatar company={application.company} size="sm" />
                            <div className="min-w-0 flex-1">
                              <button
                                type="button"
                                className="block max-w-full truncate rounded text-left text-sm font-semibold text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 focus-visible:outline-none dark:text-slate-100 dark:focus-visible:ring-offset-slate-900"
                                onClick={(event) => {
                                  event.stopPropagation()
                                  onOpen(application)
                                }}
                              >
                                {application.company}
                              </button>
                              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                                {application.role}
                              </p>
                            </div>
                          </div>

                          {application.location || application.source ? (
                            <p className="mt-2 truncate text-[11px] text-slate-400 dark:text-slate-500">
                              {[application.location, application.source]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          ) : null}

                          {followUpStatus(application) === 'upcoming' ? (
                            <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
                              <CalendarIcon size={11} />
                              Follow-up {formatDate(application.followUpDate)}
                            </p>
                          ) : null}

                          <ApplicationFlags application={application} className="mt-2" />

                          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                            <AppliedAge appliedDate={application.appliedDate} />
                            <StageSelect
                              stages={stages}
                              value={application.currentStage}
                              applicationLabel={`${application.company} — ${application.role}`}
                              onChange={(nextStage) => onStageChange(application, nextStage)}
                              className="max-w-[9.5rem]"
                            />
                          </div>
                        </article>
                      )
                    })
                  )}

                  {cards.length > 0 && isOver ? (
                    <div className="rounded-lg border border-dashed border-neutral-400 py-2 text-center text-[11px] font-medium text-neutral-700 dark:border-neutral-600 dark:text-neutral-300">
                      Drop to move here
                    </div>
                  ) : null}
                </div>
              </section>
            )
          })}
        </div>
      </div>
    </section>
  )
}

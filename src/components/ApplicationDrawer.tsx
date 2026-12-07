import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Application, ApplicationPatch, Stage } from '../lib/types'
import {
  daysSince,
  followUpStatus,
  formatDate,
  formatDateTime,
  isStaleApplied,
  relativeTime,
} from '../lib/utils'
import { Modal } from './Modal'
import { StageSelect } from './StageChip'
import { StageChangeDialog } from './StageChangeDialog'
import { Timeline } from './Timeline'
import { EmailList } from './EmailList'
import { ContactsList } from './ContactsList'
import { ApplicationFlags } from './Indicators'
import {
  AlertTriangleIcon,
  BanknoteIcon,
  BriefcaseIcon,
  CalendarIcon,
  ClockIcon,
  ExternalLinkIcon,
  LinkIcon,
  MapPinIcon,
  PencilIcon,
  TrashIcon,
} from './icons'

interface ApplicationDrawerProps {
  open: boolean
  application: Application | null
  stages: Stage[]
  onClose: () => void
  onEdit: (application: Application) => void
  onDelete: (application: Application) => void
  onStageChange: (
    application: Application,
    stage: string,
    date?: string,
    note?: string,
  ) => void
  onUpdate: (id: string, patch: ApplicationPatch) => void
}

function DetailItem({
  icon,
  label,
  children,
}: {
  icon: ReactNode
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-slate-900/[0.04] text-slate-400 dark:bg-white/5 dark:text-slate-500">
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-[10px] font-medium tracking-[0.08em] text-slate-400 uppercase dark:text-slate-500">
          {label}
        </dt>
        <dd className="mt-0.5 text-sm break-words text-slate-700 dark:text-slate-300">
          {children}
        </dd>
      </div>
    </div>
  )
}

export function ApplicationDrawer({
  open,
  application,
  stages,
  onClose,
  onEdit,
  onDelete,
  onStageChange,
  onUpdate,
}: ApplicationDrawerProps) {
  const [notes, setNotes] = useState('')
  const [stageDialogOpen, setStageDialogOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    setNotes(application?.notes ?? '')
    setStageDialogOpen(false)
  }, [open, application?.id, application?.notes])

  if (!application) return null

  const followUp = followUpStatus(application)
  const stale = isStaleApplied(application)
  const notesDirty = notes !== application.notes

  const updateTimeline = (index: number, entry: Application['stageHistory'][number]) => {
    const stageHistory = application.stageHistory.map((item, itemIndex) =>
      itemIndex === index ? entry : item,
    )
    onUpdate(application.id, { stageHistory })
  }

  // Closing the drawer should not silently discard a notes draft.
  const handleClose = () => {
    if (notesDirty) onUpdate(application.id, { notes: notes.trim() })
    onClose()
  }

  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        title={application.company}
        description={application.role}
        variant="drawer"
        headerActions={
          <>
            <button
              type="button"
              className="icon-btn"
              onClick={() => onEdit(application)}
              aria-label="Edit application"
              title="Edit application"
            >
              <PencilIcon size={16} />
            </button>
            <button
              type="button"
              className="icon-btn hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
              onClick={() => onDelete(application)}
              aria-label="Delete application"
              title="Delete application"
            >
              <TrashIcon size={16} />
            </button>
          </>
        }
        bodyClassName="p-5 sm:p-6"
      >
        <div className="space-y-6">
          <section aria-label="Current stage">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/40">
              <div className="min-w-0">
                <p className="mb-1.5 text-[10px] font-medium tracking-[0.08em] text-slate-400 uppercase dark:text-slate-500">
                  Current stage
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <StageSelect
                    stages={stages}
                    value={application.currentStage}
                    applicationLabel={`${application.company} — ${application.role}`}
                    onChange={(stage) => onStageChange(application, stage)}
                  />
                  <button
                    type="button"
                    className="btn-secondary px-2.5 py-1.5 text-xs"
                    onClick={() => setStageDialogOpen(true)}
                  >
                    <CalendarIcon size={13} />
                    Change with date & note
                  </button>
                </div>
              </div>
            </div>

            <ApplicationFlags application={application} className="mt-3" />

            {stale ? (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300/50 bg-amber-50/60 px-3 py-2.5 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/[0.06] dark:text-amber-200">
                <AlertTriangleIcon size={14} className="mt-0.5 shrink-0" />
                <p>
                  Still marked <strong>Applied</strong> after{' '}
                  {daysSince(application.appliedDate)} days. Consider a follow-up or a stage
                  update.
                </p>
              </div>
            ) : null}
          </section>

          <section aria-label="Application details" className="border-t border-slate-200/70 pt-5 dark:border-slate-800/80">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <DetailItem icon={<CalendarIcon size={14} />} label="Applied on">
                {formatDate(application.appliedDate)}
              </DetailItem>
              <DetailItem icon={<ClockIcon size={14} />} label="Follow-up">
                {application.followUpDate ? (
                  <span
                    className={
                      followUp === 'overdue'
                        ? 'font-medium text-rose-600 dark:text-rose-400'
                        : followUp === 'today'
                          ? 'font-medium text-amber-700 dark:text-amber-300'
                          : ''
                    }
                  >
                    {formatDate(application.followUpDate)}
                    {followUp === 'overdue'
                      ? ' · overdue'
                      : followUp === 'today'
                        ? ' · today'
                        : ''}
                  </span>
                ) : (
                  <span className="text-slate-400 dark:text-slate-500">Not set</span>
                )}
              </DetailItem>
              <DetailItem icon={<BriefcaseIcon size={14} />} label="Source">
                {application.source || (
                  <span className="text-slate-400 dark:text-slate-500">Not set</span>
                )}
              </DetailItem>
              <DetailItem icon={<MapPinIcon size={14} />} label="Location / mode">
                {application.location || (
                  <span className="text-slate-400 dark:text-slate-500">Not set</span>
                )}
              </DetailItem>
              <DetailItem icon={<BanknoteIcon size={14} />} label="Salary">
                {application.salary || (
                  <span className="text-slate-400 dark:text-slate-500">Not set</span>
                )}
              </DetailItem>
              <DetailItem icon={<LinkIcon size={14} />} label="Job link">
                {application.jobLink ? (
                  <a
                    href={application.jobLink}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex max-w-full items-center gap-1 font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    <span className="truncate">{application.jobLink}</span>
                    <ExternalLinkIcon size={12} className="shrink-0" />
                  </a>
                ) : (
                  <span className="text-slate-400 dark:text-slate-500">Not set</span>
                )}
              </DetailItem>
            </dl>
          </section>

          <section
            aria-labelledby="notes-heading"
            className="border-t border-slate-200/70 pt-5 dark:border-slate-800/80"
          >
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <h3
                id="notes-heading"
                className="text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400"
              >
                Notes
              </h3>
              {notesDirty ? (
                <span className="text-[11px] text-amber-600 dark:text-amber-400">
                  Unsaved changes
                </span>
              ) : null}
            </div>
            <label htmlFor="drawer-notes" className="sr-only">
              Application notes
            </label>
            <textarea
              id="drawer-notes"
              className="field min-h-32 resize-y"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Recruiter names, interview prep, questions for the team…"
            />
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                className="btn-secondary px-3 py-1.5 text-xs"
                disabled={!notesDirty}
                onClick={() => onUpdate(application.id, { notes: notes.trim() })}
              >
                Save notes
              </button>
            </div>
          </section>

          <section
            aria-labelledby="timeline-heading"
            className="border-t border-slate-200/70 pt-5 dark:border-slate-800/80"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <h3
                id="timeline-heading"
                className="text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400"
              >
                Timeline
              </h3>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                {application.stageHistory.length}{' '}
                {application.stageHistory.length === 1 ? 'update' : 'updates'}
              </span>
            </div>
            <Timeline
              entries={application.stageHistory}
              stages={stages}
              onUpdate={updateTimeline}
            />
          </section>

          <div className="border-t border-slate-200/70 pt-5 dark:border-slate-800/80">
            <EmailList
              emails={application.importantEmails}
              onAdd={(email) =>
                onUpdate(application.id, {
                  importantEmails: [...application.importantEmails, email],
                })
              }
              onRemove={(id) =>
                onUpdate(application.id, {
                  importantEmails: application.importantEmails.filter(
                    (email) => email.id !== id,
                  ),
                })
              }
            />
          </div>

          <div className="border-t border-slate-200/70 pt-5 dark:border-slate-800/80">
            <ContactsList
              contacts={application.contacts}
              onAdd={(contact) =>
                onUpdate(application.id, {
                  contacts: [...application.contacts, contact],
                })
              }
              onRemove={(index) =>
                onUpdate(application.id, {
                  contacts: application.contacts.filter((_, itemIndex) => itemIndex !== index),
                })
              }
            />
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-200/70 pt-4 text-[11px] text-slate-400 dark:border-slate-800/80 dark:text-slate-500">
            <span>Added {formatDateTime(application.createdAt)}</span>
            <span title={formatDateTime(application.updatedAt)}>
              Updated {relativeTime(application.updatedAt)}
            </span>
          </div>
        </div>
      </Modal>

      <StageChangeDialog
        open={stageDialogOpen}
        application={application}
        stages={stages}
        onClose={() => setStageDialogOpen(false)}
        onConfirm={(stage, date, note) => {
          onStageChange(application, stage, date, note)
          setStageDialogOpen(false)
        }}
      />
    </>
  )
}

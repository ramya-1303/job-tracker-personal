import type { Application, Stage } from '../lib/types'
import { cn, followUpStatus, formatDate } from '../lib/utils'
import { CompanyAvatar } from './CompanyAvatar'
import { StageSelect } from './StageChip'
import {
  AppliedAge,
  ApplicationFlags,
  FollowUpCell,
  StaleBadge,
  needsAttention,
} from './Indicators'
import { CalendarIcon, ChevronRightIcon } from './icons'

interface ApplicationListProps {
  applications: Application[]
  stages: Stage[]
  onOpen: (application: Application) => void
  onStageChange: (application: Application, stage: string) => void
}

export function ApplicationList({
  applications,
  stages,
  onOpen,
  onStageChange,
}: ApplicationListProps) {
  return (
    <>
      <div className="surface hidden overflow-hidden md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/70 dark:text-neutral-400">
              <th scope="col" className="w-[36%] px-5 py-3.5 font-medium">
                Application
              </th>
              <th scope="col" className="w-[20%] px-3 py-3.5 font-medium">
                Stage
              </th>
              <th scope="col" className="w-[17%] px-3 py-3.5 font-medium">
                Applied
              </th>
              <th scope="col" className="w-[22%] px-3 py-3.5 font-medium">
                Follow-up
              </th>
              <th scope="col" className="w-10 px-3 py-3">
                <span className="sr-only">Open</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
            {applications.map((application) => {
              const attention = needsAttention(application)
              return (
                <tr
                  key={application.id}
                  className={cn(
                    'group cursor-pointer transition duration-150',
                    attention
                      ? 'bg-neutral-100/80 dark:bg-white/[0.035]'
                      : 'bg-transparent',
                    'hover:bg-slate-900/[0.025] dark:hover:bg-white/[0.025]',
                  )}
                  onClick={() => onOpen(application)}
                >
                  <td className="px-5 py-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <CompanyAvatar company={application.company} />
                      <div className="min-w-0">
                        <button
                          type="button"
                          className="block max-w-full truncate rounded text-left text-sm font-semibold text-slate-900 transition hover:text-black focus-visible:ring-2 focus-visible:ring-neutral-500/60 focus-visible:ring-offset-2 focus-visible:outline-none dark:text-slate-100 dark:hover:text-white dark:focus-visible:ring-offset-slate-900"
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
                  </td>
                  <td className="px-3 py-4">
                    <StageSelect
                      stages={stages}
                      value={application.currentStage}
                      applicationLabel={`${application.company} — ${application.role}`}
                      onChange={(stage) => onStageChange(application, stage)}
                    />
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs text-slate-700 dark:text-slate-300">
                        {formatDate(application.appliedDate)}
                      </span>
                      <AppliedAge appliedDate={application.appliedDate} />
                    </div>
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex flex-col items-start gap-1.5">
                      <FollowUpCell application={application} />
                      <StaleBadge application={application} />
                    </div>
                  </td>
                  <td className="px-3 py-3.5">
                    <ChevronRightIcon
                      size={15}
                      className="text-slate-300 transition duration-150 group-hover:translate-x-0.5 group-hover:text-slate-500 dark:text-slate-600 dark:group-hover:text-slate-400"
                    />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden">
        {applications.map((application) => {
          const attention = needsAttention(application)
          const followUp = followUpStatus(application)
          return (
            <li key={application.id}>
              <div
                className={cn(
                  'surface cursor-pointer p-4 transition duration-150 hover:shadow-md',
                  attention && 'ring-1 ring-neutral-300 dark:ring-neutral-700',
                )}
                onClick={() => onOpen(application)}
              >
                <div className="flex items-start gap-3">
                  <CompanyAvatar company={application.company} />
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
                  <ChevronRightIcon
                    size={16}
                    className="mt-1 shrink-0 text-slate-300 dark:text-slate-600"
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <StageSelect
                    stages={stages}
                    value={application.currentStage}
                    applicationLabel={`${application.company} — ${application.role}`}
                    onChange={(stage) => onStageChange(application, stage)}
                  />
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <span>{formatDate(application.appliedDate)}</span>
                    <span aria-hidden="true">·</span>
                    <AppliedAge appliedDate={application.appliedDate} />
                  </div>
                </div>

                {followUp === 'upcoming' ? (
                  <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
                    <CalendarIcon size={11} />
                    Follow-up {formatDate(application.followUpDate)}
                  </p>
                ) : null}

                <ApplicationFlags application={application} className="mt-2.5" />
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}

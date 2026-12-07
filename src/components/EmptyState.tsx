import { BriefcaseIcon, PlusIcon, SparklesIcon } from './icons'

interface EmptyStateProps {
  onAdd: () => void
  onLoadSample: () => void
}

export function EmptyState({ onAdd, onLoadSample }: EmptyStateProps) {
  return (
    <div className="surface relative overflow-hidden px-5 py-14 text-center sm:px-10 sm:py-20">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-neutral-900/[0.035] to-transparent dark:from-white/[0.025]"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-md">
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-neutral-950 text-white dark:bg-white dark:text-neutral-950">
          <BriefcaseIcon size={26} />
        </div>
        <h2 className="text-xl font-semibold sm:text-2xl">No applications yet</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Add the first job you applied to and keep every reply, interview, and offer in one
          calm place.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <button type="button" className="btn-primary" onClick={onAdd}>
            <PlusIcon size={16} />
            Add application
          </button>
          <button type="button" className="btn-secondary" onClick={onLoadSample}>
            <SparklesIcon size={16} />
            Load sample data
          </button>
        </div>
        <p className="mt-5 text-xs text-slate-400 dark:text-slate-500">
          Sample data is added locally and can be deleted anytime. Press{' '}
          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            N
          </kbd>{' '}
          to add an application.
        </p>
      </div>
    </div>
  )
}

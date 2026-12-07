import type { RefObject } from 'react'
import { SORT_OPTIONS } from '../lib/constants'
import type { SortMode, Stage, ViewMode } from '../lib/types'
import { pluralize } from '../lib/utils'
import { BoardIcon, ChevronDownIcon, ListIcon, SearchIcon, XIcon } from './icons'

interface ToolbarProps {
  query: string
  onQueryChange: (value: string) => void
  searchInputRef: RefObject<HTMLInputElement | null>
  stages: Stage[]
  stageFilter: string
  onStageFilterChange: (value: string) => void
  sort: SortMode
  onSortChange: (value: SortMode) => void
  view: ViewMode
  onViewChange: (view: ViewMode) => void
  resultCount: number
  totalCount: number
  onResetFilters: () => void
}

export function Toolbar({
  query,
  onQueryChange,
  searchInputRef,
  stages,
  stageFilter,
  onStageFilterChange,
  sort,
  onSortChange,
  view,
  onViewChange,
  resultCount,
  totalCount,
  onResetFilters,
}: ToolbarProps) {
  const hasFilters = query.trim().length > 0 || stageFilter !== 'all'

  return (
    <div className="surface p-3 sm:p-3.5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative w-full lg:max-w-md lg:flex-1">
          <SearchIcon
            size={16}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
          />
          <label className="sr-only" htmlFor="application-search">
            Search applications
          </label>
          <input
            id="application-search"
            ref={searchInputRef}
            type="text"
            role="searchbox"
            className="field h-10 pr-14 pl-9"
            placeholder="Search company or role…"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
          />
          {query ? (
            <button
              type="button"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700 dark:hover:bg-white/5 dark:hover:text-slate-200"
              onClick={() => onQueryChange('')}
              aria-label="Clear search"
            >
              <XIcon size={14} />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-sans text-[10px] font-medium text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500">
              /
            </kbd>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative">
            <span className="sr-only">Filter by stage</span>
            <select
              value={stageFilter}
              onChange={(event) => onStageFilterChange(event.target.value)}
              className="h-10 appearance-none rounded-[10px] border border-neutral-200 bg-white pr-8 pl-3 text-sm text-neutral-700 shadow-xs transition hover:bg-neutral-50 focus:border-neutral-500 focus:ring-4 focus:ring-neutral-900/5 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <option value="all">All stages</option>
              {stages.map((stage) => (
                <option key={stage.id} value={stage.name}>
                  {stage.name}
                </option>
              ))}
            </select>
            <ChevronDownIcon
              size={13}
              className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400"
            />
          </label>

          <label className="relative">
            <span className="sr-only">Sort applications</span>
            <select
              value={sort}
              onChange={(event) => onSortChange(event.target.value as SortMode)}
              className="h-10 appearance-none rounded-[10px] border border-neutral-200 bg-white pr-8 pl-3 text-sm text-neutral-700 shadow-xs transition hover:bg-neutral-50 focus:border-neutral-500 focus:ring-4 focus:ring-neutral-900/5 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDownIcon
              size={13}
              className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400"
            />
          </label>

          {hasFilters ? (
            <button
              type="button"
              className="btn-ghost h-10 px-2.5 text-xs"
              onClick={onResetFilters}
            >
              Reset
            </button>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-3 lg:ml-auto">
          <p
            className="text-xs whitespace-nowrap text-slate-500 dark:text-slate-400"
            aria-live="polite"
          >
            {hasFilters
              ? `${resultCount} of ${pluralize(totalCount, 'application')}`
              : pluralize(totalCount, 'application')}
          </p>

          <div
            role="group"
            aria-label="Choose view"
            className="flex items-center gap-0.5 rounded-[11px] border border-neutral-200 bg-neutral-100 p-0.5 dark:border-neutral-700 dark:bg-neutral-800"
          >
            <button
              type="button"
              className={`flex size-9 items-center justify-center rounded-[10px] transition duration-150 focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:outline-none ${
                view === 'list'
                  ? 'bg-neutral-950 text-white shadow-sm dark:bg-white dark:text-neutral-950'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
              }`}
              aria-pressed={view === 'list'}
              aria-label="List view"
              title="List view"
              onClick={() => onViewChange('list')}
            >
              <ListIcon size={17} />
            </button>
            <button
              type="button"
              className={`flex size-9 items-center justify-center rounded-[10px] transition duration-150 focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:outline-none ${
                view === 'board'
                  ? 'bg-neutral-950 text-white shadow-sm dark:bg-white dark:text-neutral-950'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
              }`}
              aria-pressed={view === 'board'}
              aria-label="Board view"
              title="Board view"
              onClick={() => onViewChange('board')}
            >
              <BoardIcon size={17} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

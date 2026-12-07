import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Application, NewApplication, SortMode, ViewMode } from './lib/types'
import { DEFAULT_STAGES } from './lib/constants'
import {
  countStageUsage,
  getApplicationStats,
  mergeStages,
  pluralize,
  todayISO,
} from './lib/utils'
import { exportCSV, exportJSON, type ParsedImport } from './lib/transfer'
import { PREF_KEYS, readEnumPref, writePref } from './lib/prefs'
import { makeSampleApplications } from './lib/sampleData'
import { useApplications } from './hooks/useApplications'
import { useStages } from './hooks/useStages'
import { useTheme } from './hooks/useTheme'
import { Header } from './components/Header'
import { StatsBar } from './components/StatsBar'
import { Toolbar } from './components/Toolbar'
import { ApplicationList } from './components/ApplicationList'
import { KanbanBoard } from './components/KanbanBoard'
import { ApplicationDrawer } from './components/ApplicationDrawer'
import { ApplicationForm } from './components/ApplicationForm'
import { StageManager } from './components/StageManager'
import { ConfirmDialog } from './components/ConfirmDialog'
import { ImportDialog, type ImportMode } from './components/ImportDialog'
import { EmptyState } from './components/EmptyState'
import { Toast, type ToastData, type ToastTone } from './components/Toast'
import { AlertTriangleIcon, DatabaseIcon, FilterIcon } from './components/icons'

const VIEW_OPTIONS: readonly ViewMode[] = ['list', 'board']

function NoResults({
  query,
  onReset,
}: {
  query: string
  onReset: () => void
}) {
  return (
    <div className="surface px-5 py-14 text-center">
      <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-slate-900/5 text-slate-400 dark:bg-white/5 dark:text-slate-500">
        <FilterIcon size={22} />
      </span>
      <h2 className="mt-4 text-lg font-semibold">No matching applications</h2>
      <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        {query.trim() ? (
          <>
            Nothing matches “{query.trim()}”. Try another company or role, or clear the
            filters.
          </>
        ) : (
          <>There are no applications in this stage right now.</>
        )}
      </p>
      <button type="button" className="btn-secondary mt-5" onClick={onReset}>
        Clear filters
      </button>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="surface p-4" aria-busy="true">
      <span className="sr-only">Loading applications…</span>
      <div className="space-y-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-16 animate-pulse rounded-xl bg-slate-200/50 dark:bg-slate-800/50"
          />
        ))}
      </div>
    </div>
  )
}

export default function App() {
  const applicationsApi = useApplications()
  const stagesApi = useStages()
  const { resolvedTheme, toggleTheme } = useTheme()

  const [view, setView] = useState<ViewMode>(() =>
    readEnumPref<ViewMode>(PREF_KEYS.view, VIEW_OPTIONS, 'list'),
  )
  const [query, setQuery] = useState('')
  const [stageFilter, setStageFilter] = useState('all')
  const [sort, setSort] = useState<SortMode>('applied-desc')
  const [formOpen, setFormOpen] = useState(false)
  const [editingApplication, setEditingApplication] = useState<Application | null>(null)
  const [drawerId, setDrawerId] = useState<string | null>(null)
  const [stagesOpen, setStagesOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Application | null>(null)
  const [toast, setToast] = useState<ToastData | null>(null)

  const searchInputRef = useRef<HTMLInputElement>(null)
  const toastId = useRef(0)

  const { applications, loading, error: applicationsError } = applicationsApi
  const { stages, error: stagesError } = stagesApi

  const showToast = useCallback((message: string, tone: ToastTone = 'success') => {
    toastId.current += 1
    setToast({ id: toastId.current, message, tone })
  }, [])

  const dismissToast = useCallback(() => setToast(null), [])

  const drawerApplication =
    applications.find((application) => application.id === drawerId) ?? null

  const stats = useMemo(() => getApplicationStats(applications), [applications])

  const filteredApplications = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const filtered = applications.filter((application) => {
      if (stageFilter !== 'all' && application.currentStage !== stageFilter) return false
      if (!normalizedQuery) return true
      return (
        application.company.toLowerCase().includes(normalizedQuery) ||
        application.role.toLowerCase().includes(normalizedQuery)
      )
    })

    return filtered.sort((a, b) => {
      if (sort === 'updated-desc') {
        return (
          b.updatedAt.localeCompare(a.updatedAt) || a.company.localeCompare(b.company)
        )
      }
      const applied =
        sort === 'applied-asc'
          ? a.appliedDate.localeCompare(b.appliedDate)
          : b.appliedDate.localeCompare(a.appliedDate)
      return applied || a.company.localeCompare(b.company)
    })
  }, [applications, query, stageFilter, sort])

  useEffect(() => {
    if (stageFilter !== 'all' && !stages.some((stage) => stage.name === stageFilter)) {
      setStageFilter('all')
    }
  }, [stages, stageFilter])

  useEffect(() => {
    if (drawerId && !applications.some((application) => application.id === drawerId)) {
      setDrawerId(null)
    }
  }, [applications, drawerId])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
      if (event.isComposing) return

      const target = event.target instanceof HTMLElement ? event.target : null
      const isTyping = Boolean(
        target?.closest('input, textarea, select, [contenteditable="true"]'),
      )
      const dialogOpen =
        formOpen || Boolean(drawerApplication) || stagesOpen || importOpen || Boolean(deleteTarget)

      if (dialogOpen || isTyping) return

      if (event.key === '/') {
        event.preventDefault()
        searchInputRef.current?.focus()
        searchInputRef.current?.select()
      } else if (event.key.toLowerCase() === 'n') {
        event.preventDefault()
        setEditingApplication(null)
        setFormOpen(true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [deleteTarget, drawerApplication, formOpen, importOpen, stagesOpen])

  const handleViewChange = (nextView: ViewMode) => {
    setView(nextView)
    writePref(PREF_KEYS.view, nextView)
  }

  const openNewForm = () => {
    setEditingApplication(null)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingApplication(null)
  }

  const handleFormSubmit = (data: NewApplication) => {
    if (editingApplication) {
      applicationsApi.updateApplication(editingApplication.id, data)
      showToast('Application updated.')
    } else {
      applicationsApi.addApplication(data)
      showToast('Application added.')
    }
    closeForm()
  }

  const handleStageChange = (
    application: Application,
    stage: string,
    date?: string,
    note?: string,
  ) => {
    if (stage === application.currentStage && !note) return
    applicationsApi.changeStage(
      application.id,
      stage,
      date ?? todayISO(),
      note ?? '',
    )
    showToast(`Moved to ${stage}.`)
  }

  const handleUpdateApplication = (
    id: string,
    patch: Parameters<typeof applicationsApi.updateApplication>[1],
  ) => {
    const updated = applicationsApi.updateApplication(id, patch)
    if (updated && 'notes' in patch) showToast('Notes saved.')
  }

  const handleRequestDelete = (application: Application) => {
    setDeleteTarget(application)
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    applicationsApi.removeApplication(deleteTarget.id)
    if (drawerId === deleteTarget.id) setDrawerId(null)
    setDeleteTarget(null)
    showToast('Application deleted.')
  }

  const handleAddStage = (name: string, color: string) =>
    stagesApi.addStage(name, color) !== null

  const handleRenameStage = (id: string, name: string) => {
    const stage = stages.find((item) => item.id === id)
    if (!stage) return false
    const trimmed = name.trim()
    if (!stagesApi.renameStage(id, trimmed)) return false
    if (stage.name !== trimmed) {
      applicationsApi.renameStageReferences(stage.name, trimmed)
      if (stageFilter === stage.name) setStageFilter(trimmed)
    }
    return true
  }

  const handleRemoveStage = (id: string) => {
    const stage = stages.find((item) => item.id === id)
    if (!stage) return
    if (countStageUsage(applications, stage.name) > 0) {
      showToast('Move applications out of this stage before deleting it.', 'error')
      return
    }
    if (!stagesApi.removeStage(id)) {
      showToast('Keep at least one stage.', 'error')
    }
  }

  const handleExportJSON = () => {
    exportJSON(applications, stages)
    showToast('JSON backup downloaded.')
  }

  const handleExportCSV = () => {
    exportCSV(applications)
    showToast('CSV downloaded.')
  }

  const handleImport = (result: ParsedImport, mode: ImportMode) => {
    if (mode === 'replace') {
      applicationsApi.replaceAllApplications(result.applications)
      stagesApi.replaceStages(result.stages)
      setStageFilter('all')
      setDrawerId(null)
      showToast(`Restored ${pluralize(result.applications.length, 'application')}.`)
    } else {
      const mergedStages = mergeStages(stages, result.stages)
      const canonicalNames = new Map(
        mergedStages.map((stage) => [stage.name.toLowerCase(), stage.name]),
      )
      const importedApplications = result.applications.map((application) => ({
        ...application,
        currentStage:
          canonicalNames.get(application.currentStage.toLowerCase()) ??
          application.currentStage,
        stageHistory: application.stageHistory.map((entry) => ({
          ...entry,
          stage: canonicalNames.get(entry.stage.toLowerCase()) ?? entry.stage,
        })),
      }))
      stagesApi.addStages(result.stages)
      applicationsApi.addApplications(importedApplications)
      showToast(`Merged ${pluralize(result.applications.length, 'application')}.`)
    }
    setImportOpen(false)
  }

  const handleLoadSample = () => {
    const allStages = mergeStages(stages, DEFAULT_STAGES)
    stagesApi.addStages(DEFAULT_STAGES)
    applicationsApi.addApplications(makeSampleApplications(allStages))
    showToast('Sample applications loaded.')
  }

  const resetFilters = () => {
    setQuery('')
    setStageFilter('all')
  }

  const storageError = applicationsError || stagesError

  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#main"
        className="sr-only rounded-xl focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[80] focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-slate-900 focus:shadow-lg dark:focus:bg-slate-900 dark:focus:text-slate-100"
      >
        Skip to content
      </a>

      <Header
        resolvedTheme={resolvedTheme}
        onToggleTheme={toggleTheme}
        onAdd={openNewForm}
        onOpenStages={() => setStagesOpen(true)}
        onExportJSON={handleExportJSON}
        onExportCSV={handleExportCSV}
        onImport={() => setImportOpen(true)}
      />

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 pb-14 focus:outline-none sm:px-6 lg:px-8"
      >
        {storageError ? (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-xl border border-rose-300/60 bg-rose-50/70 px-3.5 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/[0.07] dark:text-rose-300"
          >
            <AlertTriangleIcon size={16} className="mt-0.5 shrink-0" />
            <p>{storageError}</p>
          </div>
        ) : null}

        <div className="mb-7 flex flex-col gap-2 sm:mb-8">
          <h2 className="text-3xl font-semibold tracking-[-0.055em] text-neutral-950 dark:text-white sm:text-[40px]">
            Your job search
          </h2>
          <p className="max-w-lg text-sm leading-6 text-neutral-500 dark:text-neutral-400">
            Every application, conversation, and next step in one clear view.
          </p>
        </div>

        <StatsBar stats={stats} />

        <div className="mt-8">
          <Toolbar
            query={query}
            onQueryChange={setQuery}
            searchInputRef={searchInputRef}
            stages={stages}
            stageFilter={stageFilter}
            onStageFilterChange={setStageFilter}
            sort={sort}
            onSortChange={setSort}
            view={view}
            onViewChange={handleViewChange}
            resultCount={filteredApplications.length}
            totalCount={applications.length}
            onResetFilters={resetFilters}
          />
        </div>

        <div className="mt-4">
          {loading ? (
            <LoadingState />
          ) : applications.length === 0 ? (
            <EmptyState onAdd={openNewForm} onLoadSample={handleLoadSample} />
          ) : filteredApplications.length === 0 ? (
            <NoResults query={query} onReset={resetFilters} />
          ) : view === 'list' ? (
            <ApplicationList
              applications={filteredApplications}
              stages={stages}
              onOpen={(application) => setDrawerId(application.id)}
              onStageChange={handleStageChange}
            />
          ) : (
            <KanbanBoard
              applications={filteredApplications}
              stages={stages}
              onOpen={(application) => setDrawerId(application.id)}
              onStageChange={handleStageChange}
            />
          )}
        </div>
      </main>

      <footer className="border-t border-slate-200/60 bg-white/30 backdrop-blur-sm dark:border-slate-800/60 dark:bg-slate-950/20">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-[11px] text-slate-400 dark:text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-1.5">
            <DatabaseIcon size={13} />
            Your data is stored only in this browser.
          </p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>No accounts · No tracking</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-200 bg-white/70 px-1.5 py-0.5 font-sans text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-400">
                N
              </kbd>
              new
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-200 bg-white/70 px-1.5 py-0.5 font-sans text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-400">
                /
              </kbd>
              search
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-200 bg-white/70 px-1.5 py-0.5 font-sans text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-400">
                Esc
              </kbd>
              close
            </span>
          </p>
        </div>
      </footer>

      <ApplicationForm
        open={formOpen}
        application={editingApplication}
        stages={stages}
        onClose={closeForm}
        onSubmit={handleFormSubmit}
      />

      <ApplicationDrawer
        open={Boolean(drawerApplication)}
        application={drawerApplication}
        stages={stages}
        onClose={() => setDrawerId(null)}
        onEdit={(application) => {
          setEditingApplication(application)
          setFormOpen(true)
        }}
        onDelete={handleRequestDelete}
        onStageChange={handleStageChange}
        onUpdate={handleUpdateApplication}
      />

      <StageManager
        open={stagesOpen}
        stages={stages}
        applications={applications}
        onClose={() => setStagesOpen(false)}
        onAdd={handleAddStage}
        onRename={handleRenameStage}
        onColorChange={stagesApi.setStageColor}
        onMove={stagesApi.moveStage}
        onRemove={handleRemoveStage}
      />

      <ImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImport}
      />

      {deleteTarget ? (
        <ConfirmDialog
          open
          title="Delete application?"
          description={
            <>
              This will delete{' '}
              <strong className="font-semibold text-slate-800 dark:text-slate-200">
                {deleteTarget.company} — {deleteTarget.role}
              </strong>
              , including its timeline, saved emails, contacts, and notes. This cannot be
              undone.
            </>
          }
          confirmLabel="Delete application"
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      ) : null}

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  )
}

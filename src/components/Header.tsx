import {
  BriefcaseIcon,
  DatabaseIcon,
  DownloadIcon,
  FileTextIcon,
  MoonIcon,
  PlusIcon,
  SettingsIcon,
  SunIcon,
  UploadIcon,
} from './icons'
import { Menu } from './Menu'

interface HeaderProps {
  resolvedTheme: 'light' | 'dark'
  onToggleTheme: () => void
  onAdd: () => void
  onOpenStages: () => void
  onExportJSON: () => void
  onExportCSV: () => void
  onImport: () => void
}

export function Header({
  resolvedTheme,
  onToggleTheme,
  onAdd,
  onOpenStages,
  onExportJSON,
  onExportCSV,
  onImport,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/90 backdrop-blur-xl dark:border-neutral-800 dark:bg-[#0a0a0a]/90">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-neutral-950 text-white shadow-sm shadow-black/15 dark:bg-white dark:text-neutral-950">
            <BriefcaseIcon size={19} />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-[15px] leading-tight font-semibold tracking-[-0.035em] text-neutral-950 dark:text-white">
              Job Tracker
            </h1>
            <p className="hidden truncate text-[11px] leading-tight text-neutral-500 dark:text-neutral-400 sm:block">
              Your search, organized
            </p>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
          <Menu
            label="Data"
            icon={<DatabaseIcon size={18} />}
            showLabel
            items={[
              {
                label: 'Export JSON',
                icon: <DownloadIcon size={16} />,
                description: 'Full backup, including stages',
                onSelect: onExportJSON,
              },
              {
                label: 'Export CSV',
                icon: <FileTextIcon size={16} />,
                description: 'For spreadsheets',
                onSelect: onExportCSV,
              },
              {
                label: 'Import JSON',
                icon: <UploadIcon size={16} />,
                description: 'Restore or merge a backup',
                onSelect: onImport,
              },
            ]}
          />

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenStages}
            aria-label="Manage stages"
            title="Manage stages"
          >
            <SettingsIcon size={18} />
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={
              resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            title={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {resolvedTheme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
          </button>

          <button
            type="button"
            className="btn-primary ml-1 h-9 w-9 p-0 shadow-sm sm:h-10 sm:w-auto sm:px-3.5"
            onClick={onAdd}
            aria-label="Add application"
          >
            <PlusIcon size={17} />
            <span className="hidden sm:inline">Add application</span>
          </button>
        </div>
      </div>
    </header>
  )
}

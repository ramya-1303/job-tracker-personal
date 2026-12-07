import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import {
  ImportValidationError,
  parseImportData,
  type ParsedImport,
} from '../lib/transfer'
import { cn, formatDateTime, pluralize, readableError } from '../lib/utils'
import { Modal } from './Modal'
import {
  AlertTriangleIcon,
  DatabaseIcon,
  FileTextIcon,
  UploadIcon,
} from './icons'

export type ImportMode = 'merge' | 'replace'

interface ImportDialogProps {
  open: boolean
  onClose: () => void
  onImport: (result: ParsedImport, mode: ImportMode) => void
}

export function ImportDialog({ open, onClose, onImport }: ImportDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [fileName, setFileName] = useState('')
  const [reading, setReading] = useState(false)
  const [parsed, setParsed] = useState<ParsedImport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [details, setDetails] = useState<string[]>([])
  const [mode, setMode] = useState<ImportMode>('merge')

  useEffect(() => {
    if (!open) return
    setFileName('')
    setParsed(null)
    setError(null)
    setDetails([])
    setMode('merge')
    setReading(false)
  }, [open])

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setFileName(file.name)
    setParsed(null)
    setError(null)
    setDetails([])
    setReading(true)
    try {
      if (file.size > 10 * 1024 * 1024) {
        throw new Error('That file is larger than 10 MB. Choose a smaller backup.')
      }
      const text = await file.text()
      let json: unknown
      try {
        json = JSON.parse(text)
      } catch {
        throw new Error('That file is not valid JSON.')
      }
      const result = parseImportData(json)
      setParsed(result)
    } catch (cause) {
      setError(readableError(cause))
      if (cause instanceof ImportValidationError) {
        setDetails(cause.details)
      }
    } finally {
      setReading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    void handleFile(event.target.files?.[0])
  }

  const confirm = () => {
    if (!parsed) return
    onImport(parsed, mode)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Import backup"
      description="JSON only · read on this device"
      size="md"
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            Nothing is uploaded. The file is parsed in your browser.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className={mode === 'replace' ? 'btn-danger' : 'btn-primary'}
              onClick={confirm}
              disabled={!parsed || reading}
            >
              {!parsed
                ? 'Import'
                : mode === 'replace'
                  ? 'Replace everything'
                  : `Merge ${pluralize(parsed.applications.length, 'application')}`}
            </button>
          </div>
        </div>
      }
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleInputChange}
        tabIndex={-1}
      />

      <div className="space-y-5">
        {!parsed ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-5 py-10 text-center dark:border-slate-700 dark:bg-slate-900/30">
            <span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
              <UploadIcon size={21} />
            </span>
            <h3 className="mt-3 text-sm font-semibold">Choose a JSON backup</h3>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Use a file from the “Export JSON” option. Importing cannot access any other
              files on your computer.
            </p>
            <button
              type="button"
              className="btn-secondary mt-4"
              onClick={() => inputRef.current?.click()}
              disabled={reading}
              data-autofocus
            >
              <UploadIcon size={15} />
              {reading ? 'Reading…' : 'Select file'}
            </button>
            {fileName ? (
              <p className="mt-3 truncate text-[11px] text-slate-400 dark:text-slate-500">
                {fileName}
              </p>
            ) : null}
          </div>
        ) : (
          <>
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
                  <FileTextIcon size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                    {fileName || 'Backup'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {parsed.exportedAt
                      ? `Exported ${formatDateTime(parsed.exportedAt)}`
                      : 'Imported from a JSON backup'}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-ghost shrink-0 px-2 py-1 text-xs"
                  onClick={() => inputRef.current?.click()}
                >
                  Change file
                </button>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-white/70 px-3 py-2 dark:bg-slate-950/40">
                  <dt className="text-[10px] font-medium tracking-[0.08em] text-slate-400 uppercase dark:text-slate-500">
                    Applications
                  </dt>
                  <dd className="mt-0.5 text-lg font-semibold text-slate-800 tabular-nums dark:text-slate-100">
                    {parsed.applications.length}
                  </dd>
                </div>
                <div className="rounded-lg bg-white/70 px-3 py-2 dark:bg-slate-950/40">
                  <dt className="text-[10px] font-medium tracking-[0.08em] text-slate-400 uppercase dark:text-slate-500">
                    Stages
                  </dt>
                  <dd className="mt-0.5 text-lg font-semibold text-slate-800 tabular-nums dark:text-slate-100">
                    {parsed.stages.length}
                  </dd>
                </div>
              </dl>
            </div>

            <fieldset>
              <legend className="mb-2 text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                How should this be imported?
              </legend>
              <div className="space-y-2">
                <label
                  className={cn(
                    'flex cursor-pointer gap-3 rounded-xl border p-3 transition',
                    mode === 'merge'
                      ? 'border-indigo-400/70 bg-indigo-50/50 ring-1 ring-indigo-500/10 dark:border-indigo-500/40 dark:bg-indigo-950/20'
                      : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600',
                  )}
                >
                  <input
                    type="radio"
                    name="import-mode"
                    value="merge"
                    className="mt-1 accent-indigo-600"
                    checked={mode === 'merge'}
                    onChange={() => setMode('merge')}
                  />
                  <span>
                    <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                      Merge with current data
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      Keep everything here and add the imported applications as new
                      records. Missing stages are added.
                    </span>
                  </span>
                </label>

                <label
                  className={cn(
                    'flex cursor-pointer gap-3 rounded-xl border p-3 transition',
                    mode === 'replace'
                      ? 'border-rose-400/70 bg-rose-50/50 ring-1 ring-rose-500/10 dark:border-rose-500/40 dark:bg-rose-950/20'
                      : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600',
                  )}
                >
                  <input
                    type="radio"
                    name="import-mode"
                    value="replace"
                    className="mt-1 accent-rose-600"
                    checked={mode === 'replace'}
                    onChange={() => setMode('replace')}
                  />
                  <span>
                    <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                      Replace all current data
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      Remove existing applications and stages, then restore this backup.
                    </span>
                  </span>
                </label>
              </div>
            </fieldset>

            {mode === 'replace' ? (
              <div className="flex items-start gap-2 rounded-xl border border-rose-300/60 bg-rose-50/60 px-3 py-2.5 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/[0.07] dark:text-rose-300">
                <AlertTriangleIcon size={14} className="mt-0.5 shrink-0" />
                This cannot be undone. Export a backup first if you are unsure.
              </div>
            ) : null}

            {parsed.warnings.length > 0 ? (
              <details className="rounded-xl border border-amber-300/50 bg-amber-50/50 px-3 py-2.5 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/[0.06] dark:text-amber-200">
                <summary className="cursor-pointer font-medium">
                  {pluralize(parsed.warnings.length, 'item')} needed attention
                </summary>
                <ul className="mt-2 list-disc space-y-1 pl-4">
                  {parsed.warnings.slice(0, 8).map((warning, index) => (
                    <li key={`${warning}-${index}`}>{warning}</li>
                  ))}
                </ul>
                {parsed.warnings.length > 8 ? (
                  <p className="mt-1 pl-4 opacity-70">
                    +{parsed.warnings.length - 8} more
                  </p>
                ) : null}
              </details>
            ) : null}
          </>
        )}

        {error ? (
          <div
            className="rounded-xl border border-rose-300/60 bg-rose-50/60 p-3.5 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/[0.07] dark:text-rose-300"
            role="alert"
          >
            <p className="flex items-center gap-2 font-medium">
              <AlertTriangleIcon size={15} />
              Could not import that file
            </p>
            <p className="mt-1 text-xs leading-relaxed">{error}</p>
            {details.length > 0 ? (
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs">
                {details.map((detail, index) => (
                  <li key={`${detail}-${index}`}>{detail}</li>
                ))}
              </ul>
            ) : null}
            <button
              type="button"
              className="btn-secondary mt-3 px-3 py-1.5 text-xs"
              onClick={() => inputRef.current?.click()}
            >
              <DatabaseIcon size={13} />
              Try another file
            </button>
          </div>
        ) : null}
      </div>
    </Modal>
  )
}

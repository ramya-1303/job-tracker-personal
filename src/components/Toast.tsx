import { useEffect } from 'react'
import { cn } from '../lib/utils'
import { AlertTriangleIcon, CheckIcon, XIcon } from './icons'

export type ToastTone = 'success' | 'error' | 'info'

export interface ToastData {
  id: number
  message: string
  tone: ToastTone
}

interface ToastProps {
  toast: ToastData | null
  onDismiss: () => void
}

export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(onDismiss, 3800)
    return () => window.clearTimeout(timer)
  }, [toast, onDismiss])

  if (!toast) return null

  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 z-[70] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 animate-toast-in items-start gap-3 rounded-xl border border-slate-200/80 bg-white/95 px-4 py-3 text-sm text-slate-700 shadow-xl shadow-slate-950/10 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-200 dark:shadow-black/40 sm:right-6 sm:bottom-6 sm:left-auto sm:translate-x-0"
    >
      <span
        className={cn(
          'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full',
          toast.tone === 'error'
            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
            : toast.tone === 'info'
              ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
              : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
        )}
        aria-hidden="true"
      >
        {toast.tone === 'error' ? (
          <AlertTriangleIcon size={13} />
        ) : (
          <CheckIcon size={13} />
        )}
      </span>
      <p className="min-w-0 flex-1 leading-snug">{toast.message}</p>
      <button
        type="button"
        className="-mr-1 rounded-md p-1 text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700 dark:hover:bg-white/5 dark:hover:text-slate-200"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <XIcon size={14} />
      </button>
    </div>
  )
}

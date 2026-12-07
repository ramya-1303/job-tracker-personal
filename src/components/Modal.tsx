import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../lib/utils'
import { XIcon } from './icons'

const dialogStack: symbol[] = []
let scrollLockCount = 0
let previousBodyOverflow = ''

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

function getFocusable(panel: HTMLElement | null): HTMLElement[] {
  if (!panel) return []
  return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => element.getClientRects().length > 0,
  )
}

type ModalSize = 'sm' | 'md' | 'lg' | 'xl'
type ModalVariant = 'center' | 'drawer'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  description?: ReactNode
  children: ReactNode
  footer?: ReactNode
  size?: ModalSize
  variant?: ModalVariant
  headerActions?: ReactNode
  bodyClassName?: string
}

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-md',
  md: 'max-w-2xl',
  lg: 'max-w-3xl',
  xl: 'max-w-4xl',
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  variant = 'center',
  headerActions,
  bodyClassName,
}: ModalProps) {
  const titleId = useId()
  const descriptionId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return
    const dialogId = Symbol('dialog')
    dialogStack.push(dialogId)

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    if (scrollLockCount === 0) {
      previousBodyOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    }
    scrollLockCount += 1

    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current
      if (!panel) return
      const initial =
        panel.querySelector<HTMLElement>('[data-autofocus]') ?? panel
      initial.focus({ preventScroll: true })
    }, 20)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (dialogStack[dialogStack.length - 1] !== dialogId) return

      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab') return
      const panel = panelRef.current
      const focusable = getFocusable(panel)
      if (focusable.length === 0) {
        event.preventDefault()
        panel?.focus()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      const inside = panel?.contains(active) ?? false

      if (event.shiftKey) {
        if (!inside || active === first) {
          event.preventDefault()
          last.focus()
        }
      } else if (!inside || active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown, true)

    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', handleKeyDown, true)
      const index = dialogStack.lastIndexOf(dialogId)
      if (index >= 0) dialogStack.splice(index, 1)
      scrollLockCount = Math.max(0, scrollLockCount - 1)
      if (scrollLockCount === 0) {
        document.body.style.overflow = previousBodyOverflow
      }
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true })
      }
    }
  }, [open])

  if (!open) return null

  const content = (
    <div
      className={cn(
        'fixed inset-0 z-50 flex animate-fade-in bg-neutral-950/45 backdrop-blur-[2px] dark:bg-black/70',
        variant === 'drawer' ? 'justify-end' : 'items-center justify-center p-4 sm:p-6',
      )}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCloseRef.current()
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          'relative flex flex-col overflow-hidden border-neutral-200 bg-white text-neutral-700 shadow-2xl shadow-black/20 outline-none dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300',
          variant === 'drawer'
            ? 'h-[100dvh] w-full animate-drawer-in border-l sm:max-w-2xl'
            : cn('max-h-[calc(100svh-2rem)] w-full animate-pop-in rounded-2xl border', SIZE_CLASSES[size]),
        )}
      >
        <header className="flex shrink-0 items-start gap-3 border-b border-neutral-200 px-5 py-4 dark:border-neutral-800 sm:px-6">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="truncate text-base font-semibold sm:text-lg">
              {title}
            </h2>
            {description ? (
              <div
                id={descriptionId}
                className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400"
              >
                {description}
              </div>
            ) : null}
          </div>
          {headerActions ? <div className="flex items-center gap-1">{headerActions}</div> : null}
          <button
            type="button"
            onClick={() => onCloseRef.current()}
            className="icon-btn -mr-1.5 -mt-0.5"
            aria-label="Close dialog"
          >
            <XIcon size={18} />
          </button>
        </header>

        <div className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain', bodyClassName ?? 'p-5 sm:p-6')}>
          {children}
        </div>

        {footer ? (
          <footer className="shrink-0 border-t border-neutral-200 bg-neutral-50 px-5 py-3.5 dark:border-neutral-800 dark:bg-neutral-900 sm:px-6">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>
  )

  return createPortal(content, document.body)
}

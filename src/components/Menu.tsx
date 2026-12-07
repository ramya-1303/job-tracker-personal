import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { cn } from '../lib/utils'

export interface MenuItemDef {
  label: string
  icon?: ReactNode
  onSelect: () => void
  description?: string
}

interface MenuProps {
  label: string
  icon: ReactNode
  items: MenuItemDef[]
  showLabel?: boolean
  triggerClassName?: string
}

export function Menu({ label, icon, items, showLabel = false, triggerClassName }: MenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    const frame = window.requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLButtonElement>('button')?.focus()
    })
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      window.cancelAnimationFrame(frame)
    }
  }, [open])

  const closeAndRestoreFocus = () => {
    setOpen(false)
    triggerRef.current?.focus()
  }

  const handlePanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeAndRestoreFocus()
      return
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const buttons = Array.from(
      panelRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [],
    )
    if (buttons.length === 0) return
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const next =
      event.key === 'ArrowDown'
        ? buttons[(index + 1) % buttons.length]
        : buttons[(index - 1 + buttons.length) % buttons.length]
    next.focus()
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className={cn('icon-btn gap-1.5', showLabel && 'sm:w-auto sm:px-3', triggerClassName)}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        title={label}
        onClick={() => setOpen((previous) => !previous)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            setOpen(true)
          }
        }}
      >
        {icon}
        {showLabel ? <span className="hidden sm:inline">{label}</span> : null}
      </button>

      {open ? (
        <div
          ref={panelRef}
          role="menu"
          aria-label={label}
          onKeyDown={handlePanelKeyDown}
          className="absolute top-full right-0 z-50 mt-2 w-60 animate-pop-in rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-xl shadow-slate-950/10 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/40"
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              className="flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-900/5 focus:bg-slate-900/5 focus:outline-none dark:text-slate-200 dark:hover:bg-white/5 dark:focus:bg-white/5"
              onClick={() => {
                setOpen(false)
                item.onSelect()
              }}
            >
              {item.icon ? (
                <span className="mt-0.5 text-slate-400 dark:text-slate-500">{item.icon}</span>
              ) : null}
              <span className="min-w-0">
                <span className="block font-medium">{item.label}</span>
                {item.description ? (
                  <span className="mt-0.5 block text-xs leading-snug text-slate-500 dark:text-slate-400">
                    {item.description}
                  </span>
                ) : null}
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

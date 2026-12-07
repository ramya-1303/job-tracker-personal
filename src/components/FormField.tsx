import type { ReactNode } from 'react'
import { cn } from '../lib/utils'

interface FieldProps {
  label: string
  htmlFor: string
  required?: boolean
  error?: string
  hint?: string
  className?: string
  children: ReactNode
}

export function Field({
  label,
  htmlFor,
  required = false,
  error,
  hint,
  className,
  children,
}: FieldProps) {
  const messageId = `${htmlFor}-${error ? 'error' : 'hint'}`
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="label">
        {label}
        {required ? (
          <span className="text-rose-500" aria-hidden="true">
            {' '}
            *
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p id={messageId} className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export function fieldMessageId(htmlFor: string, error?: string): string | undefined {
  return error ? `${htmlFor}-error` : undefined
}

export function FormSection({
  title,
  children,
  className,
}: {
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn('space-y-4', className)}>
      <h3 className="text-[11px] font-semibold tracking-[0.14em] text-neutral-500 uppercase dark:text-neutral-400">
        {title}
      </h3>
      {children}
    </section>
  )
}

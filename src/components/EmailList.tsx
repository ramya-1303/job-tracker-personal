import { useState } from 'react'
import type { FormEvent } from 'react'
import type { ImportantEmail } from '../lib/types'
import { formatDate, isValidISODate, todayISO, uuid } from '../lib/utils'
import { ChevronDownIcon, MailIcon, PlusIcon, TrashIcon } from './icons'
import { Field } from './FormField'

interface EmailListProps {
  emails: ImportantEmail[]
  onAdd: (email: ImportantEmail) => void
  onRemove: (id: string) => void
}

export function EmailList({ emails, onAdd, onRemove }: EmailListProps) {
  const [showForm, setShowForm] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [subject, setSubject] = useState('')
  const [from, setFrom] = useState('')
  const [date, setDate] = useState(todayISO())
  const [body, setBody] = useState('')
  const [subjectError, setSubjectError] = useState<string | null>(null)
  const [dateError, setDateError] = useState<string | null>(null)

  const resetForm = () => {
    setSubject('')
    setFrom('')
    setDate(todayISO())
    setBody('')
    setSubjectError(null)
    setDateError(null)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    let invalid = false
    if (!subject.trim()) {
      setSubjectError('Subject is required.')
      invalid = true
    }
    if (!isValidISODate(date)) {
      setDateError('Enter a valid date.')
      invalid = true
    }
    if (invalid) return
    onAdd({
      id: uuid(),
      subject: subject.trim(),
      from: from.trim(),
      date,
      body: body.trim(),
    })
    resetForm()
    setShowForm(false)
  }

  return (
    <section aria-labelledby="emails-heading">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MailIcon size={15} className="text-slate-400" />
          <h3
            id="emails-heading"
            className="text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400"
          >
            Important emails
          </h3>
          {emails.length > 0 ? (
            <span className="rounded-full bg-slate-900/5 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-white/10 dark:text-slate-400">
              {emails.length}
            </span>
          ) : null}
        </div>
        {!showForm ? (
          <button
            type="button"
            className="btn-ghost px-2 py-1 text-xs"
            onClick={() => setShowForm(true)}
          >
            <PlusIcon size={13} />
            Add email
          </button>
        ) : null}
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mb-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-700 dark:bg-slate-900/40"
        >
          <Field
            label="Subject"
            htmlFor="email-subject"
            required
            error={subjectError ?? undefined}
          >
            <input
              id="email-subject"
              className="field"
              value={subject}
              onChange={(event) => {
                setSubject(event.target.value)
                setSubjectError(null)
              }}
              placeholder="Next steps for your application"
              data-autofocus
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="From" htmlFor="email-from">
              <input
                id="email-from"
                className="field"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
                placeholder="recruiter@company.com"
              />
            </Field>
            <Field label="Date" htmlFor="email-date" error={dateError ?? undefined}>
              <input
                id="email-date"
                type="date"
                className="field"
                value={date}
                onChange={(event) => {
                  setDate(event.target.value)
                  setDateError(null)
                }}
              />
            </Field>
          </div>
          <Field label="Body or notes" htmlFor="email-body">
            <textarea
              id="email-body"
              className="field min-h-20 resize-y"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Paste the important details here…"
            />
          </Field>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="btn-ghost px-2.5 py-1.5 text-xs"
              onClick={() => {
                setShowForm(false)
                resetForm()
              }}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary px-3 py-1.5 text-xs">
              Add email
            </button>
          </div>
        </form>
      ) : null}

      {emails.length === 0 && !showForm ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          No emails saved. Paste in the messages worth keeping — manual entries only.
        </p>
      ) : (
        <ul className="space-y-2">
          {[...emails]
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((email) => {
              const expanded = expandedId === email.id
              return (
                <li
                  key={email.id}
                  className="overflow-hidden rounded-xl border border-slate-200/90 bg-white/60 dark:border-slate-800 dark:bg-slate-900/30"
                >
                  <div className="flex items-start">
                    <button
                      type="button"
                      className="min-w-0 flex-1 px-3.5 py-2.5 text-left transition hover:bg-slate-900/[0.02] focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:outline-none focus-visible:ring-inset dark:hover:bg-white/[0.02]"
                      onClick={() => setExpandedId(expanded ? null : email.id)}
                      aria-expanded={expanded}
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                            {email.subject}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
                            {email.from || 'Unknown sender'} · {formatDate(email.date)}
                          </span>
                        </span>
                        <ChevronDownIcon
                          size={14}
                          className={`mt-1 shrink-0 text-slate-400 transition-transform duration-150 ${expanded ? 'rotate-180' : ''}`}
                        />
                      </span>
                    </button>
                    <button
                      type="button"
                      className="mt-1.5 mr-1.5 rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                      onClick={() => onRemove(email.id)}
                      aria-label={`Delete email ${email.subject}`}
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>
                  {expanded ? (
                    <div className="border-t border-slate-200/80 px-3.5 py-3 text-sm leading-relaxed whitespace-pre-wrap text-slate-600 dark:border-slate-800 dark:text-slate-300">
                      {email.body || (
                        <span className="text-slate-400 italic dark:text-slate-500">
                          No body or notes saved.
                        </span>
                      )}
                    </div>
                  ) : null}
                </li>
              )
            })}
        </ul>
      )}
    </section>
  )
}

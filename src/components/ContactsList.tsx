import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Contact } from '../lib/types'
import { isValidEmail } from '../lib/utils'
import { PlusIcon, TrashIcon, UserIcon } from './icons'
import { Field } from './FormField'

interface ContactsListProps {
  contacts: Contact[]
  onAdd: (contact: Contact) => void
  onRemove: (index: number) => void
}

export function ContactsList({ contacts, onAdd, onRemove }: ContactsListProps) {
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})

  const resetForm = () => {
    setName('')
    setRole('')
    setEmail('')
    setErrors({})
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: { name?: string; email?: string } = {}
    if (!name.trim()) nextErrors.name = 'Name is required.'
    if (!isValidEmail(email)) nextErrors.email = 'Enter a valid email address.'
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    onAdd({ name: name.trim(), role: role.trim(), email: email.trim() })
    resetForm()
    setShowForm(false)
  }

  return (
    <section aria-labelledby="contacts-heading">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <UserIcon size={15} className="text-slate-400" />
          <h3
            id="contacts-heading"
            className="text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400"
          >
            Contacts
          </h3>
          {contacts.length > 0 ? (
            <span className="rounded-full bg-slate-900/5 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-white/10 dark:text-slate-400">
              {contacts.length}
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
            Add contact
          </button>
        ) : null}
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mb-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-700 dark:bg-slate-900/40"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name" htmlFor="contact-name" required error={errors.name}>
              <input
                id="contact-name"
                className="field"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  setErrors((previous) => ({ ...previous, name: undefined }))
                }}
                placeholder="Alex Morgan"
                data-autofocus
              />
            </Field>
            <Field label="Role" htmlFor="contact-role">
              <input
                id="contact-role"
                className="field"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                placeholder="Recruiter"
              />
            </Field>
          </div>
          <Field label="Email" htmlFor="contact-email" error={errors.email}>
            <input
              id="contact-email"
              type="email"
              className="field"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setErrors((previous) => ({ ...previous, email: undefined }))
              }}
              placeholder="alex@company.com"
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
              Add contact
            </button>
          </div>
        </form>
      ) : null}

      {contacts.length === 0 && !showForm ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          No contacts yet. Add recruiters or interviewers you spoke with.
        </p>
      ) : (
        <ul className="space-y-2">
          {contacts.map((contact, index) => (
            <li
              key={`${contact.name}-${index}`}
              className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/90 bg-white/60 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/30"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                  {contact.name}
                </p>
                <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                  {[contact.role, contact.email].filter(Boolean).join(' · ') || 'No details'}
                </p>
                {contact.email ? (
                  <a
                    href={`mailto:${contact.email}`}
                    className="mt-1 inline-block text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Send email
                  </a>
                ) : null}
              </div>
              <button
                type="button"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                onClick={() => onRemove(index)}
                aria-label={`Delete contact ${contact.name}`}
              >
                <TrashIcon size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

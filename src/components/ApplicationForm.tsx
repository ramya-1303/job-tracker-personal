import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Application, NewApplication, Stage, StageHistoryEntry } from '../lib/types'
import { isValidISODate, normalizeUrl, todayISO } from '../lib/utils'
import { Modal } from './Modal'
import { Field, FormSection } from './FormField'

interface ApplicationFormProps {
  open: boolean
  application: Application | null
  stages: Stage[]
  onClose: () => void
  onSubmit: (data: NewApplication) => void
}

interface FormState {
  company: string
  role: string
  appliedDate: string
  currentStage: string
  jobLink: string
  source: string
  location: string
  salary: string
  followUpDate: string
  notes: string
}

type FormErrors = Partial<Record<keyof FormState, string>>

function initialState(application: Application | null, stages: Stage[]): FormState {
  if (application) {
    return {
      company: application.company,
      role: application.role,
      appliedDate: application.appliedDate,
      currentStage: application.currentStage,
      jobLink: application.jobLink,
      source: application.source,
      location: application.location,
      salary: application.salary,
      followUpDate: application.followUpDate,
      notes: application.notes,
    }
  }
  return {
    company: '',
    role: '',
    appliedDate: todayISO(),
    currentStage: stages[0]?.name ?? 'Applied',
    jobLink: '',
    source: '',
    location: '',
    salary: '',
    followUpDate: '',
    notes: '',
  }
}

export function ApplicationForm({
  open,
  application,
  stages,
  onClose,
  onSubmit,
}: ApplicationFormProps) {
  const [form, setForm] = useState<FormState>(() => initialState(application, stages))
  const [errors, setErrors] = useState<FormErrors>({})
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (!open) return
    setForm(initialState(application, stages))
    setErrors({})
  }, [open, application, stages])

  const update = (field: keyof FormState, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }))
    setErrors((previous) => (previous[field] ? { ...previous, [field]: undefined } : previous))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors: FormErrors = {}

    if (!form.company.trim()) nextErrors.company = 'Company is required.'
    if (!form.role.trim()) nextErrors.role = 'Role is required.'
    if (!form.appliedDate) {
      nextErrors.appliedDate = 'Applied date is required.'
    } else if (!isValidISODate(form.appliedDate)) {
      nextErrors.appliedDate = 'Enter a valid date.'
    }
    if (form.followUpDate && !isValidISODate(form.followUpDate)) {
      nextErrors.followUpDate = 'Enter a valid date.'
    }

    const normalizedLink = normalizeUrl(form.jobLink)
    if (normalizedLink === null) {
      nextErrors.jobLink = 'Enter a valid URL (for example, https://example.com/job).'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      const firstField = Object.keys(nextErrors)[0]
      window.requestAnimationFrame(() => {
        formRef.current
          ?.querySelector<HTMLElement>(`[name="${firstField}"]`)
          ?.focus()
      })
      return
    }

    let stageHistory: StageHistoryEntry[]
    if (application) {
      stageHistory = [...application.stageHistory]
      if (form.currentStage !== application.currentStage) {
        stageHistory.push({ stage: form.currentStage, date: todayISO(), note: '' })
      }
      if (stageHistory.length === 0) {
        stageHistory = [{ stage: form.currentStage, date: form.appliedDate, note: '' }]
      }
    } else {
      stageHistory = [{ stage: form.currentStage, date: form.appliedDate, note: '' }]
    }

    const data: NewApplication = {
      company: form.company.trim(),
      role: form.role.trim(),
      appliedDate: form.appliedDate,
      jobLink: normalizedLink ?? '',
      source: form.source.trim(),
      location: form.location.trim(),
      salary: form.salary.trim(),
      currentStage: form.currentStage,
      stageHistory,
      importantEmails: application?.importantEmails ?? [],
      contacts: application?.contacts ?? [],
      notes: form.notes.trim(),
      followUpDate: form.followUpDate,
    }

    onSubmit(data)
  }

  const messageId = (field: keyof FormState) =>
    errors[field] ? `app-${field}-error` : undefined

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={application ? 'Edit application' : 'Add application'}
      description={
        application
          ? `${application.company} · ${application.role}`
          : 'Capture the details while they are fresh.'
      }
      size="md"
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="application-form" className="btn-primary">
            {application ? 'Save changes' : 'Add application'}
          </button>
        </div>
      }
    >
      <form
        id="application-form"
        ref={formRef}
        noValidate
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <FormSection title="The basics">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Company" htmlFor="app-company" required error={errors.company}>
              <input
                id="app-company"
                name="company"
                className="field"
                value={form.company}
                onChange={(event) => update('company', event.target.value)}
                placeholder="Acme Inc."
                autoComplete="organization"
                aria-required="true"
                aria-invalid={Boolean(errors.company)}
                aria-describedby={messageId('company')}
                data-autofocus
              />
            </Field>

            <Field label="Role" htmlFor="app-role" required error={errors.role}>
              <input
                id="app-role"
                name="role"
                className="field"
                value={form.role}
                onChange={(event) => update('role', event.target.value)}
                placeholder="Senior Frontend Engineer"
                autoComplete="organization-title"
                aria-required="true"
                aria-invalid={Boolean(errors.role)}
                aria-describedby={messageId('role')}
              />
            </Field>

            <Field
              label="Applied on"
              htmlFor="app-appliedDate"
              required
              error={errors.appliedDate}
            >
              <input
                id="app-appliedDate"
                name="appliedDate"
                type="date"
                className="field"
                value={form.appliedDate}
                onChange={(event) => update('appliedDate', event.target.value)}
                aria-required="true"
                aria-invalid={Boolean(errors.appliedDate)}
                aria-describedby={messageId('appliedDate')}
              />
            </Field>

            <Field
              label="Current stage"
              htmlFor="app-currentStage"
              hint={
                application && form.currentStage !== application.currentStage
                  ? 'A timeline entry for today will be added.'
                  : undefined
              }
              error={errors.currentStage}
            >
              <select
                id="app-currentStage"
                name="currentStage"
                className="field"
                value={form.currentStage}
                onChange={(event) => update('currentStage', event.target.value)}
              >
                {stages.map((stage) => (
                  <option key={stage.id} value={stage.name}>
                    {stage.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </FormSection>

        <FormSection title="Details">
          <Field
            label="Job link"
            htmlFor="app-jobLink"
            error={errors.jobLink}
            hint="Optional. Missing https:// is added automatically."
          >
            <input
              id="app-jobLink"
              name="jobLink"
              className="field"
              value={form.jobLink}
              onChange={(event) => update('jobLink', event.target.value)}
              placeholder="https://company.com/careers/job"
              inputMode="url"
              aria-invalid={Boolean(errors.jobLink)}
              aria-describedby={messageId('jobLink') ?? 'app-jobLink-hint'}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Source" htmlFor="app-source" hint="LinkedIn, referral, company site…">
              <input
                id="app-source"
                name="source"
                className="field"
                value={form.source}
                onChange={(event) => update('source', event.target.value)}
                placeholder="Referral"
              />
            </Field>

            <Field label="Location / work mode" htmlFor="app-location">
              <input
                id="app-location"
                name="location"
                className="field"
                value={form.location}
                onChange={(event) => update('location', event.target.value)}
                placeholder="Remote · EU"
              />
            </Field>

            <Field label="Salary" htmlFor="app-salary" hint="Free-form, e.g. €70–80k or $55/hr.">
              <input
                id="app-salary"
                name="salary"
                className="field"
                value={form.salary}
                onChange={(event) => update('salary', event.target.value)}
                placeholder="€70–80k"
              />
            </Field>

            <Field
              label="Follow-up date"
              htmlFor="app-followUpDate"
              error={errors.followUpDate}
              hint="Optional reminder shown on the list."
            >
              <input
                id="app-followUpDate"
                name="followUpDate"
                type="date"
                className="field"
                value={form.followUpDate}
                onChange={(event) => update('followUpDate', event.target.value)}
                aria-invalid={Boolean(errors.followUpDate)}
                aria-describedby={messageId('followUpDate')}
              />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Notes">
          <Field label="Notes" htmlFor="app-notes" hint="Anything you want to remember.">
            <textarea
              id="app-notes"
              name="notes"
              className="field min-h-28 resize-y"
              value={form.notes}
              onChange={(event) => update('notes', event.target.value)}
              placeholder="Recruiter name, interview prep, questions to ask…"
            />
          </Field>
        </FormSection>
      </form>
    </Modal>
  )
}

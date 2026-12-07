import type { Application, Stage } from './types'
import { addDaysISO, todayISO, uuid } from './utils'

function daysAgo(days: number): string {
  return addDaysISO(todayISO(), -days)
}

function timestampDaysAgo(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString()
}

/**
 * Build a small, realistic set of applications. Stage names are resolved against
 * the current pipeline so the sample always renders correctly.
 */
export function makeSampleApplications(stages: Stage[]): Application[] {
  const fallback = stages[0]?.name ?? 'Applied'
  const names = new Set(stages.map((stage) => stage.name))
  const stage = (name: string) => (names.has(name) ? name : fallback)

  const make = (partial: {
    company: string
    role: string
    appliedDaysAgo: number
    currentStage: string
    history: Array<[stage: string, daysAgo: number, note?: string]>
    source?: string
    location?: string
    salary?: string
    jobLink?: string
    notes?: string
    followUpDate?: string
    updatedDaysAgo?: number
    emails?: Application['importantEmails']
    contacts?: Application['contacts']
  }): Application => {
    const appliedDate = daysAgo(partial.appliedDaysAgo)
    const createdAt = timestampDaysAgo(partial.appliedDaysAgo)
    return {
      id: uuid(),
      company: partial.company,
      role: partial.role,
      appliedDate,
      jobLink: partial.jobLink ?? '',
      source: partial.source ?? '',
      location: partial.location ?? '',
      salary: partial.salary ?? '',
      currentStage: stage(partial.currentStage),
      stageHistory: partial.history.map(([name, historyDaysAgo, note]) => ({
        stage: stage(name),
        date: daysAgo(historyDaysAgo),
        note: note ?? '',
      })),
      importantEmails: partial.emails ?? [],
      contacts: partial.contacts ?? [],
      notes: partial.notes ?? '',
      followUpDate: partial.followUpDate ?? '',
      createdAt,
      updatedAt: timestampDaysAgo(partial.updatedDaysAgo ?? 1),
    }
  }

  return [
    make({
      company: 'Meridian Health',
      role: 'Senior React Developer',
      appliedDaysAgo: 34,
      currentStage: 'Offer',
      source: 'Referral',
      location: 'Remote · Europe',
      salary: '€82–90k + bonus',
      jobLink: 'https://example.com/jobs/meridian-senior-react',
      followUpDate: daysAgo(-2),
      updatedDaysAgo: 3,
      history: [
        ['Applied', 34, 'Applied through a former colleague’s referral.'],
        ['Reply Received', 28, 'Recruiter asked for availability.'],
        ['Screening Call', 22, '30 minutes with the talent partner.'],
        ['Interview Scheduled', 16, 'Panel interview scheduled for the following week.'],
        ['Interview Done', 10, 'Completed a system design and a team fit conversation.'],
        ['Offer', 3, 'Verbal offer received. Waiting for the written version.'],
      ],
      notes:
        'Strong team, calm interview process. Negotiate sign-on bonus. Ask about the on-call rotation and the 2027 roadmap.',
      emails: [
        {
          id: uuid(),
          subject: 'Your offer from Meridian Health',
          from: 'talent@meridian.example',
          date: daysAgo(3),
          body:
            'Hi Alex,\n\nWe are delighted to share the written offer. Please review the attached terms and let us know if you have any questions.\n\nBest,\nMeridian Talent',
        },
      ],
      contacts: [
        {
          name: 'Dana Whitfield',
          role: 'Senior Recruiter',
          email: 'dana.whitfield@meridian.example',
        },
        { name: 'Sam Okafor', role: 'Engineering Manager', email: '' },
      ],
    }),
    make({
      company: 'Atlas Systems',
      role: 'Full Stack Engineer',
      appliedDaysAgo: 12,
      currentStage: 'Interview Scheduled',
      source: 'LinkedIn',
      location: 'Hybrid · Berlin',
      salary: '€75–85k',
      jobLink: 'https://example.com/careers/atlas-fullstack',
      followUpDate: todayISO(),
      updatedDaysAgo: 1,
      history: [
        ['Applied', 12, 'Easy apply — tailored cover note.'],
        ['Reply Received', 8, 'Recruiter replied and asked for a short intro call.'],
        ['Screening Call', 5, 'Went well. Team is rebuilding their internal platform.'],
        ['Interview Scheduled', 2, 'Technical interview booked for next Tuesday at 10:00.'],
      ],
      notes:
        'Prepare for: TypeScript fundamentals, React data fetching, and a Node API design exercise. Ask about their design system.',
      emails: [
        {
          id: uuid(),
          subject: 'Interview confirmation — Atlas Systems',
          from: 'people@atlas.example',
          date: daysAgo(2),
          body:
            'Your technical interview is confirmed for Tuesday at 10:00 CET. The session will be 75 minutes and includes a practical discussion of a recent project.',
        },
      ],
      contacts: [
        {
          name: 'Priya Raman',
          role: 'Technical Recruiter',
          email: 'priya.raman@atlas.example',
        },
      ],
    }),
    make({
      company: 'Kite & Co',
      role: 'Frontend Engineer',
      appliedDaysAgo: 21,
      currentStage: 'Interview Done',
      source: 'Company site',
      location: 'Remote',
      salary: '$115–130k',
      jobLink: 'https://example.com/kite/frontend-engineer',
      followUpDate: daysAgo(-3),
      updatedDaysAgo: 4,
      history: [
        ['Applied', 21, ''],
        ['Reply Received', 15, ''],
        ['Interview Scheduled', 9, 'Take-home review with two engineers.'],
        ['Interview Done', 4, 'Finished the final round. Feedback promised this week.'],
      ],
      notes:
        'Sent a thank-you note. They mentioned a decision by Friday. The role leans heavily on accessibility — good fit.',
    }),
    make({
      company: 'Lumen Studio',
      role: 'Product Designer',
      appliedDaysAgo: 6,
      currentStage: 'Reply Received',
      source: 'Referral',
      location: 'On-site · Amsterdam',
      salary: '€65–75k',
      updatedDaysAgo: 2,
      history: [
        ['Applied', 6, ''],
        ['Reply Received', 2, 'Portfolio review requested. Sent three case studies.'],
      ],
      notes: 'Small studio, 12 people. Ask about the split between product and brand work.',
    }),
    make({
      company: 'Northwind Labs',
      role: 'Senior Frontend Engineer',
      appliedDaysAgo: 3,
      currentStage: 'Applied',
      source: 'LinkedIn',
      location: 'Remote · EU',
      salary: '€70–80k',
      jobLink: 'https://example.com/northwind/jobs/senior-frontend',
      followUpDate: todayISO(),
      updatedDaysAgo: 3,
      history: [['Applied', 3, 'Applied with a short note about their developer tooling.']],
      notes: 'Interesting early-stage product. Need to check funding and remote setup.',
    }),
    make({
      company: 'Orbit Finance',
      role: 'Software Engineer',
      appliedDaysAgo: 18,
      currentStage: 'Applied',
      source: 'Job board',
      location: 'Hybrid · London',
      salary: '£70–85k',
      followUpDate: daysAgo(2),
      updatedDaysAgo: 18,
      history: [['Applied', 18, '']],
      notes:
        'No reply yet. Recruiter viewed the profile three days ago. Follow up once, then move on.',
    }),
    make({
      company: 'Brightpath',
      role: 'UI Engineer',
      appliedDaysAgo: 41,
      currentStage: 'Rejected',
      source: 'Company site',
      updatedDaysAgo: 32,
      history: [
        ['Applied', 41, ''],
        ['Reply Received', 36, ''],
        ['Interview Done', 33, ''],
        ['Rejected', 32, 'They went with a candidate who had more design-systems experience.'],
      ],
      notes: 'Good practice round. Ask for feedback if the role reopens.',
    }),
    make({
      company: 'Willow',
      role: 'Design Engineer',
      appliedDaysAgo: 25,
      currentStage: 'Withdrawn',
      source: 'Referral',
      location: 'Remote',
      updatedDaysAgo: 12,
      history: [
        ['Applied', 25, ''],
        ['Reply Received', 20, ''],
        ['Withdrawn', 12, 'Accepted another offer before the next round.'],
      ],
      notes: 'Nice team. Stay in touch for the future.',
    }),
    make({
      company: 'Halcyon',
      role: 'Backend Engineer',
      appliedDaysAgo: 55,
      currentStage: 'Ghosted',
      source: 'Job board',
      updatedDaysAgo: 40,
      history: [
        ['Applied', 55, ''],
        ['Ghosted', 40, 'No reply after two follow-ups.'],
      ],
      notes: 'Not worth chasing further.',
    }),
  ]
}

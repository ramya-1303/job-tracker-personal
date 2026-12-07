import { cn, initials } from '../lib/utils'

const PALETTES = [
  'bg-neutral-100 text-neutral-700 ring-neutral-900/5 dark:bg-neutral-800 dark:text-neutral-200 dark:ring-white/10',
  'bg-neutral-100 text-neutral-700 ring-neutral-900/5 dark:bg-neutral-800 dark:text-neutral-200 dark:ring-white/10',
  'bg-neutral-100 text-neutral-700 ring-neutral-900/5 dark:bg-neutral-800 dark:text-neutral-200 dark:ring-white/10',
  'bg-neutral-100 text-neutral-700 ring-neutral-900/5 dark:bg-neutral-800 dark:text-neutral-200 dark:ring-white/10',
  'bg-neutral-100 text-neutral-700 ring-neutral-900/5 dark:bg-neutral-800 dark:text-neutral-200 dark:ring-white/10',
  'bg-neutral-100 text-neutral-700 ring-neutral-900/5 dark:bg-neutral-800 dark:text-neutral-200 dark:ring-white/10',
]

function paletteFor(value: string): string {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0
  }
  return PALETTES[hash % PALETTES.length]
}

interface CompanyAvatarProps {
  company: string
  size?: 'sm' | 'md'
  className?: string
}

export function CompanyAvatar({ company, size = 'md', className }: CompanyAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-xl font-semibold ring-1 ring-inset',
        size === 'md' ? 'size-10 text-xs' : 'size-8 text-[10px]',
        paletteFor(company),
        className,
      )}
    >
      {initials(company)}
    </span>
  )
}

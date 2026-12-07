export const PREF_KEYS = {
  theme: 'jt.theme',
  view: 'jt.view',
} as const

export function readPref(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writePref(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* Preferences are a nicety; private mode may block storage. */
  }
}

export function readEnumPref<T extends string>(
  key: string,
  allowed: readonly T[],
  fallback: T,
): T {
  const value = readPref(key)
  return value && allowed.includes(value as T) ? (value as T) : fallback
}

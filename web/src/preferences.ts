import { createContext, useContext } from 'react'

export type Preferences = {
  language: 'en'
  clock: '12' | '24'
  time_zone: string | null
  glucose: 'mg/dL' | 'mmol/L'
  weight: 'kg' | 'lb'
  blood_pressure: 'mmHg'
}

export const PreferencesContext = createContext<Preferences | null>(null)
export function usePreferences() {
  const settings = useContext(PreferencesContext)
  if (!settings) throw new Error('Settings have not loaded')
  return settings
}

export function zone(settings: Preferences) {
  return settings.time_zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone
}

export function timestamp(value: string, settings: Preferences, timeOnly = false) {
  return new Date(value).toLocaleString('en-US', {
    dateStyle: timeOnly ? undefined : 'medium', timeStyle: 'short',
    timeZone: zone(settings), hourCycle: settings.clock === '12' ? 'h12' : 'h23',
  })
}

export function wallTime(date: Date, timeZone: string) {
  const formatter = new Intl.DateTimeFormat('en', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  })
  const parts = Object.fromEntries(formatter.formatToParts(date).map(p => [p.type, p.value]))
  return parts.year.padStart(4, '0') + '-' + parts.month + '-' + parts.day + 'T' + parts.hour + ':' + parts.minute
}

// Sample offsets on both sides of a clock change, then round-trip to detect gaps and folds.
export function possibleInstants(local: string, timeZone: string) {
  const wall = Date.parse(local + ':00Z')
  if (!Number.isFinite(wall)) return []
  const candidates = new Set<number>()
  for (const days of [-1, 0, 1]) {
    const probe = wall + days * 86400000
    const offset = Date.parse(wallTime(new Date(probe), timeZone) + ':00Z') - probe
    const candidate = wall - offset
    if (wallTime(new Date(candidate), timeZone) === local) candidates.add(candidate)
  }
  return [...candidates].sort((a,b) => a - b).map(ms => new Date(ms).toISOString())
}

export function dayHeader(value: string, timeZone: string, now = new Date()) {
  const today = wallTime(now, timeZone).slice(0, 10)
  const day = wallTime(new Date(value), timeZone).slice(0, 10)
  if (day === today) return 'Today'
  if (Date.parse(today) - Date.parse(day) === 86400000) return 'Yesterday'
  return new Date(value).toLocaleDateString('en', {
    timeZone, weekday: 'short', month: 'short', day: 'numeric',
    year: today.slice(0, 4) === day.slice(0, 4) ? undefined : 'numeric',
  })
}

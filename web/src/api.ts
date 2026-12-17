export type Metric = 'glucose' | 'weight' | 'blood_pressure'
export type Stats = { mean: string; min: string; max: string }
export type MeasurementData = { metric_type: Metric; unit: string; source: string; value?: string; systolic?: string; diastolic?: string; context?: string | null }
export type SymptomData = { name: string; severity: number; note: string | null }
export type Event = { id: string; observed_at: string; created_at: string } & (
  { event_type: 'measurement'; data: MeasurementData } | { event_type: 'symptom'; data: SymptomData })
export type Summary = { metric_type: Metric; unit: string; count: number; latest: { id: string; observed_at: string; value?: string; systolic?: string; diastolic?: string }; statistics: { value?: Stats; systolic?: Stats; diastolic?: Stats } }
export type DashboardData = { from: string; to: string; measurement_count: number; symptom_count: number; measurements: Summary[]; symptoms: { name: string; count: number; latest: { observed_at: string; severity: number } }[] }

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch('/api/v1' + path, { ...options, cache: 'no-store', headers: { 'Content-Type': 'application/json', ...options.headers } })
  if (!response.ok) throw new Error(response.status === 422 ? 'Please check your entries and try again.' : 'Could not complete the request. Please try again.')
  return response.status === 204 ? undefined as T : response.json()
}
export const metricNames: Record<Metric, string> = { glucose: 'Blood glucose', weight: 'Weight', blood_pressure: 'Blood pressure' }
export const severityNames = ['Minimal', 'Mild', 'Moderate', 'Significant', 'Severe']
export const dateLabel = (date: string) => new Date(date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
export const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
export function localNow() {
  const date = new Date()
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
export function decimalValid(value: string) {
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(value)) return false
  const [whole, fraction = ''] = value.replace(/^[+-]/, '').split('.')
  return whole.replace(/^0+/, '').length <= 12 && fraction.length <= 6
}
// Format decimal strings without binary floating-point rounding or loss of magnitude.
export function displayDecimal(value: string) {
  const negative = value.startsWith('-')
  const [whole, fraction = ''] = value.replace(/^[+-]/, '').split('.')
  let cents = BigInt(whole) * 100n + BigInt((fraction + '00').slice(0, 2))
  if ((fraction[2] || '0') >= '5') cents += 1n
  const tail = (cents % 100n).toString().padStart(2, '0').replace(/0+$/, '')
  return (negative && cents !== 0n ? '-' : '') + (cents / 100n).toString() + (tail ? '.' + tail : '')
}

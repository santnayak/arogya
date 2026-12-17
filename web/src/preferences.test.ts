import { expect, it } from 'vitest'
import { dayHeader, possibleInstants, timestamp, wallTime, type Preferences } from './preferences'

const settings: Preferences = {
  language: 'en', time_zone: 'Asia/Kolkata', clock: '24',
  glucose: 'mg/dL', weight: 'kg', blood_pressure: 'mmHg',
}

it('groups observations by the selected local day and respects clock format', () => {
  const instant = '2026-03-08T19:00:00Z'
  const zone = 'Asia/Kolkata'
  expect(wallTime(new Date(instant), zone)).toBe('2026-03-09T00:30')
  expect(possibleInstants('2026-03-09T00:30', zone)).toEqual(['2026-03-08T19:00:00.000Z'])
  expect(dayHeader(instant, zone, new Date('2026-03-09T08:00:00Z'))).toBe('Today')
  expect(dayHeader(instant, zone, new Date('2026-03-09T19:00:00Z'))).toBe('Yesterday')
  expect(timestamp(instant, settings, true)).toBe('00:30')
  expect(timestamp(instant, { ...settings, clock: '12' }, true)).toMatch(/12:30\sAM/)
})

it('rejects gaps and finds both occurrences of a repeated local time', () => {
  expect(possibleInstants('2026-03-29T02:30', 'Europe/Berlin')).toEqual([])
  expect(possibleInstants('2026-10-25T02:30', 'Europe/Berlin')).toEqual([
    '2026-10-25T00:30:00.000Z', '2026-10-25T01:30:00.000Z',
  ])
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import App from './App'

it('keeps empty summaries and recording navigation usable', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({
      from: '2026-09-29T12:00:00Z', to: '2026-10-06T12:00:00Z',
      measurement_count: 0, symptom_count: 0, measurements: [], symptoms: [],
    }),
  }))
  const user = userEvent.setup()
  render(<App />)
  expect(await screen.findAllByText('No observations in this period')).toHaveLength(3)
  expect(screen.getByRole('button', { name: /Overview/ })).toHaveAttribute('aria-current', 'page')
  await user.click(screen.getByRole('button', { name: 'Record' }))
  expect(screen.getByRole('tab', { name: /Measurement/, selected: true })).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Blood pressure' }))
  expect(screen.getByLabelText('Systolic')).toBeVisible()
  expect(screen.getByLabelText('Diastolic')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  await user.click(screen.getByRole('button', { name: 'Record' }))
  await user.click(screen.getByRole('tab', { name: /Symptom/ }))
  expect(screen.getByLabelText('Symptom Name')).toBeVisible()
  expect(screen.getByRole('group', { name: 'Severity' })).toBeVisible()
})

it('shows full precision on demand and keeps the recording action available on the timeline', async () => {
  const value = '72.456789'
  const from = '2026-09-29T12:00:00Z'
  const to = '2026-10-06T12:00:00Z'
  vi.stubGlobal('fetch', vi.fn(async (url: string) => ({
    ok: true,
    json: async () => url.includes('/timeline') ? { items: [] } : {
      from, to, measurement_count: 1, symptom_count: 0, symptoms: [],
      measurements: [{
        metric_type: 'weight', count: 1, unit: 'kg',
        latest: { value, observed_at: from },
        statistics: { value: { mean: value, min: value, max: value } },
      }],
    },
  })))
  const user = userEvent.setup()
  render(<App />)
  expect(await screen.findAllByText('72.46')).toHaveLength(4)
  await user.click(screen.getByRole('button', { name: /Show exact/ }))
  expect(screen.getAllByText(value)).toHaveLength(4)
  await user.click(screen.getByRole('button', { name: 'Timeline' }))
  expect(await screen.findByText('No entries yet')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Record' }))
  expect(screen.getByRole('dialog')).toBeVisible()
})

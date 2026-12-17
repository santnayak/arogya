import { useState, type FormEvent } from 'react'
import { request } from './api'
import { timestamp, usePreferences, type Preferences } from './preferences'
import ObservationIcon from './ObservationIcon'

type Props = { onSaved: (settings: Preferences) => void; busy: boolean; setBusy: (busy: boolean) => void }

export default function Settings({ onSaved, busy, setBusy }: Props) {
  const current = usePreferences()
  const [draft, setDraft] = useState(current)
  const [error, setError] = useState(false)
  const detected = Intl.DateTimeFormat().resolvedOptions().timeZone
  const zones = new Set(['UTC', ...Intl.supportedValuesOf('timeZone'), detected])
  if (current.time_zone) zones.add(current.time_zone)
  const changed = (Object.keys(current) as (keyof Preferences)[]).some(k => current[k] !== draft[k])

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!changed || busy) return
    setBusy(true)
    setError(false)
    try {
      onSaved(await request<Preferences>('/settings', { method: 'PUT', body: JSON.stringify(draft) }))
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="settings" onSubmit={save}>
      <h1>Settings</h1>
      <p>Saved on your Arogya server and shared across your devices.</p>
      <fieldset disabled={busy}>
        <section className="panel">
          <h2>Language &amp; time</h2>
          <label>Language<select disabled value="en"><option value="en">English</option></select></label>
          <label>Clock format
            <select value={draft.clock} onChange={e => setDraft({ ...draft, clock: e.target.value as Preferences['clock'] })}>
              <option value="12">12-hour (2:30 PM)</option>
              <option value="24">24-hour (14:30)</option>
            </select>
          </label>
          <label>Time zone
            <select value={draft.time_zone ?? ''} onChange={e => setDraft({ ...draft, time_zone: e.target.value || null })}>
              <option value="">Automatic · {detected}</option>
              {[...zones].map(z => <option key={z} value={z}>{z.replaceAll('_', ' ')}</option>)}
            </select>
          </label>
          <p className="preview">Preview · {timestamp(new Date().toISOString(), draft)}</p>
        </section>
        <section className="panel">
          <h2>Measurement units</h2>
          <p>Defaults for new entries only. Existing records keep their original units.</p>
          <label><span><ObservationIcon kind="weight" />Weight</span>
            <select value={draft.weight} onChange={e => setDraft({ ...draft, weight: e.target.value as Preferences['weight'] })}>
              <option value="kg">Kilograms (kg)</option><option value="lb">Pounds (lb)</option>
            </select>
          </label>
          <label><span><ObservationIcon kind="glucose" />Blood glucose</span>
            <select value={draft.glucose} onChange={e => setDraft({ ...draft, glucose: e.target.value as Preferences['glucose'] })}>
              <option>mg/dL</option><option>mmol/L</option>
            </select>
          </label>
          <label><span><ObservationIcon kind="blood_pressure" />Blood pressure</span>
            <select disabled value="mmHg"><option>mmHg</option></select>
          </label>
        </section>
        {error && <p role="alert" className="error">Could not save your settings. Please try again.</p>}
        <div className="form-actions">
          <button type="button" className="button secondary" disabled={!changed}
            onClick={() => { setDraft(current); setError(false) }}>Reset changes</button>
          <button className="button primary" disabled={!changed}>{busy ? 'Saving…' : 'Save settings'}</button>
        </div>
      </fieldset>
    </form>
  )
}

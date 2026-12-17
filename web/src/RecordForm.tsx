import { useRef, useState, type FormEvent } from 'react'
import { decimalValid, localNow, metricNames, request, severityNames, timezone, type Metric } from './api'

export default function RecordForm({ kind, onSaved, onCancel }: { kind: 'measurement' | 'symptom'; onSaved: () => void; onCancel: () => void }) {
  const [metric, setMetric] = useState<Metric>('glucose'), [unit, setUnit] = useState('mg/dL')
  const [value, setValue] = useState(''), [systolic, setSystolic] = useState(''), [diastolic, setDiastolic] = useState('')
  const [context, setContext] = useState(''), [name, setName] = useState(''), [note, setNote] = useState(''), [severity, setSeverity] = useState('3')
  const [observed, setObserved] = useState(localNow), [busy, setBusy] = useState(false), [error, setError] = useState('')
  const locked = useRef(false)
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (locked.current) return
    setError('')
    const date = new Date(observed)
    if (!observed || Number.isNaN(date.getTime())) { setError('Enter a valid observation time.'); return }
    let payload: Record<string, unknown> = { observed_at: date.toISOString() }
    if (kind === 'symptom') {
      if (!name.trim()) { setError('Enter a symptom name.'); return }
      payload = { ...payload, name, severity: Number(severity), note: note || null }
    } else {
      if (!(metric === 'blood_pressure' ? decimalValid(systolic) && decimalValid(diastolic) : decimalValid(value))) { setError('Use decimal values with up to 12 integer digits and 6 decimal places.'); return }
      payload = { ...payload, metric_type: metric, unit, ...(metric === 'blood_pressure' ? { systolic, diastolic } : { value }), ...(metric === 'glucose' ? { context: context || null } : {}) }
    }
    locked.current = true; setBusy(true)
    try { await request('/' + (kind === 'measurement' ? 'measurements' : 'symptoms'), { method: 'POST', body: JSON.stringify(payload) }); onSaved() }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not save. Please try again.') }
    finally { locked.current = false; setBusy(false) }
  }
  return <section className="form-layout"><form className="panel record-form" onSubmit={submit}>
    <h2>{kind === 'measurement' ? 'Measurement details' : 'Symptom details'}</h2><p className="form-intro">An observation, exactly as you recorded it.</p>
    <fieldset disabled={busy}>
    {kind === 'measurement' ? <>
      <label>Measurement type<select value={metric} onChange={e => { const next = e.target.value as Metric; setMetric(next); setUnit(next === 'glucose' ? 'mg/dL' : next === 'weight' ? 'kg' : 'mmHg'); setValue(''); setSystolic(''); setDiastolic('') }}>{Object.entries(metricNames).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <div className="form-row">{metric === 'blood_pressure' ? <><label>Systolic<input required inputMode="decimal" value={systolic} onChange={e => setSystolic(e.target.value)} placeholder="120" /></label><label>Diastolic<input required inputMode="decimal" value={diastolic} onChange={e => setDiastolic(e.target.value)} placeholder="80" /></label></> : <label>Value<input required inputMode="decimal" value={value} onChange={e => setValue(e.target.value)} placeholder={metric === 'glucose' ? '100.25' : '70.5'} /></label>}
      <label>Unit<select value={unit} onChange={e => setUnit(e.target.value)}>{(metric === 'glucose' ? ['mg/dL', 'mmol/L'] : metric === 'weight' ? ['kg', 'lb'] : ['mmHg']).map(u => <option key={u}>{u}</option>)}</select></label></div>
      {metric === 'glucose' && <label>Context <span className="optional">optional</span><select value={context} onChange={e => setContext(e.target.value)}><option value="">Not specified</option>{['fasting', 'before_meal', 'after_meal', 'random'].map(c => <option key={c} value={c}>{c.replaceAll('_', ' ')}</option>)}</select></label>}
    </> : <>
      <label>Symptom name<input required maxLength={200} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. tiredness" /></label>
      <label>Severity<select value={severity} onChange={e => setSeverity(e.target.value)}>{severityNames.map((s, i) => <option value={i + 1} key={s}>{i + 1} — {s}</option>)}</select></label>
      <label>Note <span className="optional">optional</span><textarea maxLength={2000} rows={3} value={note} onChange={e => setNote(e.target.value)} placeholder="Anything you’d like to remember." /></label>
    </>}
    <label>Observed at<input type="datetime-local" required value={observed} onChange={e => setObserved(e.target.value)} /></label><p className="field-help">Your local time · {timezone}</p>
    </fieldset>
    {error && <p className="error-message" role="alert">{error}</p>}
    <div className="form-actions"><button type="button" className="button secondary" disabled={busy} onClick={onCancel}>Cancel</button><button className="button primary" disabled={busy}>{busy ? 'Saving…' : 'Save observation'}</button></div>
  </form><aside className="form-aside"><span className="metric-icon" aria-hidden>✧</span><h3>Keep the original picture.</h3><p>Values and units are preserved as entered. Your observation time stays separate from the time you save it.</p><p>These records describe what you observed. They are not a medical interpretation.</p></aside></section>
}

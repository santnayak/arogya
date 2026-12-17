import ObservationIcon from './ObservationIcon'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { decimalValid, localNow, metricNames, request, severityNames, timezone, type Metric } from './api'

interface QuickAddModalProps {
  isOpen: boolean
  onClose: () => void
  onSaved: (message: string) => void
  defaultKind?: 'measurement' | 'symptom'
}

const COMMON_SYMPTOMS = ['Headache', 'Fatigue', 'Nausea', 'Back pain', 'Dizziness', 'Insomnia']

export default function QuickAddModal({ isOpen, onClose, onSaved, defaultKind = 'measurement' }: QuickAddModalProps) {
  const [kind, setKind] = useState<'measurement' | 'symptom'>(defaultKind)
  const [metric, setMetric] = useState<Metric>('glucose')
  const [unit, setUnit] = useState('mg/dL')
  const [value, setValue] = useState('')
  const [systolic, setSystolic] = useState('')
  const [diastolic, setDiastolic] = useState('')
  const [context, setContext] = useState('')
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [severity, setSeverity] = useState(3)
  const [observed, setObserved] = useState(localNow)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    setKind(defaultKind)
  }, [defaultKind, isOpen])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen) {
      setError('')
      setObserved(localNow())
      if (!dialog.open) {
        dialog.showModal()
      }
    } else {
      if (dialog.open) {
        dialog.close()
      }
    }
  }, [isOpen])

  function handleMetricChange(next: Metric) {
    setMetric(next)
    setUnit(next === 'glucose' ? 'mg/dL' : next === 'weight' ? 'kg' : 'mmHg')
    setValue('')
    setSystolic('')
    setDiastolic('')
    setContext('')
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')

    const date = new Date(observed)
    if (!observed || Number.isNaN(date.getTime())) {
      setError('Enter a valid observation time.')
      return
    }

    let payload: Record<string, unknown> = { observed_at: date.toISOString() }

    if (kind === 'symptom') {
      if (!name.trim()) {
        setError('Enter a symptom name.')
        return
      }
      payload = { ...payload, name: name.trim(), severity, note: note.trim() || null }
    } else {
      if (metric === 'blood_pressure') {
        if (!decimalValid(systolic) || !decimalValid(diastolic)) {
          setError('Systolic and diastolic must be valid decimal values.')
          return
        }
        payload = { ...payload, metric_type: metric, unit, systolic, diastolic }
      } else {
        if (!decimalValid(value)) {
          setError('Value must be a valid decimal string (up to 12 integer and 6 fractional digits).')
          return
        }
        payload = {
          ...payload,
          metric_type: metric,
          unit,
          value,
          ...(metric === 'glucose' ? { context: context || null } : {}),
        }
      }
    }

    setBusy(true)
    try {
      await request('/' + (kind === 'measurement' ? 'measurements' : 'symptoms'), {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      onSaved(kind === 'measurement' ? `${metricNames[metric]} observation recorded.` : `Symptom "${name}" recorded.`)
      onClose()
      // Reset form fields
      setValue('')
      setSystolic('')
      setDiastolic('')
      setName('')
      setNote('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save observation. Please check your entries.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="quick-add-dialog"
      onCancel={(e) => {
        if (busy) e.preventDefault()
        else onClose()
      }}
      aria-labelledby="modal-title"
    >
      <div className="quick-add-header">
        <div>
          <h2 id="modal-title">New entry</h2>
        </div>
        <button
          type="button"
          className="modal-close-btn"
          aria-label="Close dialog"
          disabled={busy}
          onClick={onClose}
        >
          ✕
        </button>
      </div>

      <div className="modal-tab-switch" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={kind === 'measurement'}
          className={kind === 'measurement' ? 'active' : ''}
          onClick={() => { setKind('measurement'); setError('') }}
        >
          <ObservationIcon kind={metric} /> Measurement
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={kind === 'symptom'}
          className={kind === 'symptom' ? 'active' : ''}
          onClick={() => { setKind('symptom'); setError('') }}
        >
          <ObservationIcon kind="symptom" /> Symptom
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <fieldset disabled={busy} className="modal-fieldset">
          {kind === 'measurement' ? (
            <>
              <div className="metric-selector">
                {(['glucose', 'weight', 'blood_pressure'] as Metric[]).map((m) => (
                  <button
                    key={m} aria-pressed={metric === m}
                    type="button"
                    className={`metric-choice-pill ${metric === m ? 'active' : ''}`}
                    onClick={() => handleMetricChange(m)}
                  >
                    <ObservationIcon kind={m} />
                    {metricNames[m]}
                  </button>
                ))}
              </div>

              {metric === 'blood_pressure' ? (
                <div className="form-row">
                  <label>
                    Systolic
                    <input
                      required
                      inputMode="decimal"
                      value={systolic}
                      onChange={(e) => setSystolic(e.target.value)}
                      placeholder="120"
                      autoFocus
                    />
                  </label>
                  <label>
                    Diastolic
                    <input
                      required
                      inputMode="decimal"
                      value={diastolic}
                      onChange={(e) => setDiastolic(e.target.value)}
                      placeholder="80"
                    />
                  </label>
                  <label>
                    Unit
                    <input readOnly value="mmHg" className="readonly-input" />
                  </label>
                </div>
              ) : (
                <div className="form-row">
                  <label style={{ flex: 2 }}>
                    Value
                    <input
                      required
                      inputMode="decimal"
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                      placeholder={metric === 'glucose' ? '100.25' : '72.5'}
                      autoFocus
                    />
                  </label>
                  <label style={{ flex: 1 }}>
                    Unit
                    <select value={unit} onChange={(e) => setUnit(e.target.value)}>
                      {(metric === 'glucose' ? ['mg/dL', 'mmol/L'] : ['kg', 'lb']).map((u) => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </label>
                </div>
              )}

              {metric === 'glucose' && (
                <div className="context-selection">
                  <span className="field-sublabel">Context (Optional):</span>
                  <div className="context-chips">
                    {[
                      { key: '', label: 'None' },
                      { key: 'fasting', label: 'Fasting' },
                      { key: 'before_meal', label: 'Before Meal' },
                      { key: 'after_meal', label: 'After Meal' },
                      { key: 'random', label: 'Random' },
                    ].map((c) => (
                      <button
                        key={c.key}
                        type="button"
                        className={`chip ${context === c.key ? 'active' : ''}`}
                        onClick={() => setContext(c.key)}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <label>
                Symptom Name
                <input
                  required
                  maxLength={200}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Headache, Mild nausea"
                  autoFocus
                />
              </label>

              <div className="quick-chip-row">
                {COMMON_SYMPTOMS.map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    className="quick-sym-chip"
                    onClick={() => setName(sym)}
                  >
                    + {sym}
                  </button>
                ))}
              </div>

              <div className="severity-section">
                <span className="field-sublabel">
                  Severity: <strong>{severity}/5</strong> — {severityNames[severity - 1]}
                </span>
                <div className="severity-buttons" role="group" aria-label="Severity">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      key={lvl} aria-pressed={severity === lvl}
                      type="button"
                      className={`severity-level-btn lvl-${lvl} ${severity === lvl ? 'active' : ''}`}
                      onClick={() => setSeverity(lvl)}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <label>
                Notes <span className="optional">(optional)</span>
                <textarea
                  rows={2}
                  maxLength={2000}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Additional context, triggers, or interventions"
                />
              </label>
            </>
          )}

          <label className="time-field">
            Observed At
            <input
              type="datetime-local"
              required
              value={observed}
              onChange={(e) => setObserved(e.target.value)}
            />
          </label>
          <p className="field-help">Timezone: {timezone}</p>
        </fieldset>

        {error && <p className="error-message" role="alert">{error}</p>}

        <div className="modal-actions">
          <button type="button" className="button secondary" disabled={busy} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button primary" disabled={busy}>
            {busy ? 'Saving…' : 'Record Observation'}
          </button>
        </div>
      </form>
    </dialog>
  )
}

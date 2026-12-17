import { timestamp, usePreferences, zone } from './preferences'
import ObservationIcon from './ObservationIcon'
import { useEffect, useRef, useState } from 'react'
import {
  request,
  metricNames,
  severityNames,
  displayDecimal,
  type DashboardData,
  type Metric,
  type Summary,
} from './api'

function MetricCard({ group, metric }: { group?: Summary; metric: Metric }) {
  const settings = usePreferences()
  const [exact, setExact] = useState(false)
  const format = (value: string) => exact ? value : displayDecimal(value)
  const metricValue = (key: 'latest' | 'mean' | 'min' | 'max') => {
    if (!group) return
    const { latest, statistics } = group
    if (metric === 'blood_pressure') {
      const high = key === 'latest' ? latest.systolic! : statistics.systolic![key]
      const low = key === 'latest' ? latest.diastolic! : statistics.diastolic![key]
      return format(high) + ' / ' + format(low)
    }
    return format(key === 'latest' ? latest.value! : statistics.value![key])
  }

  return (
    <article className={`metric-card ${metric}`}>
      <div className="card-top">
        <ObservationIcon kind={metric} />
        <div>
          <h2>{metricNames[metric]}</h2>
          <p>{metric === 'glucose' ? 'All contexts' : metric === 'weight' ? 'Body weight' : 'Systolic / diastolic'}</p>
        </div>
      </div>
      {group ? (
        <>
          <div className="reading">{metricValue('latest')} <small>{group.unit}</small></div>
          <p>Latest · {timestamp(group.latest.observed_at, settings)}</p>
          <dl>
            <div><dt>Average</dt><dd>{metricValue('mean')}</dd></div>
            <div><dt>Lowest</dt><dd>{metricValue('min')}</dd></div>
            <div><dt>Highest</dt><dd>{metricValue('max')}</dd></div>
          </dl>
          <div className="precision">
            <span>{group.count} logged</span>
            <button aria-pressed={exact} onClick={() => setExact(!exact)}>
              {exact ? 'Full precision · Round' : 'Rounded · Show exact'}
            </button>
          </div>
        </>
      ) : <p className="no-data">No observations in this period</p>}
    </article>
  )
}

export default function Dashboard({ refreshSignal = 0 }: { refreshSignal?: number }) {
  const settings = usePreferences()
  const timezone = zone(settings)
  const [days, setDays] = useState(7)
  const [revision, setRevision] = useState(0)
  const [data, setData] = useState<DashboardData>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const sequence = useRef(0)

  useEffect(() => {
    const ticket = ++sequence.current
    const controller = new AbortController()
    const end = new Date()
    const start = new Date(end.getTime() - days * 86400000)

    setLoading(true)
    setError('')
    setData(undefined)

    request<DashboardData>(
      '/dashboard?' + new URLSearchParams({ from: start.toISOString(), to: end.toISOString() }),
      { signal: controller.signal }
    )
      .then((value) => {
        if (ticket === sequence.current) setData(value)
      })
      .catch(() => {
        if (!controller.signal.aborted && ticket === sequence.current) {
          setError('Could not load overview statistics. Please check your connection and try again.')
        }
      })
      .finally(() => {
        if (ticket === sequence.current && !controller.signal.aborted) setLoading(false)
      })

    return () => {
      controller.abort()
      sequence.current++
    }
  }, [days, revision, refreshSignal])

  return (
    <section aria-label="Health dashboard">
      <div className="section-toolbar">
        <div>
          <h1>Health overview</h1>
          <p>{new Date().toLocaleDateString('en', { timeZone: timezone, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>
        <div className="range-controls">
          <div className="segmented" aria-label="Time range">
            {[7, 30].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={days === n}
                onClick={() => setDays(n)}
              >
                Last {n} days
              </button>
            ))}
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Refresh dashboard"
            onClick={() => setRevision((r) => r + 1)}
            title="Refresh data"
          >
            ↻
          </button>
        </div>
      </div>

      {loading && <div className="state-panel" role="status">Loading observations…</div>}
      {error && (
        <div className="state-panel error" role="alert">
          {error} <button type="button" className="button secondary" onClick={() => setRevision((r) => r + 1)}>Retry</button>
        </div>
      )}

      {data && (
        <>
          <div className="summary">
            <h2>Last {days} days</h2>
            <div className="counts">
              <div><strong>{data.measurement_count}</strong> Measurements</div>
              <div><strong>{data.symptom_count}</strong> Symptoms logged</div>
            </div>
            <p>{timestamp(data.from, settings)} – {timestamp(data.to, settings)} · {timezone}</p>
          </div>
          {data.measurement_count + data.symptom_count === 0 &&
            <p className="guide">Select <strong>+ Record</strong> to add a measurement or symptom.</p>}

          <div className="metric-grid">
            {(['glucose', 'weight', 'blood_pressure'] as Metric[]).flatMap((metric) => {
              const groups = data.measurements.filter((g) => g.metric_type === metric)
              return groups.length
                ? groups.map((g) => <MetricCard key={metric + g.unit} group={g} metric={metric} />)
                : [<MetricCard key={metric} metric={metric} />]
            })}
          </div>

          <div className="lower-grid">
            <section className="panel symptoms-panel">
              <div className="panel-heading">
                <div>
                  <h2 className="card-top"><ObservationIcon kind="symptom" /> Symptoms</h2>
                </div>
                <span className="count-pill">{data.symptom_count} recorded</span>
              </div>

              {data.symptoms.length ? (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Symptom</th>
                        <th>Frequency</th>
                        <th>Latest Severity</th>
                        <th>Last Observed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.symptoms.map((s) => (
                        <tr key={s.name}>
                          <td className="symptom-name">
                            <strong>{s.name}</strong>
                          </td>
                          <td>
                            <span className="frequency-badge">{s.count}×</span>
                          </td>
                          <td>
                            <span className={`severity-tag sev-${s.latest.severity}`}>
                              Level {s.latest.severity} · {severityNames[s.latest.severity - 1]}
                            </span>
                          </td>
                          <td>{timestamp(s.latest.observed_at, settings)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>No symptoms recorded in the last {days} days.</p>
              )}
            </section>
          </div>
        </>
      )}
    </section>
  )
}

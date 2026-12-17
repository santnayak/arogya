import { useEffect, useRef, useState } from 'react'
import {
  request,
  dateLabel,
  metricNames,
  severityNames,
  timezone,
  displayDecimal,
  type DashboardData,
  type Metric,
  type Summary,
} from './api'

function MetricIcon({ metric }: { metric: Metric }) {
  if (metric === 'glucose') {
    return (
      <svg className="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
      </svg>
    )
  }
  if (metric === 'weight') {
    return (
      <svg className="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="5"/>
        <path d="M7 9q5-5 10 0M12 12l2-4"/>
      </svg>
    )
  }
  return (
    <svg className="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      <path d="M3.22 12H9.5l1.5-3 2 6 1.5-3h4.78" />
    </svg>
  )
}

function MetricCard({ group, metric }: { group?: Summary; metric: Metric }) {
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
        <span className="metric-icon" aria-hidden><MetricIcon metric={metric} /></span>
        <div>
          <h2>{metricNames[metric]}</h2>
          <p>{metric === 'glucose' ? 'All contexts' : metric === 'weight' ? 'Body weight' : 'Systolic / diastolic'}</p>
        </div>
      </div>
      {group ? (
        <>
          <div className="reading">{metricValue('latest')} <small>{group.unit}</small></div>
          <p>Latest · {dateLabel(group.latest.observed_at)}</p>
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
          <p>{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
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
            <p>{dateLabel(data.from)} – {dateLabel(data.to)} · {timezone}</p>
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
                  <h2>Symptoms</h2>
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
                          <td>{dateLabel(s.latest.observed_at)}</td>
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

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  request,
  dateLabel,
  displayDecimal,
  metricNames,
  severityNames,
  type Event,
} from './api'

interface TimelineProps {
  refreshSignal?: number
}

type CategoryFilter = 'all' | 'measurement' | 'symptom'

function getDayHeader(dateString: string): string {
  const d = new Date(dateString)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)

  if (d.toDateString() === today.toDateString()) return 'Today'
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: d.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
  })
}

export default function Timeline({ refreshSignal = 0 }: TimelineProps) {
  const [items, setItems] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [more, setMore] = useState(false)
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const [target, setTarget] = useState<Event>()
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const sequence = useRef(0)
  const locked = useRef(false)
  const dialog = useRef<HTMLDialogElement>(null)

  async function load(offset: number) {
    const ticket = ++sequence.current
    setLoading(true)
    setError('')
    try {
      const page = await request<{ items: Event[] }>(`/timeline?limit=50&offset=${offset}`)
      if (ticket !== sequence.current) return
      setItems((previous) =>
        offset === 0
          ? page.items
          : [...previous, ...page.items.filter((i) => !previous.some((p) => p.id === i.id && p.event_type === i.event_type))]
      )
      setMore(page.items.length === 50)
    } catch {
      if (ticket === sequence.current) setError('Could not load your timeline. Please try again.')
    } finally {
      if (ticket === sequence.current) setLoading(false)
    }
  }

  useEffect(() => {
    void load(0)
    return () => {
      sequence.current++
    }
  }, [refreshSignal])

  useEffect(() => {
    if (target) dialog.current?.showModal()
  }, [target])

  async function remove() {
    if (!target || locked.current) return
    locked.current = true
    setDeleting(true)
    setDeleteError('')
    try {
      await request(`/${target.event_type === 'measurement' ? 'measurements' : 'symptoms'}/${target.id}`, {
        method: 'DELETE',
      })
      dialog.current?.close()
      setTarget(undefined)
      await load(0)
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Could not delete the observation.')
    } finally {
      locked.current = false
      setDeleting(false)
    }
  }

  // Filter items by category and search query
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (category !== 'all' && item.event_type !== category) return false
      if (!searchQuery.trim()) return true

      const query = searchQuery.toLowerCase()
      if (item.event_type === 'measurement') {
        const name = metricNames[item.data.metric_type]?.toLowerCase() || ''
        const ctx = item.data.context?.toLowerCase() || ''
        const val = item.data.value || ''
        return name.includes(query) || ctx.includes(query) || val.includes(query)
      } else {
        const name = item.data.name.toLowerCase()
        const note = item.data.note?.toLowerCase() || ''
        return name.includes(query) || note.includes(query)
      }
    })
  }, [items, category, searchQuery])

  // Group items by day
  const groupedItems = useMemo(() => {
    const groups: { day: string; events: Event[] }[] = []
    let currentDay = ''
    let currentList: Event[] = []

    for (const item of filteredItems) {
      const day = getDayHeader(item.observed_at)
      if (day !== currentDay) {
        if (currentList.length > 0) {
          groups.push({ day: currentDay, events: currentList })
        }
        currentDay = day
        currentList = [item]
      } else {
        currentList.push(item)
      }
    }
    if (currentList.length > 0) {
      groups.push({ day: currentDay, events: currentList })
    }
    return groups
  }, [filteredItems])

  return (
    <section className="panel timeline-panel" aria-label="Health timeline">
      <div className="timeline-toolbar">
        <div>
          <h1>Timeline</h1>
          <p>Your measurements and symptoms, newest first.</p>
        </div>

        <div className="timeline-actions">
          <div className="search-box">
            <span className="search-icon" aria-hidden>🔍</span>
            <input
              type="search"
              placeholder="Filter entries…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Filter timeline events"
            />
            {searchQuery && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => setSearchQuery('')}
                aria-label="Clear filter"
              >
                ✕
              </button>
            )}
          </div>
          <button
            type="button"
            className="button secondary refresh-btn"
            disabled={loading}
            onClick={() => void load(0)}
            title="Refresh timeline"
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      <div className="timeline-filter-chips">
        <button
          type="button"
          className={`filter-chip ${category === 'all' ? 'active' : ''}`}
          onClick={() => setCategory('all')}
        >
          All Events ({items.length})
        </button>
        <button
          type="button"
          className={`filter-chip ${category === 'measurement' ? 'active' : ''}`}
          onClick={() => setCategory('measurement')}
        >
          Measurements ({items.filter((i) => i.event_type === 'measurement').length})
        </button>
        <button
          type="button"
          className={`filter-chip ${category === 'symptom' ? 'active' : ''}`}
          onClick={() => setCategory('symptom')}
        >
          Symptoms ({items.filter((i) => i.event_type === 'symptom').length})
        </button>
      </div>

      {groupedItems.map((group) => (
        <div key={group.day} className="timeline-day-group">
          <div className="day-header-sticky">
            <span className="day-title">{group.day}</span>
            <span className="day-count">{group.events.length} event{group.events.length !== 1 ? 's' : ''}</span>
          </div>

          {group.events.map((item) => (
            <article className={`timeline-entry ${item.event_type}`} key={item.event_type + item.id}>
              <span className={`timeline-dot ${item.event_type}`} aria-hidden>
                {item.event_type === 'measurement' ? (
                  item.data.metric_type === 'glucose' ? '💧' : item.data.metric_type === 'blood_pressure' ? '💓' : '⚖️'
                ) : (
                  '⚠️'
                )}
              </span>

              <div className="entry-main">
                <div className="entry-header-row">
                  <time dateTime={item.observed_at}>
                    {new Date(item.observed_at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                  </time>
                  <span className={`entry-type-pill ${item.event_type}`}>
                    {item.event_type === 'measurement' ? 'Vital Metric' : 'Symptom'}
                  </span>
                </div>

                <h3>
                  {item.event_type === 'measurement'
                    ? metricNames[item.data.metric_type]
                    : item.data.name}
                </h3>

                {item.event_type === 'measurement' ? (
                  <>
                    <p className="entry-value">
                      {item.data.metric_type === 'blood_pressure'
                        ? `${displayDecimal(item.data.systolic!)} / ${displayDecimal(item.data.diastolic!)}`
                        : displayDecimal(item.data.value!)}{' '}
                      <small>{item.data.unit}</small>
                    </p>
                    <p className="entry-meta">
                      Manual observation
                      {item.data.context ? (
                        <span className="context-tag"> · {item.data.context.replaceAll('_', ' ')}</span>
                      ) : null}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="entry-value">
                      <span className={`severity-tag sev-${item.data.severity}`}>
                        Severity {item.data.severity}/5 · {severityNames[item.data.severity - 1]}
                      </span>
                    </p>
                    {item.data.note !== null && <p className="entry-note">“{item.data.note}”</p>}
                  </>
                )}
              </div>

              <button
                type="button"
                className="delete-button"
                aria-label={`Delete ${item.event_type === 'measurement' ? metricNames[item.data.metric_type] : item.data.name} observation`}
                onClick={() => {
                  setDeleteError('')
                  setTarget(item)
                }}
                title="Delete this observation"
              >
                🗑
              </button>
            </article>
          ))}
        </div>
      ))}

      {loading && <p className="state-panel" role="status">Loading observations…</p>}
      {error && (
        <p className="state-panel error" role="alert">
          {error}{' '}
          <button type="button" className="button secondary" onClick={() => void load(items.length)}>
            Retry
          </button>
        </p>
      )}

      {!loading && !error && !items.length && (
        <div className="state-panel empty-timeline">
          <span className="empty-symbol" aria-hidden>◈</span>
          <h3>No entries yet</h3>
          <p>
            Select Record to add your first measurement or symptom.
          </p>
        </div>
      )}

      {!loading && !error && items.length > 0 && filteredItems.length === 0 && (
        <div className="state-panel">
          <p>No observations match "{searchQuery}" in this category.</p>
          <button type="button" className="button secondary" onClick={() => { setSearchQuery(''); setCategory('all') }}>
            Reset Filters
          </button>
        </div>
      )}

      {more && !loading && !error && (
        <button
          type="button"
          className="button secondary load-more"
          onClick={() => void load(items.length)}
        >
          Load older observations
        </button>
      )}

      {target && (
        <dialog
          ref={dialog}
          onCancel={(e) => {
            if (deleting) e.preventDefault()
            else setTarget(undefined)
          }}
          onClose={() => {
            if (!deleting) setTarget(undefined)
          }}
          aria-labelledby="delete-title"
          className="delete-confirm-dialog"
        >
          <h2 id="delete-title">Delete Observation?</h2>
          <p>
            This permanently deletes this{' '}
            <strong>
              {target.event_type === 'measurement'
                ? metricNames[target.data.metric_type]
                : target.data.name}
            </strong>{' '}
            record from your health history.<br />
            This action cannot be undone.
          </p>
          {deleteError && (
            <p role="alert" className="error-message">
              {deleteError}
            </p>
          )}
          <div className="form-actions">
            <button
              type="button"
              className="button secondary"
              disabled={deleting}
              onClick={() => {
                dialog.current?.close()
                setTarget(undefined)
              }}
            >
              Keep Record
            </button>
            <button
              type="button"
              className="button danger"
              disabled={deleting}
              onClick={() => void remove()}
            >
              {deleting ? 'Deleting…' : 'Delete Permanently'}
            </button>
          </div>
        </dialog>
      )}
    </section>
  )
}

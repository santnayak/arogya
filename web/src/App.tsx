import Settings from './Settings'
import { PreferencesContext, type Preferences } from './preferences'
import { request } from './api'
import { useEffect, useState } from 'react'
import Dashboard from './Dashboard'
import Timeline from './Timeline'
import QuickAddModal from './QuickAddModal'

type View = 'dashboard' | 'timeline' | 'settings'

export default function App() {
  const [view, setView] = useState<View>('dashboard')
  const [toast, setToast] = useState<string | null>(null)
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [refreshSignal, setRefreshSignal] = useState(0)

  const [preferences, setPreferences] = useState<Preferences>()
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    request<Preferences>('/settings', { signal: controller.signal })
      .then(data => { if (!controller.signal.aborted) setPreferences(data) })
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [attempt])

  if (!preferences) return (
    <main className="state-panel">
      {failed ? <div role="alert">Could not load settings. <button className="button secondary"
        onClick={() => { setFailed(false); setAttempt(n => n + 1) }}>Retry</button></div>
        : <p role="status">Loading settings…</p>}
    </main>
  )

  const showToast = (message: string) => {
    setToast(message)
    setTimeout(() => {
      setToast((current) => (current === message ? null : current))
    }, 3500)
  }

  const handleQuickAddSaved = (message: string) => {
    showToast(message)
    setRefreshSignal((s) => s + 1)
  }

  return (
    <PreferencesContext.Provider value={preferences}>
      <header className="masthead">
        <div className="bar">
          <div className="brand">
            <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
              <rect width="36" height="36" rx="12" fill="currentColor" />
              <path d="M7 18Q7 6 18 13Q29 6 29 18Q29 23 18 29Q7 23 7 18Z" fill="white"/>
              <path d="M7 19H14L17 15L20 22L22 19H29" stroke="currentColor" strokeWidth="2" fill="none"/>
            </svg>
            arogya
          </div>
          <nav aria-label="Main navigation">
            <button disabled={saving} aria-current={view === 'dashboard' ? 'page' : undefined} onClick={() => setView('dashboard')}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>
              Overview
            </button>
            <button disabled={saving} className="button primary record" onClick={() => setQuickAddOpen(true)}>
              <span aria-hidden="true">+</span> Record
            </button>
            <button disabled={saving} aria-current={view === 'timeline' ? 'page' : undefined} onClick={() => setView('timeline')}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></svg>
              Timeline
            </button>
            <button disabled={saving} aria-current={view === 'settings' ? 'page' : undefined} onClick={() => setView('settings')}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 7h3m4 0h11M3 17h11m4 0h3"/><circle cx="8" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>
              </svg>
              Settings
            </button>
          </nav>
          <span className="private">Self-hosted</span>
        </div>
      </header>
      <main>
        {view === 'dashboard' && <Dashboard refreshSignal={refreshSignal} />}
        {view === 'timeline' && <Timeline refreshSignal={refreshSignal} />}
        {view === 'settings' && <Settings busy={saving} setBusy={setSaving} onSaved={next => {
          setPreferences(next)
          showToast('Settings saved.')
        }} />}
      </main>

      {quickAddOpen && <QuickAddModal
        onClose={() => setQuickAddOpen(false)}
        onSaved={handleQuickAddSaved}
      />}

      {toast && (
        <div className="toast-notification" role="status">
          <span className="toast-icon">✓</span>
          <span>{toast}</span>
        </div>
      )}
    </PreferencesContext.Provider>
  )
}

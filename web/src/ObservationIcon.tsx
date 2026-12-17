import type { Metric } from './api'

const symbols = {
  glucose: (
    <>
      <rect x="5" y="2" width="14" height="16" rx="4" />
      <rect x="8" y="5" width="8" height="5" rx="1" />
      <circle cx="12" cy="14" r="1" />
      <path d="M10 18v4h4v-4" />
    </>
  ),
  weight: (
    <>
      <rect x="2.5" y="3" width="19" height="18" rx="4" />
      <path d="M6 8q6-5 12 0l-2 4H8zM12 12l2-4M7 16v2m10-2v2" />
    </>
  ),
  blood_pressure: (
    <>
      <rect x="2" y="5" width="10" height="13" rx="2" />
      <path d="M6 5v13m2 0v1a5 3 0 0 0 10 0v-7" />
      <circle cx="18" cy="7" r="4.5" />
      <path d="M18 7l1.5-1.5" />
    </>
  ),
  symptom: (
    <>
      <path d="M9 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3" />
      <rect x="9" y="2" width="6" height="5" rx="1.5" />
      <path d="M9 14h6m-3-3v6" />
    </>
  ),
}

export default function ObservationIcon({ kind }: { kind: Metric | 'symptom' }) {
  return (
    <svg className={`observation-icon ${kind}`} aria-hidden="true" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {symbols[kind]}
    </svg>
  )
}

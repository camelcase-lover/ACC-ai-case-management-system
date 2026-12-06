import { useEffect, useRef } from 'react'
const STEPS = [
  { key: 'complainant', label: 'complainant' },
  { key: 'advocate', label: 'advocateIncident' },
  { key: 'evidence', label: 'evidence' },
  { key: 'review', label: 'review' },
]

export default function StepSheet({ open, onClose, currentStep, strings, onSelectStep }) {
  const sheetRef = useRef(null)

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKey)
    }
  }, [open, onClose])

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose()
  }

  if (!open) return null

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-on-background/50"
        onClick={handleBackdropClick}
      />
      <div ref={sheetRef} role="dialog" aria-modal="true" aria-labelledby="step-sheet-title" className="fixed bottom-0 left-0 right-0 z-50 max-h-[80vh] overflow-y-auto bg-surface text-on-surface border-t border-border w-full flex flex-col rounded-t-lg">
        <header className="px-md py-sm border-b border-divider flex items-center justify-between">
          <h2 id="step-sheet-title" className="font-title text-title-md text-on-surface">{strings.complaintSteps || 'Complaint Steps'}</h2>
          <button
            type="button"
            aria-label="Close steps"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] bg-surface text-on-surface border border-border rounded-sm inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-background focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>
        <nav aria-label="Complaint steps" className="flex flex-col divide-y divide-divider px-md pb-md">
          {STEPS.map((step, idx) => {
            const n = idx + 1
            const done = n < currentStep
            const current = n === currentStep
            const upcoming = n > currentStep
            return (
              <button
                key={step.key}
                type="button"
                disabled={upcoming}
                onClick={() => {
                  onSelectStep?.(n)
                  onClose()
                }}
                className={`min-h-[56px] w-full py-sm flex items-center justify-between gap-sm text-left cursor-pointer transition-colors duration-state-change ease-state-change ${
                  done
                    ? 'text-on-surface hover:bg-background'
                    : current
                      ? 'bg-background px-sm rounded-sm'
                      : 'text-muted cursor-not-allowed hover:bg-background'
                }`}
              >
                <div className="flex items-center gap-md">
                  <span className={`font-mono text-mono-md tabular-nums ${done ? 'text-primary' : current ? 'text-on-background' : 'text-muted'}`}>
                    {String(n).padStart(2, '0')}
                  </span>
                  <span className={`font-body text-body-lg ${done ? 'text-on-surface' : current ? 'text-on-background' : 'text-muted'}`}>
                    {strings[step.label]}
                  </span>
                </div>
                {done && (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true" className="material-symbols-outlined text-[20px] text-primary">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                )}
                {current && (
                  <span className="font-label text-label-sm uppercase bg-primary text-on-primary px-sm py-xs rounded-sm">
                    {strings.current}
                  </span>
                )}
                {upcoming && (
                  <span className="font-body text-body-sm text-muted">
                    {strings.upcoming}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>
    </>
  )
}

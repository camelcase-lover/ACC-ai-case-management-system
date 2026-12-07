const STEPS = [
  { key: 'complainant', label: 'complainant' },
  { key: 'advocate', label: 'advocateIncident' },
  { key: 'evidence', label: 'evidence' },
  { key: 'review', label: 'review' },
]

export default function StepProgress({ currentStep, strings, onOpenSheet, isOpen = false }) {
  const step = STEPS[currentStep - 1]

  return (
    <div className="sticky top-[56px] z-20 bg-background border-b border-divider px-md py-sm">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-label="Change complaint step"
        onClick={onOpenSheet}
        className="w-full text-left flex flex-col gap-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary rounded-sm"
      >
        <div className="flex items-center justify-between gap-sm w-full">
          <span className="font-label text-label-sm uppercase tracking-wide text-muted">
            STEP {currentStep} OF 4
          </span>
          <span className="inline-flex items-center gap-xs">
            <span className="font-label text-label-lg text-on-background">
              {strings[step.label]}
            </span>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 12l-5 5-5-5" />
            </svg>
          </span>
        </div>
        <div className="grid grid-cols-4 gap-xs w-full" aria-hidden="true">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className={`h-[4px] rounded-sm ${n <= currentStep ? 'bg-primary' : 'bg-surface-muted'}`}
            />
          ))}
        </div>
      </button>
    </div>
  )
}

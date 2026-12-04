import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { MOCK_CASES, CASE_STATUSES } from '@/utils/constant'

export default function TrackComplaint() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('id') || '')
  const [lang, setLang] = useState('EN')

  const caseItem = MOCK_CASES.find((c) => c.id === query || c.trackingCode === query)

  const statusEntry = CASE_STATUSES.find((s) => s.key === caseItem?.status)

  const handleLookup = (e) => {
    e.preventDefault()
    if (query) {
      const match = MOCK_CASES.find((c) => c.id === query || c.trackingCode === query)
      if (match) {
        setQuery(match.id)
      }
    }
  }

  if (!caseItem) {
    return (
      <div className="flex flex-col gap-2xl">
        <div className="flex flex-col gap-sm">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-background text-balance">
            Track Your Complaint
          </h1>
          <p className="font-body text-body-lg text-on-background text-pretty">
            Enter your case reference number to view case progress and requested actions.
          </p>
        </div>

        <form onSubmit={handleLookup} className="flex flex-col gap-lg">
          <section className="flex flex-col gap-lg">
            <label htmlFor="case-reference-input" className="sr-only">
              Case Reference Number
            </label>
            <div className="flex flex-wrap items-center gap-sm">
              <input
                id="case-reference-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-80 bg-surface text-on-surface border border-border rounded-sm px-md py-sm font-mono text-mono-md tabular-nums focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              />
              <button
                type="submit"
                className="shrink-0 bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-lg inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background cursor-pointer"
              >
                Lookup Case
              </button>
            </div>
          </section>
        </form>

        <section className="bg-surface rounded-sm p-lg">
          <p className="font-body text-body-md text-on-surface">
            No case found matching reference "{query}". Please verify your case reference number and try again.
          </p>
        </section>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2xl">
      <div className="flex flex-col gap-sm">
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-background text-balance">
          Track Your Complaint
        </h1>
        <p className="font-body text-body-lg text-on-background text-pretty">
          Enter your case reference number to view case progress and requested actions.
        </p>
      </div>

      <form onSubmit={handleLookup} className="flex flex-col gap-lg">
        <section className="flex flex-col gap-lg">
          <label htmlFor="case-reference-input" className="sr-only">
            Case Reference Number
          </label>
          <div className="flex flex-wrap items-center gap-sm">
            <input
              id="case-reference-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-80 bg-surface text-on-surface border border-border rounded-sm px-md py-sm font-mono text-mono-md tabular-nums focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            />
            <button
              type="submit"
              className="shrink-0 bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-lg inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background cursor-pointer"
            >
              Lookup Case
            </button>
          </div>
        </section>
      </form>

      <section aria-label="Case summary" className="bg-surface rounded-sm p-lg flex flex-col gap-lg">
        <div className="flex flex-wrap items-center justify-between gap-md pb-md border-b border-divider">
          <span className="font-mono text-mono-md tabular-nums text-on-surface">{caseItem.id}</span>
          <span className={`inline-block bg-primary text-on-primary font-mono text-mono-sm px-sm py-xs rounded-sm capitalize`}>
            {statusEntry?.label.toLowerCase() || caseItem.status}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
          <div className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface">Respondent Advocate</span>
            <span className="font-body text-body-md text-on-surface">{caseItem.advocate.fullName}</span>
          </div>
          <div className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface">Dispute Category</span>
            <span className="font-body text-body-md text-on-surface">
              {caseItem.aiClassification.primaryCategory}
            </span>
          </div>
          <div className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface">Assigned Officer</span>
            <span className="font-body text-body-md text-on-surface">{caseItem.assignedOfficer}</span>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-lg">
        <h2 className="font-headline text-headline-md text-on-background">Case Progress</h2>
        <ol className="flex flex-col border-l border-divider pl-lg gap-lg">
          {CASE_STATUSES.map((stage, idx) => {
            const completed = statusEntry && CASE_STATUSES.indexOf(statusEntry) > idx
            const active = stage.key === caseItem.status
            return (
              <li key={stage.key} className={`flex flex-col gap-xs ${active ? '' : 'opacity-60'}`}>
                <span
                  className={`font-title text-title-md ${active ? 'text-primary font-headline' : 'text-on-background font-title'}`}
                >
                  {stage.label}
                </span>
                <span className="font-body text-body-md text-on-background">
                  {completed ? `Completed • ${stage.labelSw}` : active ? 'Current Stage' : 'Pending'}
                </span>
              </li>
            )
          })}
        </ol>
      </section>

      <section
        aria-labelledby="action-requested-heading"
        className="bg-surface text-on-surface rounded-sm p-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-lg"
        style={{ borderLeft: '3px solid #0F3D2E' }}
      >
        <div className="flex flex-col gap-xs">
          <h2 id="action-requested-heading" className="font-title text-title-md text-on-surface">
            Additional Document Requested
          </h2>
          <p className="font-body text-body-md text-on-surface">
            Attach your signed retainer or fee agreement to verify agreed legal fee deductions.
          </p>
        </div>

        <div className="shrink-0">
          <input id="upload-requested-doc" type="file" className="sr-only" />
          <button
            type="button"
            onClick={() => document.getElementById('upload-requested-doc')?.click()}
            className="bg-primary text-on-primary border border-primary rounded-sm px-md py-sm font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            Upload Document
          </button>
        </div>
      </section>
    </div>
  )
}

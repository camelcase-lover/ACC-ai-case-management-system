import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { OFFICER_KPIS, MOCK_CASES } from '@/utils/constant'

export default function Dashboard() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [filter, setFilter] = useState('all')

  const filtered = MOCK_CASES.filter((c) => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'high' && c.severity === 'HIGH') ||
      (filter === 'awaiting' && c.status === 'awaiting_info')
    const text = `${c.id} ${c.complainant.fullName} ${c.advocate.fullName} ${c.aiClassification.primaryCategory}`.toLowerCase()
    return matchesFilter && (!query || text.includes(query.toLowerCase()))
  })

  return (
    <div className="flex flex-col gap-xl">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-background text-balance">
            Case Triage & Overview
          </h1>
          <p className="font-body text-body-lg text-on-background text-pretty">
            AI-prioritized incoming complaints and statutory SLA deadlines.
          </p>
        </div>

        <button
          type="button"
          className="shrink-0 bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-lg inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background cursor-pointer"
        >
          + Log Manual Intake
        </button>
      </div>

      <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md">
        {OFFICER_KPIS.map((kpi) => (
          <div key={kpi.id} className="bg-surface rounded-sm p-lg flex flex-col gap-sm">
            <span className="font-label text-label-md tracking-wide uppercase text-on-surface">
              {kpi.label}
            </span>
            <span className="font-display text-display-lg tabular-nums text-on-surface">{kpi.value}</span>
            <span className="font-body text-body-sm text-on-surface">{kpi.delta}</span>
          </div>
        ))}
      </section>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-md pt-sm">
        <div className="flex items-center">
          <label htmlFor="triage-search" className="sr-only">
            Search case ID or advocate
          </label>
          <input
            id="triage-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search case ID or advocate..."
            className="w-72 bg-surface text-on-surface border border-border rounded-sm px-md font-body text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
          />
        </div>

        <div className="flex items-center gap-lg" role="tablist" aria-label="Queue filters">
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            onClick={() => setFilter('all')}
            className={`font-label text-label-md border-b-2 inline-flex items-center cursor-pointer ${
              filter === 'all' ? 'text-on-background border-primary' : 'text-on-background border-transparent hover:underline underline-offset-4'
            }`}
          >
            All ({MOCK_CASES.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'high'}
            onClick={() => setFilter('high')}
            className={`font-body text-body-md border-b-2 inline-flex items-center cursor-pointer ${
              filter === 'high' ? 'text-on-background border-primary' : 'text-on-background border-transparent hover:underline underline-offset-4'
            }`}
          >
            High Severity ({MOCK_CASES.filter((c) => c.severity === 'HIGH').length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'awaiting'}
            onClick={() => setFilter('awaiting')}
            className={`font-body text-body-md border-b-2 inline-flex items-center cursor-pointer ${
              filter === 'awaiting' ? 'text-on-background border-primary' : 'text-on-background border-transparent hover:underline underline-offset-4'
            }`}
          >
            Awaiting Info ({MOCK_CASES.filter((c) => c.status === 'awaiting_info').length})
          </button>
        </div>
      </div>

      <section aria-label="Incoming complaints triage table" className="w-full bg-surface rounded-sm px-lg py-sm overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-divider">
              <th scope="col" className="py-md pr-md font-label text-label-md uppercase tracking-wide text-on-surface whitespace-nowrap">
                CASE ID
              </th>
              <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface">
                COMPLAINANT & ADVOCATE
              </th>
              <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface">
                AI MISCONDUCT CATEGORY
              </th>
              <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface text-right whitespace-nowrap">
                CLAIM (KES)
              </th>
              <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface whitespace-nowrap">
                SLA DUE
              </th>
              <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface whitespace-nowrap">
                STATUS
              </th>
              <th scope="col" className="py-md pl-md font-label text-label-md uppercase tracking-wide text-on-surface text-right whitespace-nowrap">
                Open
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => {
              const sev = c.severity
              const isHigh = sev === 'HIGH'
              const statusLabel = c.status.replace(/_/g, ' ')
              return (
                <tr key={c.id} className="border-b border-divider">
                  <td className="py-lg pr-md font-mono text-mono-md tabular-nums text-on-surface whitespace-nowrap">
                    {c.id}
                  </td>
                  <td className="py-lg px-md font-body text-body-md text-on-surface">
                    {c.complainant.fullName} vs. {c.advocate.fullName}
                  </td>
                  <td className="py-lg px-md font-body text-body-md text-on-surface">
                    {c.aiClassification.primaryCategory} ({Math.round(c.aiClassification.confidence * 100)}% AI)
                  </td>
                  <td className="py-lg px-md font-mono text-mono-md tabular-nums text-on-surface text-right whitespace-nowrap">
                    {c.claimAmountKes.toLocaleString()}
                  </td>
                  <td className="py-lg px-md font-mono text-mono-sm tabular-nums text-on-surface whitespace-nowrap">
                    48h left
                  </td>
                  <td className="py-lg px-md whitespace-nowrap">
                    <span
                      className={`inline-block font-mono text-mono-sm px-sm py-xs rounded-sm ${
                        isHigh
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface text-on-surface border border-border'
                      }`}
                    >
                      {isHigh ? 'HIGH' : statusLabel.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-lg pl-md text-right whitespace-nowrap">
                    <Link
                      to={`/officer/cases/${c.id}`}
                      className={`font-label text-label-md underline underline-offset-4 cursor-pointer ${
                        isHigh ? 'text-on-surface' : 'text-body-md'
                      } hover:text-primary`}
                    >
                      Open →
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>
    </div>
  )
}

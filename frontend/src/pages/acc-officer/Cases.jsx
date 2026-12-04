import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MOCK_CASES } from '@/utils/constant'

export default function Cases() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')

  const filtered = MOCK_CASES.filter((c) => {
    const text = `${c.id} ${c.complainant.fullName} ${c.advocate.fullName} ${c.aiClassification.primaryCategory}`.toLowerCase()
    return !query || text.includes(query.toLowerCase())
  })

  return (
    <div className="flex flex-col gap-xl">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-background text-balance">
            Active Cases
          </h1>
          <p className="font-body text-body-lg text-on-background text-pretty">
            Cases currently under investigation and active management.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-md">
        <label htmlFor="cases-search" className="sr-only">
          Search active cases
        </label>
        <input
          id="cases-search"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search case ID or advocate..."
          className="w-72 bg-surface text-on-surface border border-border rounded-sm px-md font-body text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
        />
      </div>

      <section aria-label="Active cases table" className="w-full bg-surface rounded-sm px-lg py-sm overflow-x-auto">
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
                CATEGORY
              </th>
              <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface text-right whitespace-nowrap">
                CLAIM (KES)
              </th>
              <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface whitespace-nowrap">
                SEVERITY
              </th>
              <th scope="col" className="py-md pl-md font-label text-label-md uppercase tracking-wide text-on-surface text-right whitespace-nowrap">
                Open
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-b border-divider">
                <td className="py-lg pr-md font-mono text-mono-md tabular-nums text-on-surface whitespace-nowrap">
                  {c.id}
                </td>
                <td className="py-lg px-md font-body text-body-md text-on-surface">
                  {c.complainant.fullName} vs. {c.advocate.fullName}
                </td>
                <td className="py-lg px-md font-body text-body-md text-on-surface">{c.aiClassification.primaryCategory}</td>
                <td className="py-lg px-md font-mono text-mono-md tabular-nums text-on-surface text-right whitespace-nowrap">
                  {c.claimAmountKes.toLocaleString()}
                </td>
                <td className="py-lg px-md whitespace-nowrap">
                  <span className={`inline-block font-mono text-mono-sm px-sm py-xs rounded-sm ${c.severity === 'HIGH' ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface border border-border'}`}>
                    {c.severity}
                  </span>
                </td>
                <td className="py-lg pl-md text-right whitespace-nowrap">
                  <Link
                    to={`/officer/cases/${c.id}`}
                    className="font-body text-body-md text-on-surface underline underline-offset-4 hover:text-primary cursor-pointer"
                  >
                    Open →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}

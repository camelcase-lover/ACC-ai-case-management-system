import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { listClosedComplaints } from '@/api/cases.jsx'

function complaintLabel(item, ...keys) {
  for (const key of keys) {
    if (item[key] !== undefined && item[key] !== null && String(item[key]).trim()) return item[key]
  }
  return '—'
}

function formatAmount(value) {
  if (value === undefined || value === null || value === '') return '—'
  const amount = Number(value)
  return Number.isFinite(amount) ? amount.toLocaleString() : String(value)
}

export default function Dashboard() {
  const [query, setQuery] = useState('')
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadClosedComplaints = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await listClosedComplaints()
      setData(Array.isArray(result) ? result : result.items || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load closed complaints')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadClosedComplaints()
  }, [])

  const visibleComplaints = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    if (!normalizedQuery) return data
    return data.filter((item) => [
      item.case_reference,
      item.complainant_name,
      item.advocate_name,
      item.law_firm,
    ].some((value) => String(value || '').toLowerCase().includes(normalizedQuery)))
  }, [data, query])

  return (
    <div className="flex flex-col gap-xl">
      <div className="flex min-h-[112px] flex-col items-start justify-between gap-md sm:min-h-[120px] sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-xs">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-background text-balance">
            Closed Complaints
          </h1>
          <p className="font-body text-body-lg text-on-background text-pretty">
            Review complaints that officers have marked as closed.
          </p>
        </div>
        <p className="font-label text-label-md text-on-background" aria-live="polite">
          {data.length} closed {data.length === 1 ? 'complaint' : 'complaints'}
        </p>
      </div>

      <div className="flex items-center gap-md">
        <label htmlFor="closed-search" className="sr-only">Search closed complaints</label>
        <input
          id="closed-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search case ID, complainant, or advocate..."
          className="w-full md:w-96 min-h-[44px] bg-surface text-on-surface border border-border rounded-sm px-md font-body text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
        />
      </div>

      {loading ? (
        <p className="font-body text-body-md text-on-background">Loading closed complaints...</p>
      ) : error ? (
        <div className="bg-surface rounded-sm p-xl flex flex-col items-center gap-md">
          <p className="font-body text-body-md text-on-surface">{error}</p>
          <button
            type="button"
            onClick={loadClosedComplaints}
            className="min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-md cursor-pointer"
          >Retry</button>
        </div>
      ) : (
        <section aria-label="Closed complaints table" className="w-full bg-surface rounded-sm px-lg py-sm overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-divider">
                <th scope="col" className="py-md pr-md font-label text-label-md uppercase tracking-wide text-on-surface whitespace-nowrap">CASE ID</th>
                <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface">COMPLAINANT & ADVOCATE</th>
                <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface">COUNTY</th>
                <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface text-right whitespace-nowrap">CLAIM (KES)</th>
                <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface">STATUS</th>
                <th scope="col" className="py-md pl-md font-label text-label-md uppercase tracking-wide text-on-surface text-right">OPEN</th>
              </tr>
            </thead>
            <tbody>
              {visibleComplaints.length === 0 ? (
                <tr><td colSpan={6} className="py-xl text-center font-body text-body-md text-on-surface/70">No closed complaints found</td></tr>
              ) : visibleComplaints.map((item) => {
                const id = item.complaint_id || item.id
                const amount = formatAmount(item.disputed_amount ?? item.claimedAmount)
                return (
                  <tr key={id} className="border-b border-divider">
                    <td className="py-lg pr-md font-mono text-mono-md tabular-nums text-on-surface whitespace-nowrap">{complaintLabel(item, 'case_reference', 'reference')}</td>
                    <td className="py-lg px-md font-body text-body-md text-on-surface">{complaintLabel(item, 'complainant_name', 'complainantName')} vs. {complaintLabel(item, 'advocate_name', 'advocateName')}</td>
                    <td className="py-lg px-md font-body text-body-md text-on-surface">{complaintLabel(item, 'incident_county', 'county')}</td>
                    <td className="py-lg px-md font-mono text-mono-md tabular-nums text-on-surface text-right whitespace-nowrap">{amount}</td>
                    <td className="py-lg px-md font-mono text-mono-sm text-on-surface">CLOSED</td>
                    <td className="py-lg pl-md text-right whitespace-nowrap">
                      <Link to={`/officer/cases/${id}`} className="font-body text-body-md text-on-surface underline underline-offset-4 hover:text-primary cursor-pointer">Open →</Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>
      )}
    </div>
  )
}

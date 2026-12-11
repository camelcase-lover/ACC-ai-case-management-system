import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { listActiveComplaints, updateComplaintStatus } from '@/api/cases.jsx'

const EDITABLE_STATUSES = [
  { value: 'under_review', label: 'Under review' },
  { value: 'additional_information_requested', label: 'Additional information required' },
  { value: 'investigation', label: 'Investigation' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
]

function formatAmount(value) {
  if (value === undefined || value === null || value === '') return '—'
  const amount = Number(value)
  return Number.isFinite(amount) ? amount.toLocaleString() : String(value)
}

function displayStatus(status) {
  return String(status || '').replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function matchesQuery(item, query) {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery) return true
  return [item.case_reference, item.complainant_name, item.advocate_name, item.law_firm]
    .some((value) => String(value || '').toLowerCase().includes(normalizedQuery))
}

export default function Cases() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [data, setData] = useState([])
  const [pendingStatuses, setPendingStatuses] = useState({})
  const [savingId, setSavingId] = useState(null)
  const [notice, setNotice] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadCases = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await listActiveComplaints()
      setData(Array.isArray(result) ? result : result.items || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load active cases')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCases()
  }, [loadCases])

  const visibleCases = useMemo(() => data.filter((item) => matchesQuery(item, query)), [data, query])

  const saveStatus = async (item) => {
    const id = item.complaint_id || item.id
    const status = pendingStatuses[id] || item.status
    if (!status || status === item.status) return
    setSavingId(id)
    setNotice(null)
    try {
      await updateComplaintStatus(id, status)
      setNotice({ type: 'success', text: `Case ${item.case_reference || ''} status updated.` })
      await loadCases()
    } catch (err) {
      setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Could not update case status.' })
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="flex flex-col gap-xl">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-background text-balance">Active Cases</h1>
          <p className="font-body text-body-lg text-on-background text-pretty">Review active complaints and update their investigation status.</p>
        </div>
      </div>

      <div className="flex items-center gap-md">
        <label htmlFor="cases-search" className="sr-only">Search active cases</label>
        <input
          id="cases-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search case ID or advocate..."
          className="w-full md:w-72 min-h-[44px] bg-surface text-on-surface border border-border rounded-sm px-md font-body text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
        />
      </div>

      {notice && <p role={notice.type === 'error' ? 'alert' : 'status'} className="font-body text-body-md text-on-background">{notice.text}</p>}
      {loading ? (
        <p className="font-body text-body-md text-on-background">Loading active cases...</p>
      ) : error ? (
        <div className="bg-surface rounded-sm p-xl flex flex-col items-center gap-md">
          <p className="font-body text-body-md text-on-surface">{error}</p>
          <button type="button" onClick={loadCases} className="min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-md cursor-pointer">Retry</button>
        </div>
      ) : (
        <section aria-label="Active cases table" className="w-full bg-surface rounded-sm px-lg py-sm overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-divider">
                <th scope="col" className="py-md pr-md font-label text-label-md uppercase tracking-wide text-on-surface whitespace-nowrap">CASE ID</th>
                <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface">COMPLAINANT & ADVOCATE</th>
                <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface">COUNTY / INCIDENT DATE</th>
                <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface text-right whitespace-nowrap">CLAIM (KES)</th>
                <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface">STATUS</th>
                <th scope="col" className="py-md pl-md font-label text-label-md uppercase tracking-wide text-on-surface text-right whitespace-nowrap">OPEN</th>
              </tr>
            </thead>
            <tbody>
              {visibleCases.length === 0 ? (
                <tr><td colSpan={6} className="py-xl text-center font-body text-body-md text-on-surface/70">No active cases found</td></tr>
              ) : visibleCases.map((item) => {
                const id = item.complaint_id || item.id
                const selectedStatus = pendingStatuses[id] ?? item.status
                return (
                  <tr key={id} className="border-b border-divider">
                    <td className="py-lg pr-md font-mono text-mono-md tabular-nums text-on-surface whitespace-nowrap">{item.case_reference || item.reference || '—'}</td>
                    <td className="py-lg px-md font-body text-body-md text-on-surface">{item.complainant_name || item.complainantName || '—'} vs. {item.advocate_name || item.advocateName || '—'}</td>
                    <td className="py-lg px-md font-body text-body-md text-on-surface">{item.incident_county || '—'}<br />{item.date_of_incident || '—'}</td>
                    <td className="py-lg px-md font-mono text-mono-md tabular-nums text-on-surface text-right whitespace-nowrap">{formatAmount(item.disputed_amount ?? item.claimedAmount)}</td>
                    <td className="py-lg px-md min-w-64">
                      <div className="flex flex-col gap-xs">
                        <span className="font-mono text-mono-sm text-on-surface">Current: {displayStatus(item.status)}</span>
                        <label className="sr-only" htmlFor={`status-${id}`}>Update status for {item.case_reference || 'case'}</label>
                        <select
                          id={`status-${id}`}
                          value={selectedStatus}
                          onChange={(event) => setPendingStatuses((current) => ({ ...current, [id]: event.target.value }))}
                          className="min-h-[40px] bg-surface text-on-surface border border-border rounded-sm px-sm font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          {EDITABLE_STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
                        </select>
                        <button
                          type="button"
                          onClick={() => saveStatus(item)}
                          disabled={savingId === id || selectedStatus === item.status}
                          className="min-h-[40px] w-fit bg-primary text-on-primary border border-primary rounded-sm px-sm font-label text-label-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          {savingId === id ? 'Saving…' : 'Save status'}
                        </button>
                      </div>
                    </td>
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

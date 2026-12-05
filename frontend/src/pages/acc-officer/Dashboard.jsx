import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { listComplaints } from '@/api/cases.jsx'
import { OFFICER_KPIS } from '@/utils/constant'

export default function Dashboard() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [filter, setFilter] = useState('all')
  const [data, setData] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const filterParam = filter === 'all' ? undefined : filter

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const result = await listComplaints(query || undefined, filterParam)
        if (!cancelled) {
          setData(result.items || [])
          setTotal(result.total ?? (result.items || []).length)
          setLoading(false)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load complaints')
          setLoading(false)
        }
      }
    }
    load()
    return () => { cancelled = true }
  }, [query, filterParam])

  const handleRetry = () => {
    setLoading(true)
    setError(null)
    listComplaints(query || undefined, filterParam)
      .then((result) => {
        setData(result.items || [])
        setTotal(result.total ?? (result.items || []).length)
        setLoading(false)
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load complaints')
        setLoading(false)
      })
  }

  const highCount = data.filter((c) => c.severity === 'HIGH').length
  const awaitingCount = data.filter((c) => c.status === 'awaiting_info').length

  const statusLabel = (status) => status.replace(/_/g, ' ').toUpperCase()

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
          className="shrink-0 bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-md inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background cursor-pointer"
        >
          + Log Manual Intake
        </button>
      </div>

      {!loading && !error && (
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
      )}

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
            All ({total})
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
            High Severity ({highCount})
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
            Awaiting Info ({awaitingCount})
          </button>
        </div>
      </div>

      {loading ? (
        <p className="font-body text-body-md text-on-background">Loading complaints...</p>
      ) : error ? (
        <div className="bg-surface rounded-sm p-xl flex flex-col items-center gap-md">
          <p className="font-body text-body-md text-on-surface">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="shrink-0 bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-md inline-flex items-center justify-center cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : (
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
              {data.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-xl text-center font-body text-body-md text-on-surface/70">
                    No cases found
                  </td>
                </tr>
              ) : (
                data.map((item) => {
                  const isHigh = item.severity === 'HIGH'
                  const label = statusLabel(item.status)
                  return (
                    <tr key={item.id} className="border-b border-divider">
                      <td className="py-lg pr-md font-mono text-mono-md tabular-nums text-on-surface whitespace-nowrap">
                        {item.reference}
                      </td>
                      <td className="py-lg px-md font-body text-body-md text-on-surface">
                        {item.complainantName} vs. {item.advocateName}
                      </td>
                      <td className="py-lg px-md font-body text-body-md text-on-surface">
                        {item.primaryCategory}
                      </td>
                      <td className="py-lg px-md font-mono text-mono-md tabular-nums text-on-surface text-right whitespace-nowrap">
                        {item.claimedAmount.toLocaleString()}
                      </td>
                      <td className="py-lg px-md font-mono text-mono-sm tabular-nums text-on-surface whitespace-nowrap">
                        {item.slaDueAt ? new Date(item.slaDueAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="py-lg px-md whitespace-nowrap">
                        <div className="flex flex-col gap-xs">
                          <span
                            className={`inline-block font-mono text-mono-sm px-sm py-xs rounded-sm ${
                              isHigh
                                ? 'bg-primary text-on-primary'
                                : 'bg-surface text-on-surface border border-border'
                            }`}
                          >
                            {label}
                          </span>
                          <span className="font-mono text-mono-sm text-on-surface">{item.severity}</span>
                        </div>
                      </td>
                      <td className="py-lg pl-md text-right whitespace-nowrap">
                        <Link
                          to={`/officer/cases/${item.id}`}
                          className={`font-label text-label-md underline underline-offset-4 cursor-pointer ${
                            isHigh ? 'text-on-surface' : 'text-body-md'
                          } hover:text-primary`}
                        >
                          Open →
                        </Link>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </section>
      )}
    </div>
  )
}

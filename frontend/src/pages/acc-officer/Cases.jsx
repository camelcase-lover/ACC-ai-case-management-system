import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { listComplaints } from '@/api/cases.jsx'

export default function Cases() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [data, setData] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const result = await listComplaints(query || undefined)
        if (!cancelled) {
          setData(result.items || [])
          setTotal(result.total ?? (result.items || []).length)
          setLoading(false)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load cases')
          setLoading(false)
        }
      }
    }
    load()
    return () => { cancelled = true }
  }, [query])

  const handleRetry = () => {
    setLoading(true)
    setError(null)
    listComplaints(query || undefined)
      .then((result) => {
        setData(result.items || [])
        setTotal(result.total ?? (result.items || []).length)
        setLoading(false)
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load cases')
        setLoading(false)
      })
  }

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
          className="w-full md:w-72 min-h-[44px] bg-surface text-on-surface border border-border rounded-sm px-md font-body text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
        />
      </div>

      {loading ? (
        <p className="font-body text-body-md text-on-background">Loading cases...</p>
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
              {data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-xl text-center font-body text-body-md text-on-surface/70">
                    No cases found
                  </td>
                </tr>
              ) : (
                data.map((item) => {
                  const isHigh = item.severity === 'HIGH'
                  return (
                    <tr key={item.id} className="border-b border-divider">
                      <td className="py-lg pr-md font-mono text-mono-md tabular-nums text-on-surface whitespace-nowrap">
                        {item.reference}
                      </td>
                      <td className="py-lg px-md font-body text-body-md text-on-surface">
                        {item.complainantName} vs. {item.advocateName}
                      </td>
                      <td className="py-lg px-md font-body text-body-md text-on-surface">
                        {item.aiClassification?.primaryCategory}
                      </td>
                      <td className="py-lg px-md font-mono text-mono-md tabular-nums text-on-surface text-right whitespace-nowrap">
                        {item.claimedAmount.toLocaleString()}
                      </td>
                      <td className="py-lg px-md whitespace-nowrap">
                        <span
                          className={`inline-block font-mono text-mono-sm px-sm py-xs rounded-sm ${
                            isHigh ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface border border-border'
                          }`}
                        >
                          {item.severity}
                        </span>
                      </td>
                      <td className="py-lg pl-md text-right whitespace-nowrap">
                        <Link
                          to={`/officer/cases/${item.id}`}
                          className="font-body text-body-md text-on-surface underline underline-offset-4 hover:text-primary cursor-pointer"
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

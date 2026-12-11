import { Fragment, useState, useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { listComplaintQueue } from '@/api/cases.jsx'
import { evaluateComplaint, listComplaintAiEvaluations } from '@/api/ai-evaluations.jsx'

function normalizeComplaint(item) {
  return {
    id: item.id || item.complaint_id,
    reference: item.reference || item.case_reference || '—',
    complainantName: item.complainantName || item.complainant_name || '—',
    complainantPhone: item.complainantPhone || item.complainant_phone,
    complainantEmail: item.complainantEmail || item.complainant_email,
    county: item.incident_county || item.complainantCounty || item.complainant_county,
    advocateName: item.advocateName || item.advocate_name || '—',
    lawFirm: item.law_firm || item.advocateFirm || item.advocate_firm,
    lskNumber: item.lsk_practising_number || item.lskNumber,
    incidentDate: item.date_of_incident || item.incidentDate,
    submittedDate: item.created_at || item.submittedAt,
    claimedAmount: item.disputed_amount ?? item.claimedAmount,
    currency: item.currency || 'KES',
    description: item.description || item.incidentSummary,
    status: item.status || 'Submitted',
    documents: item.documents || [],
  }
}

function trimDate(value) {
  if (!value) return '—'
  return String(value).slice(0, 10)
}

function displayValue(value) {
  return value === null || value === undefined || String(value).trim() === '' ? 'Not provided' : String(value)
}

function completedCheckCount(analyses = []) {
  return new Set(analyses.filter((analysis) => analysis.status === 'completed').map((analysis) => analysis.task_type)).size
}

export default function Complaints() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [data, setData] = useState([])
  const [total, setTotal] = useState(0)
  const [expandedId, setExpandedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [analysisId, setAnalysisId] = useState(null)
  const [analyses, setAnalyses] = useState({})
  const [analysisBusy, setAnalysisBusy] = useState(false)
  const [analysisError, setAnalysisError] = useState(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(null)

  const loadAnalyses = async (complaintId) => {
    setAnalysisId(complaintId)
    setAnalysisError(null)
    try {
      const result = await listComplaintAiEvaluations(complaintId)
      const records = Array.isArray(result) ? result : result.items || []
      setAnalyses((current) => ({ ...current, [complaintId]: records }))
      return records
    } catch (err) {
      setAnalysisError(err instanceof Error ? err.message : 'Could not load AI analyses')
      return []
    }
  }

  const continueEvaluation = async (complaintId) => {
    setAnalysisBusy(true)
    setAnalysisError(null)
    const startedAt = Date.now()
    try {
      let records = analyses[complaintId] || []
      for (let attempt = 0; attempt < 5 && completedCheckCount(records) < 5; attempt += 1) {
        await evaluateComplaint(complaintId)
        const result = await listComplaintAiEvaluations(complaintId)
        records = Array.isArray(result) ? result : result.items || []
        setAnalyses((current) => ({ ...current, [complaintId]: records }))
      }
      if (completedCheckCount(records) < 5) {
        setAnalysisError('Some checks are still incomplete. Select Continue evaluation to retry them.')
      }
    } catch (err) {
      setAnalysisError(err instanceof Error ? err.message : 'Evaluation failed')
    } finally {
      setElapsedSeconds(((Date.now() - startedAt) / 1000).toFixed(1))
      setAnalysisBusy(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const result = await listComplaintQueue()
        if (!cancelled) {
          const records = (Array.isArray(result) ? result : result.items || []).map(normalizeComplaint)
          setData(records)
          setTotal(records.length)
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
  }, [])

  const handleRetry = () => {
    setLoading(true)
    setError(null)
    listComplaintQueue()
      .then((result) => {
        const records = (Array.isArray(result) ? result : result.items || []).map(normalizeComplaint)
        setData(records)
        setTotal(records.length)
        setLoading(false)
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load complaints')
        setLoading(false)
      })
  }

  const statusLabel = (status) => status.replace(/_/g, ' ').toUpperCase()
  const filteredData = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return data
    return data.filter((item) => [item.reference, item.complainantName, item.advocateName]
      .some((value) => String(value || '').toLowerCase().includes(term)))
  }, [data, query])

  return (
    <div className="flex flex-col gap-xl">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-background text-balance">
            Complaints Queue
          </h1>
          <p className="font-body text-body-lg text-on-background text-pretty">
            All incoming complaints awaiting triage and assignment.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-md">
        <label htmlFor="complaints-search" className="sr-only">
          Search complaints
        </label>
        <input
          id="complaints-search"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search case ID or advocate..."
          className="w-full md:w-72 min-h-[44px] bg-surface text-on-surface border border-border rounded-sm px-md font-body text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
        />
      </div>

      {!loading && !error && (
        <p className="font-body text-body-sm text-on-background/70">
          Showing {filteredData.length} of {total} complaints
        </p>
      )}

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
        <section aria-label="Complaints queue table" className="w-full bg-surface rounded-sm px-lg py-sm overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-divider">
                <th scope="col" className="py-md pr-md font-label text-label-md uppercase tracking-wide text-on-surface whitespace-nowrap">
                  CASE ID
                </th>
                <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface">
                  COMPLAINANT
                </th>
                <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface">
                  ADVOCATE
                </th>
                <th scope="col" className="py-md px-md font-label text-label-md uppercase tracking-wide text-on-surface text-right whitespace-nowrap">
                  CLAIM (KES)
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
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-xl text-center font-body text-body-md text-on-surface/70">
                    No cases found
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => {
                  const label = statusLabel(String(item.status))
                  const amount = item.claimedAmount === null || item.claimedAmount === undefined || item.claimedAmount === ''
                    ? '—'
                    : Number(item.claimedAmount).toLocaleString('en-KE')
                  return (
                    <Fragment key={item.id}>
                    <tr className="border-b border-divider">
                      <td className="py-lg pr-md font-mono text-mono-md tabular-nums text-on-surface whitespace-nowrap">
                        {item.reference}
                      </td>
                      <td className="py-lg px-md font-body text-body-md text-on-surface">
                        {item.complainantName}
                      </td>
                      <td className="py-lg px-md font-body text-body-md text-on-surface">
                        {item.advocateName}
                      </td>
                      <td className="py-lg px-md font-mono text-mono-md tabular-nums text-on-surface text-right whitespace-nowrap">
                        {amount}
                      </td>
                      <td className="py-lg px-md whitespace-nowrap">
                        <span
                          className="inline-block font-mono text-mono-sm px-sm py-xs rounded-sm bg-surface text-on-surface border border-border"
                        >
                          {label}
                        </span>
                      </td>
                      <td className="py-lg pl-md text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-md">
                          <button
                            type="button"
                            aria-expanded={expandedId === item.id}
                            onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                            className="font-body text-body-md text-on-surface underline underline-offset-4 hover:text-primary cursor-pointer"
                          >
                            {expandedId === item.id ? 'View less' : 'View more'}
                          </button>
                          <Link to={`/officer/cases/${item.id}`} className="font-body text-body-md text-on-surface underline underline-offset-4 hover:text-primary cursor-pointer">
                            Open
                          </Link>
                        </div>
                      </td>
                    </tr>
                    {expandedId === item.id && (
                      <tr className="border-b border-divider bg-background/60">
                        <td colSpan={6} className="px-md py-lg">
                          <dl className="grid grid-cols-1 gap-lg md:grid-cols-2">
                            <Detail label="Complainant phone" value={item.complainantPhone} />
                            <Detail label="Complainant email" value={item.complainantEmail} />
                            <Detail label="County" value={item.county} />
                            <Detail label="Law firm" value={item.lawFirm} />
                            <Detail label="LSK practising number" value={item.lskNumber} mono />
                            <Detail label="Incident date" value={trimDate(item.incidentDate)} mono />
                            <Detail label="Submitted date" value={trimDate(item.submittedDate)} mono />
                            <Detail label="Disputed amount" value={amount === '—' ? amount : `${item.currency} ${amount}`} mono />
                            <div className="flex flex-col gap-xs md:col-span-2">
                              <dt className="font-label text-label-sm uppercase text-on-background/70">Description</dt>
                              <dd className="whitespace-pre-wrap font-body text-body-md text-on-background">{displayValue(item.description)}</dd>
                            </div>
                            <div className="flex flex-col gap-xs md:col-span-2">
                              <dt className="font-label text-label-sm uppercase text-on-background/70">Documents</dt>
                              <dd>
                                {item.documents.length ? (
                                  <ul className="flex flex-col gap-xs">
                                    {item.documents.map((document, index) => (
                                      <li key={`${document.url || document.object_key || 'document'}-${index}`}>
                                        {document.url ? <a href={document.url} target="_blank" rel="noreferrer" className="text-on-background underline underline-offset-4">Open supporting document {index + 1}</a> : displayValue(document.filename || document.name)}
                                      </li>
                                    ))}
                                  </ul>
                                ) : <span className="font-body text-body-sm text-on-background/70">No documents attached.</span>}
                              </dd>
                            </div>
                            <div className="flex flex-col gap-md md:col-span-2">
                              <div className="flex flex-wrap items-center gap-md">
                                <button type="button" onClick={() => loadAnalyses(item.id)} className="h-9 rounded-sm bg-surface px-md font-label text-label-md text-on-surface underline underline-offset-4">
                                  View AI analyses
                                </button>
                                <button type="button" disabled={(analysisBusy && analysisId === item.id) || completedCheckCount(analyses[item.id]) === 5} onClick={() => continueEvaluation(item.id)} className="h-9 rounded-sm bg-black px-md font-label text-label-md text-white disabled:opacity-60">
                                  {analysisBusy && analysisId === item.id ? 'Evaluating…' : completedCheckCount(analyses[item.id]) === 5 ? 'Evaluation complete' : 'Continue evaluation'}
                                </button>
                                {analysisId === item.id && elapsedSeconds !== null && <span className="font-mono text-mono-sm text-on-background/70">Completed in {elapsedSeconds}s</span>}
                              </div>
                              {analysisId === item.id && analysisError && <p role="alert" className="font-body text-body-sm text-on-background">{analysisError}</p>}
                              {analysisId === item.id && (
                                <div className="flex flex-col gap-md">
                                  <div className="flex flex-wrap items-center gap-md">
                                    <p className="font-label text-label-sm uppercase text-on-background/70">Evaluations: {completedCheckCount(analyses[item.id])} / 5</p>
                                    {[...new Set((analyses[item.id] || []).map((analysis) => analysis.model).filter(Boolean))].map((model) => (
                                      <span key={model} className="rounded-sm bg-primary px-sm py-xs font-label text-label-sm text-on-primary">Model: {model}</span>
                                    ))}
                                  </div>
                                  {(analyses[item.id] || []).length === 0 && <p className="font-body text-body-sm text-on-background/70">No AI checks have been completed yet.</p>}
                                  {(analyses[item.id] || []).map((analysis) => (
                                    <article key={analysis.id} className="border-t border-divider pt-md">
                                      <div className="flex flex-wrap justify-between gap-sm">
                                        <h3 className="font-label text-label-md text-on-background">{humanizeField(analysis.task_type)}</h3>
                                        <span className="font-body text-body-sm text-on-background/70">{analysisStatusLabel(analysis.status)}</span>
                                      </div>
                                      <EvaluationResult value={analysis.results} />
                                    </article>
                                  ))}
                                </div>
                              )}
                            </div>
                          </dl>
                        </td>
                      </tr>
                    )}
                    </Fragment>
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

function Detail({ label, value, mono = false }) {
  return (
    <div className="flex flex-col gap-xs">
      <dt className="font-label text-label-sm uppercase text-on-background/70">{label}</dt>
      <dd className={`${mono ? 'font-mono text-mono-sm tabular-nums' : 'font-body text-body-md'} text-on-background`}>
        {displayValue(value)}
      </dd>
    </div>
  )
}

function EvaluationResult({ value }) {
  if (value === null || value === undefined || value === '') {
    return <p className="mt-sm font-body text-body-sm text-on-background/70">No result provided.</p>
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return <p className="font-body text-body-sm text-on-background/70">None identified.</p>
    return (
      <ul className="mt-sm flex list-disc flex-col gap-sm pl-lg font-body text-body-sm text-on-background">
        {value.map((item, index) => (
          <li key={index} className="break-words"><EvaluationResult value={item} /></li>
        ))}
      </ul>
    )
  }

  if (typeof value === 'object') {
    const entries = Object.entries(value)
    if (entries.length === 0) return <p className="font-body text-body-sm text-on-background/70">No details provided.</p>
    return (
      <dl className="mt-sm grid grid-cols-1 gap-md sm:grid-cols-2">
        {entries.map(([key, entry]) => (
          <div key={key} className="flex min-w-0 flex-col gap-xs">
            <dt className="font-label text-label-sm text-on-background/70">{humanizeField(key)}</dt>
            <dd className="break-words font-body text-body-sm text-on-background"><EvaluationResult value={entry} /></dd>
          </div>
        ))}
      </dl>
    )
  }

  if (typeof value === 'boolean') return <>{value ? 'Yes' : 'No'}</>
  return <>{String(value)}</>
}

function humanizeField(value) {
  return value
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function analysisStatusLabel(status) {
  if (status === 'completed') return 'Complete'
  if (status === 'running') return 'In progress'
  if (status === 'failed') return 'Needs retry'
  return humanizeField(String(status || 'Unknown'))
}

import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getCase } from '@/api/cases.jsx'
import { reviewTransaction } from '@/api/transactions.jsx'
import AISummary from '@/pages/investigation/ai/AISummary'
import ClassificationResult from '@/pages/results/ClassificationResult'
import DocumentViewer from '@/pages/documents/DocumentViewer'
import LegalAssistant from '@/pages/errors/LegalAssistant'
import SimilarCases from '@/pages/errors/SimilarCases'

export default function CaseWorkspace() {
  const { caseId } = useParams()

  const [leftTab, setLeftTab] = useState('brief')
  const [rightTab, setRightTab] = useState('triage')
  const [notes, setNotes] = useState([])
  const [newNote, setNewNote] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [caseData, setCaseData] = useState(null)
  const [reviewingId, setReviewingId] = useState(null)
  const [corrections, setCorrections] = useState({})

  useEffect(() => {
    let mounted = true

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await getCase(caseId)
        if (mounted) setCaseData(data || null)
      } catch (err) {
        if (mounted) {
          setError(err?.message || 'Failed to load case')
          setCaseData(null)
        }
      } finally {
        if (mounted) setLoading(false)
      }
    }

    load()
    return () => {
      mounted = false
    }
  }, [caseId])

  const refetch = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getCase(caseId)
      setCaseData(data || null)
    } catch (err) {
      setError(err?.message || 'Failed to load case')
      setCaseData(null)
    } finally {
      setLoading(false)
    }
  }

  const handleReviewTransaction = async (transactionId, reviewStatus) => {
    const correctedAmount = corrections[transactionId] || undefined
    setReviewingId(transactionId)
    try {
      await reviewTransaction(transactionId, {
        reviewStatus,
        correctedAmount,
        note: '',
      })
      await refetch()
    } catch (err) {
      setError(err?.message || 'Transaction review failed')
    } finally {
      setReviewingId(null)
    }
  }

  const handleAddNote = (e) => {
    e.preventDefault()
    if (!newNote.trim()) return
    const note = {
      id: `NOTE-${Date.now()}`,
      author: 'Officer',
      role: 'State Counsel',
      createdAt: new Date().toISOString(),
      content: newNote,
    }
    setNotes([...notes, note])
    setNewNote('')
  }

  const complaint = caseData?.complaint
  const transactions = caseData?.transactions || []
  const reconciliation = caseData?.reconciliation
  const currency = complaint?.currency || 'KES'

  const claimAmount = complaint
    ? Number(complaint.claimedAmount).toLocaleString()
    : '-'

  const title = complaint
    ? `${complaint.reference || complaint.id} — ${complaint.complainantName} vs. ${complaint.advocateName}`
    : caseId ? `${caseId} — loading…` : 'Case Workspace'

  const lskNumber = complaint ? complaint.advocateFirm || '' : ''

  const documents = caseData?.documents || []
  const similarCases = caseData?.similarCases || []
  const aiClassification = caseData?.aiClassification
  const aiSummary = caseData?.aiSummary
  const investigationNotes = caseData?.investigationNotes || []

  return (
    <div className="w-full max-w-7xl mx-auto px-xl py-xl flex flex-col gap-xl">
      {loading && caseData === null && (
        <div className="flex flex-col items-center justify-center py-xl">
          <p className="font-body text-body-md text-on-surface">Loading case…</p>
        </div>
      )}

      {!loading && error && caseData === null && (
        <div className="flex flex-col items-center justify-center py-xl">
          <p className="font-body text-body-md text-on-surface">Unable to load case.</p>
          <button
            type="button"
            className="shrink-0 min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-md inline-flex items-center justify-center cursor-pointer"
            onClick={() => refetch()}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && caseData && (
        <>
          <section aria-label="Case context" className="flex min-h-[112px] flex-col items-start justify-between gap-md pb-lg border-b border-divider lg:min-h-[120px] lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-xs">
              <h1 className="font-headline text-headline-md text-on-surface">
                {title}
              </h1>
              <p className="font-mono text-mono-sm tabular-nums text-on-surface">
                {lskNumber ? `${lskNumber} • ` : ''}Claim: KES {claimAmount} • SLA: 48h
              </p>
            </div>
            <button
              type="button"
              disabled={loading}
              className="shrink-0 w-auto self-end min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-md inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Issue Notice
            </button>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
            <section aria-label="Case details" className="lg:col-span-8 bg-surface rounded-sm p-xl flex flex-col gap-lg">
              <div className="flex flex-wrap items-center gap-xl border-b border-divider" role="tablist" aria-label="Case details tabs">
                <button
                  type="button"
                  role="tab"
                  aria-selected={leftTab === 'brief'}
                  onClick={() => setLeftTab('brief')}
                  className={`font-label text-label-md border-b-2 pb-sm cursor-pointer min-h-[44px] inline-flex items-center transition-colors duration-state-change ease-state-change ${
                    leftTab === 'brief' ? 'text-on-surface border-primary' : 'text-on-surface border-transparent hover:underline underline-offset-4'
                  }`}
                >
                  Case Brief & Timeline
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={leftTab === 'evidence'}
                  onClick={() => setLeftTab('evidence')}
                  className={`font-body text-body-md border-b-2 pb-sm cursor-pointer min-h-[44px] inline-flex items-center transition-colors duration-state-change ease-state-change ${
                    leftTab === 'evidence' ? 'text-on-surface border-primary' : 'text-on-surface border-transparent hover:underline underline-offset-4'
                  }`}
                >
                  Evidence & OCR ({documents.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={leftTab === 'notes'}
                  onClick={() => setLeftTab('notes')}
                  className={`font-body text-body-md border-b-2 pb-sm cursor-pointer min-h-[44px] inline-flex items-center transition-colors duration-state-change ease-state-change ${
                    leftTab === 'notes' ? 'text-on-surface border-primary' : 'text-on-surface border-transparent hover:underline underline-offset-4'
                  }`}
                >
                  Officer Notes ({notes.length})
                </button>
              </div>

              {leftTab === 'brief' && (
                <div className="left-panel flex flex-col gap-lg">
                  <AISummary caseItem={caseData} />
                </div>
              )}

              {leftTab === 'evidence' && (
                <div className="left-panel flex flex-col gap-md">
                  <DocumentViewer documents={documents} />
                </div>
              )}

              {leftTab === 'notes' && (
                <div className="left-panel flex flex-col gap-sm">
                  {investigationNotes.map((note) => (
                    <div key={note.id} className="flex flex-col gap-xs">
                      <span className="font-mono text-mono-sm text-on-surface">
                        {note.createdAt} • {note.author}
                      </span>
                      <p className="font-body text-body-md text-on-surface">{note.content}</p>
                    </div>
                  ))}
                  <form onSubmit={handleAddNote} className="flex flex-col gap-sm pt-md border-t border-divider" noValidate>
                    <label htmlFor="new-note" className="sr-only">
                      Officer note
                    </label>
                    <textarea
                      id="new-note"
                      rows="3"
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Add an investigation note..."
                      className="w-full min-h-[44px] bg-surface text-on-surface border border-border rounded-sm px-md font-body text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                    />
                    <button
                      type="submit"
                      className="shrink-0 w-auto min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-md inline-flex items-center justify-center cursor-pointer"
                    >
                      Add Note
                    </button>
                  </form>
                </div>
              )}
            </section>

            <aside aria-label="AI tools and precedents" className="lg:col-span-4 bg-surface rounded-sm p-xl flex flex-col gap-lg">
              <div className="flex flex-wrap items-center gap-lg border-b border-divider" role="tablist" aria-label="Intelligence tabs">
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'triage'}
                  onClick={() => setRightTab('triage')}
                  className={`font-label text-label-md border-b-2 pb-sm cursor-pointer min-h-[44px] inline-flex items-center transition-colors duration-state-change ease-state-change ${
                    rightTab === 'triage' ? 'text-on-surface border-primary' : 'text-on-surface border-transparent hover:underline underline-offset-4'
                  }`}
                >
                  AI Triage
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'rag'}
                  onClick={() => setRightTab('rag')}
                  className={`font-body text-body-md border-b-2 pb-sm cursor-pointer min-h-[44px] inline-flex items-center transition-colors duration-state-change ease-state-change ${
                    rightTab === 'rag' ? 'text-on-surface border-primary' : 'text-on-surface border-transparent hover:underline underline-offset-4'
                  }`}
                >
                  Legal Assistant
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'precedents'}
                  onClick={() => setRightTab('precedents')}
                  className={`font-body text-body-md border-b-2 pb-sm cursor-pointer min-h-[44px] inline-flex items-center transition-colors duration-state-change ease-state-change ${
                    rightTab === 'precedents' ? 'text-on-surface border-primary' : 'text-on-surface border-transparent hover:underline underline-offset-4'
                  }`}
                >
                  Similar Cases ({similarCases.length})
                </button>
              </div>

              {rightTab === 'triage' && (
                <div className="right-panel flex flex-col gap-lg">
                  <ClassificationResult caseItem={caseData} />
                </div>
              )}

              {rightTab === 'rag' && (
                <div className="right-panel flex flex-col gap-md">
                  <LegalAssistant seed={[]} />
                </div>
              )}

              {rightTab === 'precedents' && (
                <div className="right-panel flex flex-col gap-md">
                  <SimilarCases cases={similarCases} />
                </div>
              )}
            </aside>
          </div>

          {!loading && !error && (
            <section aria-label="Money-trail ledger" className="mt-lg bg-surface rounded-sm p-xl flex flex-col gap-lg">
              <div className="flex items-center justify-between gap-md">
                <h2 className="font-headline text-headline-sm text-on-surface">Money-Trail Ledger</h2>
                <span className="font-mono text-mono-sm text-on-surface">{transactions.length} transaction(s)</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-divider">
                      <th className="font-mono text-mono-xs text-on-surface/70 pb-md">Date</th>
                      <th className="font-mono text-mono-xs text-on-surface/70 pb-md">Amount</th>
                      <th className="font-mono text-mono-xs text-on-surface/70 pb-md">Payer &rarr; Payee</th>
                      <th className="font-mono text-mono-xs text-on-surface/70 pb-md">Source excerpt</th>
                      <th className="font-mono text-mono-xs text-on-surface/70 pb-md">Review status</th>
                      <th className="font-mono text-mono-xs text-on-surface/70 pb-md text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="border-b border-divider">
                        <td className="font-mono text-mono-sm tabular-nums text-on-surface pb-md">
                          {tx.transactionDate}
                        </td>
                        <td className="font-mono text-mono-sm tabular-nums text-on-surface pb-md">
                          {currency} {Number(tx.amount).toLocaleString()}
                        </td>
                        <td className="font-body text-body-sm text-on-surface pb-md">
                          {tx.payer} &rarr; {tx.payee}
                        </td>
                        <td className="font-mono text-mono-sm text-on-surface pb-md max-w-[34rem] truncate">
                          {tx.sourceExcerpt || '—'}
                        </td>
                        <td className="font-mono text-mono-sm text-on-surface pb-md">
                          {tx.reviewStatus}
                        </td>
                        <td className="pb-md">
                            <div className="flex flex-col gap-sm">
                              <input
                                id={`correction-${tx.id}`}
                                type="text"
                                value={corrections[tx.id] || ''}
                                onChange={(e) =>
                                  setCorrections({ ...corrections, [tx.id]: e.target.value })
                                }
                                placeholder="Corrected amount"
                                className="w-full md:w-48 min-h-[44px] bg-surface text-on-surface border border-border rounded-sm px-md font-mono text-mono-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                              />
                              <div className="flex flex-col gap-xs sm:flex-row">
                                <button
                                  type="button"
                                  disabled={reviewingId === tx.id}
                                  onClick={() => handleReviewTransaction(tx.id, 'confirmed')}
                                  className="shrink-0 w-auto min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-md inline-flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  disabled={reviewingId === tx.id}
                                  onClick={() => handleReviewTransaction(tx.id, 'corrected')}
                                  className="shrink-0 w-auto min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-md inline-flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  Correct
                                </button>
                                <button
                                  type="button"
                                  disabled={reviewingId === tx.id}
                                  onClick={() => handleReviewTransaction(tx.id, 'rejected')}
                                  className="shrink-0 w-auto min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-md inline-flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                        </td>
                      </tr>
                    ))}
                    {transactions.length === 0 && (
                      <tr>
                        <td colSpan={6} className="font-body text-body-sm text-on-surface/70 pb-lg">
                          No transactions available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {reconciliation && (
                <div className="mt-lg grid grid-cols-1 md:grid-cols-3 gap-lg border-t border-divider pt-lg">
                  <div className="flex flex-col gap-xs">
                    <span className="font-body text-body-sm text-on-surface/70">Claimed amount</span>
                    <span className="font-mono text-mono-sm tabular-nums text-on-surface">
                      {currency} {Number(reconciliation.claimedAmount).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex flex-col gap-xs">
                    <span className="font-body text-body-sm text-on-surface/70">Verified total</span>
                    <span className="font-mono text-mono-sm tabular-nums text-on-surface">
                      {currency} {Number(reconciliation.verifiedTotal).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex flex-col gap-xs">
                    <span className="font-body text-body-sm text-on-surface/70">Difference</span>
                    <span className="font-mono text-mono-sm tabular-nums text-on-surface">
                      {currency} {Number(reconciliation.difference).toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  )
}

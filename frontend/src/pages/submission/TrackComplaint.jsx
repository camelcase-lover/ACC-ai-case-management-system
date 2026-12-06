import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CASE_STATUSES } from '@/utils/constant'
import { trackComplaint } from '@/api/complaints.jsx'
import { uploadDocument } from '@/api/documents.jsx'
import { ApiError } from '@/api/client.jsx'
import { useLanguage } from '@/context/LanguageContext'

export default function TrackComplaint() {
  const { lang } = useLanguage()
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('id') || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [caseData, setCaseData] = useState(null)

  const fetchCase = async (reference) => {
    setLoading(true)
    setError(null)
    try {
      const data = await trackComplaint(reference)
      if (!data) {
        setError('NOT_FOUND')
        setCaseData(null)
      } else {
        setCaseData(data)
        setError(null)
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setError('NOT_FOUND')
      } else {
        setError(err.message || 'Failed to fetch case')
      }
      setCaseData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (query) {
      fetchCase(query)
    } else {
      setCaseData(null)
      setError(null)
    }
  }, [query])

  const handleLookup = (e) => {
    e.preventDefault()
    if (query) {
      fetchCase(query)
    }
  }

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file || !caseData) return
    try {
      await uploadDocument(caseData.reference, file)
      alert(lang === 'EN' ? 'Document uploaded successfully' : 'Hati imewekwa kwa mafanikio')
    } catch (err) {
      alert(lang === 'EN' ? 'Upload failed' : 'Upakiaji umekataliwa')
    }
  }

  const statusEntry = CASE_STATUSES.find((s) => s.key === caseData?.status)

  if (loading) {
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
                className="w-full md:w-80 min-h-[44px] bg-surface text-on-surface border border-border rounded-sm px-md py-sm font-mono text-mono-md tabular-nums focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              />
              <button
                type="submit"
                disabled={loading}
                className="shrink-0 w-full md:w-auto min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-lg inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Looking up...' : 'Lookup Case'}
              </button>
            </div>
          </section>
        </form>

        <div className="flex justify-center py-xl">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" aria-label="Loading" />
        </div>
      </div>
    )
  }

  if (!caseData) {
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
                className="w-full md:w-80 min-h-[44px] bg-surface text-on-surface border border-border rounded-sm px-md py-sm font-mono text-mono-md tabular-nums focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              />
              <button
                type="submit"
                className="shrink-0 w-full md:w-auto min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-lg inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background cursor-pointer"
              >
                Lookup Case
              </button>
            </div>
          </section>
        </form>

        {error === 'NOT_FOUND' && (
          <section className="bg-surface rounded-sm p-lg">
            <p className="font-body text-body-md text-on-surface">
              No case found matching reference "{query}". Please verify your case reference number and try again.
            </p>
          </section>
        )}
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
              className="w-full md:w-80 bg-surface text-on-surface border border-border rounded-sm px-md py-sm font-mono text-mono-md tabular-nums focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            />
            <button
              type="submit"
              className="shrink-0 w-full md:w-auto min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-md font-label text-label-lg inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background cursor-pointer"
            >
              Lookup Case
            </button>
          </div>
        </section>
      </form>

      <section className="bg-surface text-on-surface rounded-sm p-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-lg"
        style={{ borderLeft: '3px solid #0F3D2E' }}
      >
        <div className="flex flex-col gap-xs">
          <span className="font-mono text-mono-sm text-on-surface/70 uppercase tracking-wide">
            Case {caseData.reference}
          </span>
          <span className="font-title text-title-md text-on-surface">
            {caseData.status.replace(/_/g, ' ').toUpperCase()}
          </span>
          <span className="font-mono text-mono-sm text-on-surface">
            {new Date(caseData.submittedAt).toLocaleDateString('en-KE')}
          </span>
        </div>

        <div className="flex flex-col gap-xs ml-auto">
          <span className="font-body text-body-md text-on-surface">
            {caseData.advocateName}
          </span>
          <span className="font-mono text-mono-sm text-on-surface/70">
            {caseData.disputeCategory}
          </span>
        </div>
      </section>

      <section className="bg-surface rounded-sm p-lg mt-lg">
        <h2 className="font-title text-title-md text-on-surface">Case Progress</h2>
        <div className="flex flex-col gap-xs">
          {CASE_STATUSES.map((stage) => (
            <div key={stage.key} className="flex items-center gap-sm">
              <span
                className={`inline-block font-mono text-mono-sm px-sm py-xs rounded-sm ${
                  stage.active
                    ? 'bg-primary text-on-primary'
                    : stage.completed
                      ? 'bg-surface text-on-surface border border-primary'
                      : 'bg-surface text-on-surface border border-border'
                }`}
              >
                {stage.label}
              </span>
              <span className="font-mono text-mono-sm text-on-surface/70">
                {stage.step}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-surface rounded-sm p-lg flex flex-col gap-sm mt-lg">
        <h2 className="font-title text-title-md text-on-surface">
          Additional Document Requested
        </h2>
        <p className="font-body text-body-md text-on-surface">
          Attach your signed retainer or fee agreement to verify agreed legal fee deductions.
        </p>

        <div className="flex flex-col gap-sm shrink-0">
          <input id="upload-requested-doc" type="file" className="sr-only" onChange={handleUpload} />
          <button
            type="button"
            onClick={() => document.getElementById('upload-requested-doc')?.click()}
            className="w-full md:w-auto min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-md py-sm font-label text-label-md inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            Upload Document
          </button>
        </div>
      </section>
    </div>
  )
}
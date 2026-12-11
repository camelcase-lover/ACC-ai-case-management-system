import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import ResponseAlertDialog from '@/components/form/ResponseAlertDialog'
import ResponseContent from '@/components/form/ResponseContent'

function readStoredResponse() {
  try {
    const stored = sessionStorage.getItem('acc_last_submission_response')
    return stored ? JSON.parse(stored) : null
  } catch {
    return null
  }
}

export default function SubmissionResult() {
  const location = useLocation()
  const [result] = useState(() => location.state?.response
    ? {
        response: location.state.response,
        isError: Boolean(location.state.isError),
        status: location.state.status,
        draft: location.state.draft,
        evidenceFiles: location.state.evidenceFiles,
      }
    : readStoredResponse())
  const response = result?.response
  const isError = Boolean(result?.isError)
  const [dialogOpen, setDialogOpen] = useState(Boolean(response))

  useEffect(() => {
    if (location.state?.response) {
      try {
        sessionStorage.setItem('acc_last_submission_response', JSON.stringify({
          response: location.state.response,
          isError: Boolean(location.state.isError),
          status: location.state.status,
        }))
      } catch {
        // The response remains available in router state for this visit.
      }
    }
  }, [location.state])

  const reference = response?.complaint?.case_reference

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-lg px-md py-xl md:px-xl">
      <header className="flex flex-col gap-sm">
        <p className="font-label text-label-sm uppercase tracking-wide text-on-background/70">Complaint submission</p>
        <h1 className="font-headline text-headline-md text-on-background">
          {response ? (isError ? 'Submission needs attention' : 'Submission response') : 'Response unavailable'}
        </h1>
        {reference && (
          <p className="font-body text-body-md text-on-background">
            Reference: <span className="font-mono">{reference}</span>
          </p>
        )}
        <p className="font-body text-body-md text-on-background/70">
          {response
            ? isError
              ? 'The server returned details explaining why this complaint was not accepted. Review the complete response below, then return to your draft to make corrections.'
              : 'This page contains the complete response returned by the server, including analysis and document results.'
            : 'The response is no longer available in this browser session. Submit the complaint again to receive a new response.'}
        </p>
      </header>

      {response && (
        <section className="flex flex-col gap-md">
          <div className="flex flex-wrap items-center justify-between gap-md">
            <h2 className="font-headline text-headline-sm text-on-background">Response details</h2>
            <button type="button" onClick={() => setDialogOpen(true)} className="h-9 rounded bg-primary px-md font-label text-label-sm text-on-primary">
              Open response dialog
            </button>
          </div>
          <div className="max-h-[70vh] overflow-auto bg-surface p-lg">
            <ResponseContent response={response} />
          </div>
        </section>
      )}

      <footer className="flex flex-wrap gap-md border-t border-divider pt-md">
        {reference && !isError && (
          <Link to={`/track?id=${encodeURIComponent(reference)}`} className="inline-flex h-10 items-center rounded bg-primary px-md font-label text-label-sm text-on-primary">
            Track this complaint
          </Link>
        )}
        <Link
          to="/submit"
          state={{ draft: result?.draft, evidenceFiles: result?.evidenceFiles }}
          className="inline-flex h-10 items-center rounded border border-border px-md font-label text-label-sm text-on-background"
        >
          {isError ? 'Return to your draft' : 'Return to complaint form'}
        </Link>
      </footer>

      <ResponseAlertDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Response"
        response={response}
      />
    </main>
  )
}

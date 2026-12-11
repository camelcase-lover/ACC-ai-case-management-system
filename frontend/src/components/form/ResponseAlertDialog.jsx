import { useEffect } from 'react'
import ResponseContent from '@/components/form/ResponseContent'

export default function ResponseAlertDialog({ open, onClose, title = 'Response', response }) {
  useEffect(() => {
    if (!open) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-md"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="response-dialog-title"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded bg-surface p-lg"
      >
        <header className="flex items-start justify-between gap-md border-b border-divider pb-md">
          <h2 id="response-dialog-title" className="font-headline text-headline-sm text-on-surface">{title}</h2>
          <button type="button" onClick={onClose} className="h-9 rounded border border-border px-md font-label text-label-sm text-on-surface">
            Close
          </button>
        </header>
        <div className="mt-md overflow-auto" tabIndex={0}>
          <ResponseContent response={response} />
        </div>
      </section>
    </div>
  )
}

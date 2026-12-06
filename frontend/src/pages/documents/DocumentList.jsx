// src/pages/documents/DocumentList.jsx
// Document list component showing uploaded documents with OCR status.
// Plain JavaScript (no TypeScript).

export default function DocumentList({ documents = [], onStatusChange }) {
  return (
    <div className="flex flex-col gap-md">
      {documents.map((doc) => (
        <div key={doc.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-md pb-md border-b border-divider">
          <div className="flex flex-col gap-xs">
            <span className="font-mono text-mono-md text-on-surface break-all">{doc.originalFilename}</span>
            <span className="font-mono text-mono-sm tabular-nums text-on-surface">
              {Math.round(doc.sizeBytes / 1024)} KB
            </span>
          </div>
          <span
            className={`inline-block font-mono text-mono-sm px-sm py-xs rounded-sm self-start ${
              doc.processingStatus === 'completed'
                ? 'bg-primary text-on-primary'
                : doc.processingStatus === 'failed'
                  ? 'bg-surface text-on-surface border border-border'
                  : 'bg-surface text-on-surface border border-border'
            }`}
          >
            {doc.processingStatus.toUpperCase()}
          </span>
        </div>
      ))}
      {documents.length === 0 && (
        <div className="bg-surface rounded-sm p-lg">
          <p className="font-body text-body-md text-on-surface">No documents uploaded.</p>
        </div>
      )}
      {documents.length > 0 && documents[0].ocrExcerpt && (
        <div className="bg-background rounded-sm p-md">
          <p className="font-mono text-mono-sm text-on-background">{documents[0].ocrExcerpt}</p>
        </div>
      )}
    </div>
  )
}

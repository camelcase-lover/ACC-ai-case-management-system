export default function DocumentViewer({ documents }) {
  return (
    <div className="flex flex-col gap-md">
      {documents.map((doc) => (
        <div key={doc.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-md pb-md border-b border-divider">
          <div className="flex flex-col gap-xs">
            <span className="font-mono text-mono-md text-on-surface break-all">{doc.name}</span>
            <span className="font-mono text-mono-sm tabular-nums text-on-surface">{doc.size}</span>
          </div>
          <span className="inline-block bg-primary text-on-primary font-mono text-mono-sm px-sm py-xs rounded-sm self-start">
            OCR VERIFIED
          </span>
        </div>
      ))}
      {documents.length > 0 && (
        <div className="bg-background rounded-sm p-md">
          <p className="font-mono text-mono-sm text-on-background">
            {documents[0].ocrExcerpt || 'OCR content not available.'}
          </p>
        </div>
      )}
    </div>
  )
}

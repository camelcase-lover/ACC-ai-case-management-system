import { FileText, Trash2 } from 'lucide-react'

export default function FileUploader({ files, onRemove, onAdd }) {
  const handleFiles = (e) => {
    const newFiles = Array.from(e.target.files || [])
    if (newFiles.length) onAdd(newFiles)
    e.target.value = ''
  }

  return (
    <section aria-label="Upload supporting files" className="bg-surface border border-border rounded-sm p-md min-h-[168px] flex flex-col justify-between gap-md">
      <div className="flex flex-col gap-xs">
        <h2 className="font-title text-title-md text-on-surface">Add a document or photo</h2>
        <p className="font-body text-body-sm text-muted">
          Allowed: PDF, JPG, or PNG. Max 10 MB per file.
        </p>
      </div>
      <label className="min-h-[52px] w-fit self-end bg-primary text-on-primary border border-primary rounded-sm px-lg py-md font-label text-label-lg inline-flex items-center justify-center cursor-pointer hover:opacity-90 focus-within:outline-none focus-within:ring-2 focus-within:ring-primary">
        Attach files
        <input
          aria-label="Files"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          multiple
          className="sr-only"
          onChange={handleFiles}
        />
      </label>
      {files.length > 0 && (
        <section aria-label="Uploaded files" className="flex flex-col gap-xs">
          <h2 className="font-label text-label-sm uppercase tracking-wide text-muted">
            Uploaded files ({files.length})
          </h2>
          <ul className="flex flex-col gap-xs">
            {files.map((file) => (
              <li key={file.id} className="bg-surface border border-border rounded-sm px-sm py-1.5 flex items-center justify-between gap-sm">
                <div className="min-w-0 flex items-center gap-sm">
                  <FileText aria-hidden="true" size={18} strokeWidth={1.8} className="text-primary shrink-0" />
                  <div className="min-w-0 flex flex-col">
                    <span className="font-label text-sm leading-5 text-on-surface truncate">{file.name}</span>
                    <span className="font-mono text-xs leading-4 text-muted tabular-nums">
                      {file.size}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => onRemove(file.id)}
                  className="min-w-[36px] min-h-[36px] text-error rounded-sm inline-flex items-center justify-center hover:bg-error-container focus:outline-none focus:ring-2 focus:ring-error shrink-0 cursor-pointer"
                >
                  <Trash2 aria-hidden="true" size={17} strokeWidth={1.8} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  )
}

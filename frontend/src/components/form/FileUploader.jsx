const DeleteIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862A2 2 0 015 19.142l-.867-12.142A2 2 0 015.055 5H19z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 12v2m0 2v2m0-2v-2m-1-5h12v-1a2 2 0 00-2-2H12a2 2 0 00-2 2v1z" />
  </svg>
)

export default function FileUploader({ files, onRemove, onAdd }) {
  const handleFiles = (e) => {
    const newFiles = Array.from(e.target.files || [])
    if (newFiles.length) onAdd(newFiles)
    e.target.value = ''
  }

  return (
    <section aria-label="Upload supporting files" className="bg-surface border border-border rounded-sm p-md flex flex-col gap-md">
      <div className="flex flex-col gap-xs">
        <h2 className="font-title text-title-md text-on-surface">Add a document or photo</h2>
        <p className="font-body text-body-sm text-muted">
          Allowed: PDF, JPG, or PNG. Max 10 MB per file.
        </p>
      </div>
      <label className="min-h-[52px] w-full bg-primary text-on-primary border border-primary rounded-sm px-lg py-md font-label text-label-lg inline-flex items-center justify-center cursor-pointer hover:opacity-90 focus-within:outline-none focus-within:ring-2 focus-within:ring-primary">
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
        <section aria-label="Uploaded files" className="flex flex-col gap-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-label text-label-md uppercase tracking-wide text-muted">
              Uploaded files ({files.length})
            </h2>
          </div>
          <ul className="flex flex-col gap-sm">
            {files.map((file) => (
              <li key={file.id} className="bg-surface border border-border rounded-sm p-sm pl-md flex items-center justify-between gap-sm">
                <div className="min-w-0 flex items-center gap-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true" className="material-symbols-outlined text-[22px] text-primary shrink-0">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <div className="min-w-0 flex flex-col">
                    <span className="font-label text-label-lg text-on-surface truncate">{file.name}</span>
                    <span className="font-mono text-mono-sm text-muted tabular-nums">
                      {file.size}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => onRemove(file.id)}
                  className="min-w-[44px] min-h-[44px] text-error rounded-sm inline-flex items-center justify-center hover:bg-error-container focus:outline-none focus:ring-2 focus:ring-error shrink-0 cursor-pointer"
                >
                  <DeleteIcon />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  )
}

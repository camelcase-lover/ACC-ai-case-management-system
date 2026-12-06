import { useRef } from 'react'

const CameraIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86c.97 0 1.37.614 1.282 1.09l.812 1.22a2 2 0 001.664.89h.93a2 2 0 012 2c0 1.134-.855 2.058-1.93 2.163a2 2 0 01-1.664.89l-.812-1.22A2 2 0 0013.24 7h-.93c-.97 0-1.37.614-1.282 1.09l.812 1.22a2 2 0 011.664-.89h-.93a2 2 0 01-2 2c0 1.134-.855 2.058-1.93 2.163a2 2 0 01-1.664.89l-.812-1.22A2 2 0 007.07 11H5a2 2 0 01-2-2c0-1.134.855-2.058 1.93-2.163zm0 0a2 2 0 00-1.93-2.163A2 2 0 013 9c0 1.134-.855 2.058-1.93 2.163a2 2 0 01-1.664.89l-.812-1.22A2 2 0 007.07 11H5z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7h2a2 2 0 012 2v5a2 2 0 01-2 2h-2a2 2 0 01-2-2V9a2 2 0 012-2zm0 0v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2a2 2 0 012-2h2a2 2 0 012 2z" />
  </svg>
)

const GalleryIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
)

const UploadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
)

const DeleteIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862A2 2 0 015 19.142l-.867-12.142A2 2 0 015.055 5H19z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 12v2m0 2v2m0-2v-2m-1-5h12v-1a2 2 0 00-2-2H12a2 2 0 00-2 2v1z" />
  </svg>
)

export default function FileUploader({ files, onRemove, onAdd }) {
  const cameraInputRef = useRef(null)
  const galleryInputRef = useRef(null)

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
      <div className="grid grid-cols-3 gap-sm">
        <button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          className="min-h-[72px] bg-background text-on-surface border border-border rounded-sm p-sm font-label text-label-md flex flex-col items-center justify-center gap-xs transition-colors duration-state-change ease-state-change hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
        >
          <CameraIcon />
          <span>Camera</span>
        </button>
        <button
          type="button"
          onClick={() => galleryInputRef.current?.click()}
          className="min-h-[72px] bg-background text-on-surface border border-border rounded-sm p-sm font-label text-label-md flex flex-col items-center justify-center gap-xs transition-colors duration-state-change ease-state-change hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
        >
          <GalleryIcon />
          <span>Gallery</span>
        </button>
        <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={handleFiles} />
        <input ref={galleryInputRef} type="file" accept="image/*" multiple className="sr-only" onChange={handleFiles} />
        <label className="min-h-[72px] bg-background text-on-surface border border-border rounded-sm p-sm font-label text-label-md flex flex-col items-center justify-center gap-xs transition-colors duration-state-change ease-state-change hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer">
          <UploadIcon />
          <span>Files</span>
          <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" multiple className="sr-only" onChange={handleFiles} />
        </label>
      </div>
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

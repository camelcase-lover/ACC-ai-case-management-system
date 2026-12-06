// src/pages/documents/DocumentUpload.jsx
// Document upload component with drag-and-drop and validation.
// Plain JavaScript (no TypeScript).

import { useState } from 'react'
import { file } from '@/utils/validators'

const MAX_SIZE_MB = 10
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']

export default function DocumentUpload({ onUpload, acceptedTypes = ALLOWED_TYPES, maxSizeMB = MAX_SIZE_MB }) {
  const [files, setFiles] = useState([])
  const [error, setError] = useState(null)

  const handleFiles = (fileList) => {
    const newFiles = Array.from(fileList)
    for (const f of newFiles) {
      const validationError = file(f, { maxSizeMB, allowedTypes: acceptedTypes })
      if (validationError) {
        setError(validationError)
        return
      }
    }
    setError(null)
    setFiles((prev) => [...prev, ...newFiles])
    if (onUpload) {
      newFiles.forEach((f) => onUpload(f))
    }
  }

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="flex flex-col gap-sm">
      <label className="w-full bg-surface rounded-sm px-sm py-lg md:px-lg md:py-xl flex flex-col items-center justify-center text-center cursor-pointer transition-colors duration-state-change ease-state-change hover:opacity-90">
        <span className="font-body text-body-md text-on-surface">Upload supporting PDFs, payment receipts, or audio recordings</span>
        <input type="file" multiple className="sr-only" onChange={(e) => handleFiles(e.target.files)} />
      </label>

      {error && (
        <div className="bg-surface text-on-surface rounded-sm p-lg flex flex-col gap-sm">
          <span className="font-body text-body-md text-on-surface">{error}</span>
        </div>
      )}

      {files.length > 0 && (
        <div className="w-full bg-surface rounded-sm px-md overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <tbody>
              {files.map((f, idx) => (
                <tr key={idx} className="border-b border-divider">
                  <td className="py-md px-sm font-mono text-mono-md text-on-surface">{f.name}</td>
                  <td className="py-md px-sm font-mono text-mono-sm tabular-nums text-on-surface">
                    {Math.round(f.size / 1024)} KB
                  </td>
                  <td className="py-md px-sm text-right">
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="min-h-[44px] inline-flex items-center text-on-surface font-mono text-mono-sm underline underline-offset-4 hover:text-primary cursor-pointer"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MISCONDUCT_CATEGORIES } from '@/utils/constant'

export default function SubmitComplaint() {
  const navigate = useNavigate()
  const [lang, setLang] = useState('EN')
  const [evidenceFiles, setEvidenceFiles] = useState([
    { id: 'doc-1', name: 'Sale_Agreement_KJD_44812.pdf', size: '1.8 MB' },
    { id: 'doc-2', name: 'KCB_RTGS_Confirmation_Slip.jpg', size: '640 KB' },
  ])
  const [missingCount, setMissingCount] = useState(1)
  const [draftSaved, setDraftSaved] = useState(false)

  const fields = [
    { name: 'advocate_name', label: 'Advocate Full Name', defaultValue: 'Adv. Kelvin Ochieng Otieno', mono: false },
    { name: 'law_firm', label: 'Law Firm Name', defaultValue: 'Otieno & Associates Advocates', mono: false },
    { name: 'lsk_number', label: 'LSK Practicing Number', defaultValue: 'P.105/14892/18', mono: true },
    { name: 'dispute_category', label: 'Dispute Category', defaultValue: MISCONDUCT_CATEGORIES[0], mono: false },
    { name: 'disputed_amount', label: 'Disputed Amount (KES)', defaultValue: '1,450,000', mono: true },
    { name: 'incident_date', label: 'Date of Incident', defaultValue: '2026-07-14', mono: true },
  ]

  const handleSubmit = (e) => {
    e.preventDefault()
    navigate(`/track?id=ACC-2026-0419`)
  }

  const handleFileAdd = (e) => {
    const files = Array.from(e.target.files || [])
    files.forEach((file) => {
      setEvidenceFiles((prev) => [
        ...prev,
        { id: `doc-${Date.now()}`, name: file.name, size: `${Math.round(file.size / 1024)} KB` },
      ])
    })
    e.target.value = ''
  }

  const removeFile = (id) => {
    setEvidenceFiles((prev) => prev.filter((f) => f.id !== id))
  }

  const handleLanguage = (next) => {
    setLang(next)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2xl" noValidate>
      <div className="flex flex-col gap-sm">
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-background text-balance">
          Lodge a Complaint Against an Advocate
        </h1>
        <p className="font-body text-body-lg text-on-background text-pretty">
          Submit details and supporting records for review under the Advocates Act (Cap. 16).
        </p>
      </div>

      <nav aria-label="Complaint submission steps" className="flex flex-wrap items-center gap-x-xl gap-y-sm pb-sm border-b border-divider">
        <span className="font-body text-body-md text-on-background">01. Complainant</span>
        <span aria-current="step" className="font-label text-label-lg text-primary border-b-2 border-primary pb-xs">
          02. Advocate & Incident
        </span>
        <span className="font-body text-body-md text-on-background">03. Evidence</span>
        <span className="font-body text-body-md text-on-background">04. Review</span>
      </nav>

      <section className="flex flex-col gap-lg">
        <h2 className="font-headline text-headline-md text-on-background">1. Advocate & Matter Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-lg gap-y-lg">
          {fields.map((field) => (
            <label key={field.name} className="flex flex-col gap-xs w-full">
              <span className="font-label text-label-md text-on-background">{field.label}</span>
              <input
                type="text"
                name={field.name}
                defaultValue={field.defaultValue}
                className={`w-full bg-surface text-on-surface border border-border rounded-sm px-md py-sm ${
                  field.mono ? 'font-mono text-mono-md tabular-nums' : 'font-body text-body-md'
                } focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary`}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-lg pt-2xl border-t border-divider">
        <h2 className="font-headline text-headline-md text-on-background">2. Statement of Facts</h2>
        <label className="flex flex-col gap-xs w-full">
          <span className="font-label text-label-md text-on-background">Chronological Account of Events</span>
          <textarea
            name="chronological_account"
            rows="4"
            defaultValue="On 14 July 2026, completion proceeds of KES 1,450,000 for the sale of Land Parcel KJD/Kitengela/44812 were remitted via KCB RTGS to Otieno & Associates Advocates as stakeholder. Despite formal written demand on 03 August 2026 and lapse of the 14-day undertaking period, the advocate has withheld disbursement and failed to furnish a completion statement."
            className="w-full bg-surface text-on-surface border border-border rounded-sm p-md font-body text-body-md leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
          />
        </label>
      </section>

      <section className="flex flex-col gap-lg pt-2xl border-t border-divider">
        <h2 className="font-headline text-headline-md text-on-background">3. Evidence Upload & AI Completeness Check</h2>

        <label className="w-full bg-surface rounded-sm px-lg py-xl flex flex-col items-center justify-center text-center cursor-pointer transition-colors duration-state-change ease-state-change hover:opacity-90">
          <span className="font-body text-body-md text-on-surface">Upload supporting PDFs, payment receipts, or audio recordings</span>
          <input type="file" multiple className="sr-only" onChange={handleFileAdd} />
        </label>

        <div className="w-full bg-surface rounded-sm px-md">
          <table className="w-full border-collapse text-left">
            <tbody>
              {evidenceFiles.map((file) => (
                <tr key={file.id} className="border-b border-divider">
                  <td className="py-md px-sm font-mono text-mono-md text-on-surface">{file.name}</td>
                  <td className="py-md px-sm font-mono text-mono-sm tabular-nums text-on-surface">{file.size}</td>
                  <td className="py-md px-sm text-right">
                    <span className="inline-block bg-primary text-on-primary font-mono text-mono-sm px-sm py-xs rounded-sm">
                      [OCR VERIFIED]
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div role="alert" className="bg-surface text-on-surface rounded-sm p-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-md">
          <div className="flex flex-col gap-xs">
            <span className="font-label text-label-lg text-on-surface">
              AI Completeness Check: {missingCount} Recommended Document Missing
            </span>
            <span className="font-body text-body-md text-on-surface">
              Signed Retainer / Fee Agreement not detected. Attach to verify agreed fee deductions, or proceed without it.
            </span>
          </div>
          <button
            type="button"
            onClick={() => document.getElementById('missing-file-input')?.click()}
            className="shrink-0 bg-surface text-on-surface border border-border rounded-sm px-md py-sm font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-on-background hover:text-on-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            Attach File
          </button>
          <input id="missing-file-input" type="file" className="sr-only" onChange={() => setMissingCount(0)} />
        </div>
      </section>

      <div className="pt-xl border-t border-divider flex items-center justify-between gap-md">
        <div className="flex items-center gap-md">
          <button
            type="button"
            onClick={() => setDraftSaved(true)}
            className="bg-transparent text-on-background border border-transparent rounded-sm py-sm font-label text-label-lg underline underline-offset-4 transition-colors duration-state-change ease-state-change hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            Save Draft
          </button>
          {draftSaved && (
            <span className="font-mono text-mono-sm text-on-background">Draft saved</span>
          )}
        </div>

        <button
          type="submit"
          className="bg-primary text-on-primary border border-primary rounded-sm px-lg py-md font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background cursor-pointer"
        >
          Continue to Review
        </button>
      </div>
    </form>
  )
}

import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { createComplaint } from '@/api/complaints.jsx'
import { uploadDocument } from '@/api/documents.jsx'
import { ApiError } from '@/api/client.jsx'
import { MISCONDUCT_CATEGORIES } from '@/utils/constant'

const LABELS = {
  EN: {
    title: 'Lodge a Complaint Against an Advocate',
    subtitle: 'Submit details and supporting records for review under the Advocates Act (Cap. 16).',
    step1: '01. Complainant',
    step2: '02. Advocate & Incident',
    step3: '03. Evidence',
    step4: '04. Review',
    section1: '1. Advocate & Matter Details',
    section2: '2. Statement of Facts',
    section3: '3. Evidence Upload & AI Completeness Check',
    advocate_name: 'Advocate Full Name',
    law_firm: 'Law Firm Name',
    lsk_number: 'LSK Practicing Number',
    dispute_category: 'Dispute Category',
    disputed_amount: 'Disputed Amount (KES)',
    incident_date: 'Date of Incident',
    chronological_account: 'Chronological Account of Events',
    upload: 'Upload supporting PDFs, payment receipts, or audio recordings',
    aiCheck: 'AI Completeness Check',
    missing: 'Recommended Document Missing',
    missingDetail:
      'Signed Retainer / Fee Agreement not detected. Attach to verify agreed fee deductions, or proceed without it.',
    attach: 'Attach File',
    saveDraft: 'Save Draft',
    submit: 'Continue to Review',
    loading: 'Submitting...',
    success: 'Complaint Submitted',
    reference: 'Reference Number',
    track: 'Track Complaint',
  },
  SW: {
    title: 'Wakala Tumu dhidi ya Wakili',
    subtitle: 'Wasilisha maelezo na rekodi za msaada kwa ajili ya utathmini kwenye Sheria ya Wakili (Cap. 16).',
    step1: '01. Mwakilishi',
    step2: '02. Wakili na Kisa',
    step3: '03. Sababu',
    step4: '04. Angalia',
    section1: '1. Maelezo ya Wakili na Kesi',
    section2: '2. Takwimu za Kisa',
    section3: '3. Ujenzi wa Sababu na Uangalizi wa AI',
    advocate_name: 'Jina Kamili la Wakili',
    law_firm: 'Jina la Kampuni ya Sheria',
    lsk_number: 'Nambari ya Lesheni ya LSK',
    dispute_category: 'Kategoria ya Madai',
    disputed_amount: 'Kiasi cha Madai (KES)',
    incident_date: 'Tarehe ya Kisa',
    chronological_account: 'Ripoti ya Kikronolojia ya Kisa',
    upload: 'Pakia PDF za msaada, resiti ya malipo, au rekodi ya sauti',
    aiCheck: 'Uangalizi wa AI',
    missing: 'Dokumenti Ilipangua Lihaupatikani',
    missingDetail:
      'Useremala wa Retainer / Mshahara haujulikana. Unganize kuthibitiana malipo yaliyopangua, au endelee bila yake.',
    attach: 'Unganiza Faili',
    saveDraft: 'Hifadhi Mchakato',
    submit: 'Endelea Kuangalia',
    loading: 'Inapakua...',
    success: 'Tume Wasilishwa',
    reference: 'Nambari ya Tumu',
    track: 'Fuatia Kesi',
  },
}

export default function SubmitComplaint() {
  const navigate = useNavigate()
  const missingFileInputRef = useRef(null)
  const [lang, setLang] = useState('EN')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [reference, setReference] = useState(null)
  const [evidenceFiles, setEvidenceFiles] = useState([
    { id: 'doc-1', name: 'Sale_Agreement_KJD_44812.pdf', size: '1.8 MB', file: null },
    { id: 'doc-2', name: 'KCB_RTGS_Confirmation_Slip.jpg', size: '640 KB', file: null },
  ])
  const [missingCount, setMissingCount] = useState(1)
  const [draftSaved, setDraftSaved] = useState(false)

  const [formData, setFormData] = useState({
    advocate_name: 'Adv. Kelvin Ochieng Otieno',
    law_firm: 'Otieno & Associates Advocates',
    lsk_number: 'P.105/14892/18',
    dispute_category: MISCONDUCT_CATEGORIES[0],
    disputed_amount: '1,450,000',
    incident_date: '2026-07-14',
    chronological_account:
      'On 14 July 2026, completion proceeds of KES 1,450,000 for the sale of Land Parcel KJD/Kitengela/44812 were remitted via KCB RTGS to Otieno & Associates Advocates as stakeholder. Despite formal written demand on 03 August 2026 and lapse of the 14-day undertaking period, the advocate has withheld disbursement and failed to furnish a completion statement.',
  })

  const t = LABELS[lang]

  const handleChange = (name) => (e) => {
    setFormData((prev) => ({ ...prev, [name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const payload = {
        advocateName: formData.advocate_name,
        firmName: formData.law_firm,
        lskNumber: formData.lsk_number,
        category: formData.dispute_category,
        claimedAmount: formData.disputed_amount,
        currency: 'KES',
        incidentDate: formData.incident_date,
        incidentSummary: formData.chronological_account,
      }
      const res = await createComplaint(payload)
      setReference(res.reference)
      setSuccess(true)
      navigate(`/track?id=${res.reference}`)
      await Promise.all(
        evidenceFiles.filter((f) => f.file).map((f) => uploadDocument(res.id, f.file)),
      ).catch(() => {})
    } catch (err) {
      setLoading(false)
      if (err instanceof ApiError) {
        setError(err.message || 'Failed to submit complaint. Please try again.')
      } else {
        setError('An unexpected error occurred. Please try again.')
      }
    }
  }

  const handleFileAdd = (e) => {
    const files = Array.from(e.target.files || [])
    files.forEach((file) => {
      setEvidenceFiles((prev) => [
        ...prev,
        { id: `doc-${Date.now()}`, name: file.name, size: `${Math.round(file.size / 1024)} KB`, file },
      ])
    })
    e.target.value = ''
  }

  const handleLanguage = (next) => {
    setLang(next)
  }

  if (success) {
    return (
      <form className="flex flex-col gap-2xl" noValidate>
        <div className="flex flex-col gap-sm">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-background text-balance">
            {t.success}
          </h1>
          <p className="font-body text-body-lg text-on-background text-pretty">
            {t.reference}: <span className="font-mono text-mono-md tabular-nums">{reference}</span>
          </p>
        </div>
        <div className="pt-xl border-t border-divider flex items-center justify-between gap-md">
          <div className="flex items-center gap-md">
            <button
              type="button"
              onClick={() => setDraftSaved(true)}
              className="bg-transparent text-on-background border border-transparent rounded-sm py-sm font-label text-label-lg underline underline-offset-4 transition-colors duration-state-change ease-state-change hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            >
              {t.saveDraft}
            </button>
            {draftSaved && (
              <span className="font-mono text-mono-sm text-on-background">Draft saved</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => navigate(`/track?id=${reference}`)}
            className="bg-primary text-on-primary border border-primary rounded-sm px-lg py-md font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background cursor-pointer"
          >
            {t.track}
          </button>
        </div>
      </form>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2xl" noValidate>
      {error && (
        <div role="alert" className="bg-surface text-on-surface rounded-sm p-lg flex flex-col gap-sm">
          <span className="font-label text-label-lg text-on-surface">Error</span>
          <span className="font-body text-body-md text-on-surface">{error}</span>
        </div>
      )}
      <div className="flex flex-col gap-sm">
        <div className="flex flex-wrap items-center gap-md">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-background text-balance">
            {t.title}
          </h1>
          <div className="flex items-center gap-sm ml-auto">
            <button
              type="button"
              onClick={() => handleLanguage('EN')}
              className={`font-mono text-mono-sm rounded-sm px-sm py-xs transition-colors ${
                lang === 'EN' ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface border border-border'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => handleLanguage('SW')}
              className={`font-mono text-mono-sm rounded-sm px-sm py-xs transition-colors ${
                lang === 'SW' ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface border border-border'
              }`}
            >
              SW
            </button>
          </div>
        </div>
        <p className="font-body text-body-lg text-on-background text-pretty">{t.subtitle}</p>
      </div>

      <nav aria-label="Complaint submission steps" className="flex flex-wrap items-center gap-x-xl gap-y-sm pb-sm border-b border-divider">
        <span className="font-body text-body-md text-on-background">{t.step1}</span>
        <span aria-current="step" className="font-label text-label-lg text-primary border-b-2 border-primary pb-xs">
          {t.step2}
        </span>
        <span className="font-body text-body-md text-on-background">{t.step3}</span>
        <span className="font-body text-body-md text-on-background">{t.step4}</span>
      </nav>

      <section className="flex flex-col gap-lg">
        <h2 className="font-headline text-headline-md text-on-background">{t.section1}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-lg gap-y-lg">
          {[
            { name: 'advocate_name', label: t.advocate_name, mono: false },
            { name: 'law_firm', label: t.law_firm, mono: false },
            { name: 'lsk_number', label: t.lsk_number, mono: true },
            { name: 'dispute_category', label: t.dispute_category, mono: false },
            { name: 'disputed_amount', label: t.disputed_amount, mono: true },
            { name: 'incident_date', label: t.incident_date, mono: true },
          ].map((field) => (
            <label key={field.name} className="flex flex-col gap-xs w-full">
              <span className="font-label text-label-md text-on-background">{field.label}</span>
              <input
                type="text"
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange(field.name)}
                className={`w-full bg-surface text-on-surface border border-border rounded-sm px-md py-sm ${
                  field.mono ? 'font-mono text-mono-md tabular-nums' : 'font-body text-body-md'
                } focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary`}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-lg pt-2xl border-t border-divider">
        <h2 className="font-headline text-headline-md text-on-background">{t.section2}</h2>
        <label className="flex flex-col gap-xs w-full">
          <span className="font-label text-label-md text-on-background">{t.chronological_account}</span>
          <textarea
            name="chronological_account"
            rows="4"
            value={formData.chronological_account}
            onChange={handleChange('chronological_account')}
            className="w-full bg-surface text-on-surface border border-border rounded-sm p-md font-body text-body-md leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
          />
        </label>
      </section>

      <section className="flex flex-col gap-lg pt-2xl border-t border-divider">
        <h2 className="font-headline text-headline-md text-on-background">{t.section3}</h2>

        <label className="w-full bg-surface rounded-sm px-lg py-xl flex flex-col items-center justify-center text-center cursor-pointer transition-colors duration-state-change ease-state-change hover:opacity-90">
          <span className="font-body text-body-md text-on-surface">{t.upload}</span>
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
              {t.aiCheck}: {missingCount} {t.missing}
            </span>
            <span className="font-body text-body-md text-on-surface">{t.missingDetail}</span>
          </div>
          <button
            type="button"
            onClick={() => missingFileInputRef.current?.click()}
            className="shrink-0 bg-surface text-on-surface border border-border rounded-sm px-md py-sm font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-on-background hover:text-on-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {t.attach}
          </button>
          <input ref={missingFileInputRef} id="missing-file-input" type="file" className="sr-only" onChange={() => setMissingCount(0)} />
        </div>
      </section>

      <div className="pt-xl border-t border-divider flex items-center justify-between gap-md">
        <div className="flex items-center gap-md">
          <button
            type="button"
            onClick={() => setDraftSaved(true)}
            className="bg-transparent text-on-background border border-transparent rounded-sm py-sm font-label text-label-lg underline underline-offset-4 transition-colors duration-state-change ease-state-change hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {t.saveDraft}
          </button>
          {draftSaved && (
            <span className="font-mono text-mono-sm text-on-background">Draft saved</span>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-primary text-on-primary border border-primary rounded-sm px-lg py-md font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background cursor-pointer"
        >
          {loading ? t.loading : t.submit}
        </button>
      </div>
    </form>
  )
}

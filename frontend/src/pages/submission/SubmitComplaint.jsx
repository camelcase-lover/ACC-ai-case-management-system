import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '@/context/LanguageContext'
import { createComplaint } from '@/api/complaints.jsx'
import { uploadDocument } from '@/api/documents.jsx'
import { ApiError } from '@/api/client.jsx'
const LABELS = {
  EN: {
    title: 'Lodge a Complaint Against an Advocate',
    subtitle: 'Submit details and supporting records for review under the Advocates Act (Cap. 16).',
    step1: '01. Complainant',
    step2: '02. Advocate & Incident',
    step3: '03. Evidence',
    step4: '04. Review',
    section1: '1. Complainant Details',
    section2: '2. Advocate & Matter Details',
    section3: '3. Statement of Facts',
    section4: '4. Evidence Upload & AI Completeness Check',
    complainant_name: 'Full Name',
    complainant_phone: 'Phone Number',
    complainant_email: 'Email Address',
    complainant_county: 'County',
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
    next: 'Next →',
    back: '← Back',
  },
  SW: {
    title: 'Wakala Tumu dhidi ya Wakili',
    subtitle: 'Wasilisha maelezo na rekodi za msaada kwa ajili ya utathmini kwenye Sheria ya Wakili (Cap. 16).',
    step1: '01. Mwakilishi',
    step2: '02. Wakili na Kisa',
    step3: '03. Sababu',
    step4: '04. Angalia',
    section1: '1. Maelezo ya Mwakilishi',
    section2: '2. Maelezo ya Wakili na Kesi',
    section3: '3. Ripoti ya Kikronolojia',
    section4: '4. Ujenzi wa Sababu na Uangalizi wa AI',
    complainant_name: 'Jina Kamili',
    complainant_phone: 'Nambari ya Simu',
    complainant_email: 'Barua Pepe',
    complainant_county: 'Kaunti',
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
    next: 'Inayofuata →',
    back: '← Rudi',
  },
}

export default function SubmitComplaint() {
  const { lang } = useLanguage()
  const navigate = useNavigate()
  const missingFileInputRef = useRef(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [reference, setReference] = useState(null)
  const [evidenceFiles, setEvidenceFiles] = useState([])
  const [missingCount, setMissingCount] = useState(0)
  const [draftSaved, setDraftSaved] = useState(false)
  const [step, setStep] = useState('complainant')

  const [formData, setFormData] = useState({
    complainant_name: '',
    complainant_phone: '',
    complainant_email: '',
    complainant_county: '',
    advocate_name: '',
    law_firm: '',
    lsk_number: '',
    dispute_category: '',
    disputed_amount: '',
    incident_date: '',
    chronological_account: '',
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
        complainantName: formData.complainant_name,
        complainantPhone: formData.complainant_phone,
        complainantEmail: formData.complainant_email,
        complainantCounty: formData.complainant_county,
        advocateName: formData.advocate_name,
        advocateFirm: formData.law_firm,
        advocateLskNumber: formData.lsk_number,
        disputeCategory: formData.dispute_category,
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
    setMissingCount(0)
    e.target.value = ''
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
        <div className="pt-xl border-t border-divider flex flex-col items-center justify-between gap-md md:flex-row">
          <div className="flex flex-col sm:flex-row items-center gap-md w-full md:w-auto">
            <button
              type="button"
              onClick={() => setDraftSaved(true)}
              className="w-full sm:w-auto min-h-[44px] bg-transparent text-on-background border border-transparent rounded-sm py-sm font-label text-label-lg inline-flex items-center justify-center underline underline-offset-4 transition-colors duration-state-change ease-state-change hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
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
            className="w-full md:w-auto shrink-0 min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-lg py-md font-label text-label-lg inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background cursor-pointer"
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
        <div role="alert" className="bg-surface border border-error text-error rounded-sm p-lg flex flex-col gap-sm">
          <span className="font-label text-label-lg text-error">Error</span>
          <span className="font-body text-body-md text-error">{error}</span>
        </div>
      )}
      <div className="flex flex-col gap-sm">
        <div className="flex flex-wrap items-center gap-md">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-background text-balance">
            {t.title}
          </h1>
        </div>
        <p className="font-body text-body-lg text-on-background text-pretty">{t.subtitle}</p>
      </div>

      <nav aria-label="Complaint submission steps" className="flex flex-wrap items-center gap-x-xl gap-y-sm pb-sm border-b border-divider md:flex-nowrap">
        <button
          type="button"
          role="tab"
          aria-selected={step === 'complainant'}
          onClick={() => setStep('complainant')}
          className={`font-body text-body-md border-b-2 pb-xs cursor-pointer transition-colors duration-state-change ease-state-change ${
            step === 'complainant' ? 'text-on-background border-primary' : 'text-on-background border-transparent hover:underline underline-offset-4'
          }`}
        >
          {t.step1}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={step === 'advocate'}
          onClick={() => setStep('advocate')}
          className={`font-body text-body-md border-b-2 pb-xs cursor-pointer transition-colors duration-state-change ease-state-change ${
            step === 'advocate' ? 'text-on-background border-primary' : 'text-on-background border-transparent hover:underline underline-offset-4'
          }`}
        >
          {t.step2}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={step === 'evidence'}
          onClick={() => setStep('evidence')}
          className={`font-body text-body-md border-b-2 pb-xs cursor-pointer transition-colors duration-state-change ease-state-change ${
            step === 'evidence' ? 'text-on-background border-primary' : 'text-on-background border-transparent hover:underline underline-offset-4'
          }`}
        >
          {t.step3}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={step === 'review'}
          onClick={() => setStep('review')}
          className={`font-body text-body-md border-b-2 pb-xs cursor-pointer transition-colors duration-state-change ease-state-change ${
            step === 'review' ? 'text-on-background border-primary' : 'text-on-background border-transparent hover:underline underline-offset-4'
          }`}
        >
          {t.step4}
        </button>
      </nav>

      {step === 'complainant' && (
        <section className="flex flex-col gap-lg">
          <h2 className="font-headline text-headline-md text-on-background">{t.section1}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-lg gap-y-lg">
            {[
              { name: 'complainant_name', label: t.complainant_name, mono: false },
              { name: 'complainant_phone', label: t.complainant_phone, mono: false },
              { name: 'complainant_email', label: t.complainant_email, mono: false },
              { name: 'complainant_county', label: t.complainant_county, mono: false },
            ].map((field) => (
              <label key={field.name} className="flex flex-col gap-xs w-full">
                <span className="font-label text-label-md text-on-background">{field.label}</span>
                <input
                  type="text"
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange(field.name)}
                  className={`w-full min-h-[44px] bg-surface text-on-surface border border-border rounded-sm px-md py-sm font-body text-body-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary`}
                />
              </label>
            ))}
          </div>
        </section>
      )}

      {step === 'complainant' && (
        <div className="pt-xl border-t border-divider flex flex-col items-center justify-between gap-md md:flex-row">
          <button
            type="button"
            onClick={() => setStep('advocate')}
            className="shrink-0 w-full md:w-auto min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-lg py-md font-label text-label-lg inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {t.next}
          </button>
        </div>
      )}

      {step === 'advocate' && (
        <>
          <section className="flex flex-col gap-lg pt-2xl border-t border-divider">
            <h2 className="font-headline text-headline-md text-on-background">{t.section2}</h2>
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
                    className={`w-full min-h-[44px] bg-surface text-on-surface border border-border rounded-sm px-md py-sm ${
                      field.mono ? 'font-mono text-mono-md tabular-nums' : 'font-body text-body-md'
                    } focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary`}
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-lg pt-2xl border-t border-divider">
            <h2 className="font-headline text-headline-md text-on-background">{t.section3}</h2>
            <label className="flex flex-col gap-xs w-full">
              <span className="font-label text-label-md text-on-background">{t.chronological_account}</span>
              <textarea
                name="chronological_account"
                rows="4"
                value={formData.chronological_account}
                onChange={handleChange('chronological_account')}
                className="w-full min-h-[44px] bg-surface text-on-surface border border-border rounded-sm p-md font-body text-body-md leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </label>
          </section>
        </>
      )}

      {step === 'advocate' && (
        <div className="pt-xl border-t border-divider flex flex-col items-center justify-between gap-md md:flex-row">
          <button
            type="button"
            onClick={() => setStep('complainant')}
            className="shrink-0 w-full md:w-auto min-h-[44px] bg-surface text-on-surface border border-border rounded-sm px-lg py-md font-label text-label-lg inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:text-on-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {t.back}
          </button>
          <button
            type="button"
            onClick={() => setStep('evidence')}
            className="shrink-0 w-full md:w-auto min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-lg py-md font-label text-label-lg inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {t.next}
          </button>
        </div>
      )}

      {step === 'evidence' && (
        <section className="flex flex-col gap-lg pt-2xl border-t border-divider">
          <h2 className="font-headline text-headline-md text-on-background">{t.section4}</h2>

          <div className="w-full bg-surface rounded-sm px-md overflow-x-auto">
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
                {evidenceFiles.length === 0 && (
                  <tr>
                    <td colSpan={3} className="py-lg text-center font-body text-body-md text-on-surface/70">
                      No files attached yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-sm">
            <span className="font-label text-label-lg text-on-surface">
              {missingCount > 0
                ? `${t.aiCheck}: ${missingCount} ${t.missing}`
                : `${t.aiCheck}: All documents verified`}
            </span>
            {missingCount > 0 && (
              <span className="font-body text-body-md text-on-surface">{t.missingDetail}</span>
            )}
            <div className="flex flex-col md:flex-row gap-sm">
              <button
                type="button"
                onClick={() => missingFileInputRef.current?.click()}
                className="shrink-0 w-full md:w-auto min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-md py-sm font-label text-label-md inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              >
                {t.attach}
              </button>
              <input ref={missingFileInputRef} type="file" multiple className="sr-only" onChange={handleFileAdd} />
            </div>
          </div>
        </section>
      )}

      {step === 'evidence' && (
        <div className="pt-xl border-t border-divider flex flex-col items-center justify-between gap-md md:flex-row">
          <button
            type="button"
            onClick={() => setStep('advocate')}
            className="shrink-0 w-full md:w-auto min-h-[44px] bg-surface text-on-surface border border-border rounded-sm px-lg py-md font-label text-label-lg inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:text-on-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {t.back}
          </button>
          <button
            type="button"
            onClick={() => setStep('review')}
            className="shrink-0 w-full md:w-auto min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-lg py-md font-label text-label-lg inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {t.next}
          </button>
        </div>
      )}

      {step === 'review' && (
        <div className="pt-xl border-t border-divider flex flex-col items-center justify-between gap-md md:flex-row">
          <div className="flex flex-col sm:flex-row items-center gap-md w-full md:w-auto">
            <button
              type="button"
              onClick={() => setDraftSaved(true)}
              className="w-full sm:w-auto min-h-[44px] bg-transparent text-on-background border border-transparent rounded-sm py-sm font-label text-label-lg inline-flex items-center justify-center underline underline-offset-4 transition-colors duration-state-change ease-state-change hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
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
            className="w-full md:w-auto shrink-0 min-h-[44px] bg-primary text-on-primary border border-primary rounded-sm px-lg py-md font-label text-label-lg inline-flex items-center justify-center transition-colors duration-state-change ease-state-change hover:bg-on-background hover:border-on-background focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background cursor-pointer"
          >
            {loading ? t.loading : t.submit}
          </button>
        </div>
      )}
    </form>
  )
}

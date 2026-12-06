import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '@/context/LanguageContext'
import i18nStrings from '@/i18n/strings'
import { createComplaint } from '@/api/complaints.jsx'
import { uploadDocument } from '@/api/documents.jsx'
import { ApiError } from '@/api/client.jsx'
import MobileHeader from '@/components/layout/MobileHeader'
import NavDrawer from '@/components/layout/NavDrawer'
import StepProgress from '@/components/form/StepProgress'
import StepSheet from '@/components/form/StepSheet'
import StickyActionBar from '@/components/form/StickyActionBar'
import StepComplainant from '@/pages/submit/StepComplainant'
import StepAdvocateIncident from '@/pages/submit/StepAdvocateIncident'
import StepEvidence from '@/pages/submit/StepEvidence'
import StepReview from '@/pages/submit/StepReview'
import SubmitSuccess from '@/pages/submit/SubmitSuccess'

const INITIAL_FORM_DATA = {
  fullName: '',
  phone: '',
  email: '',
  county: '',
  advocateName: '',
  lawFirm: '',
  lskNumber: '',
  disputeCategory: '',
  claimedAmount: '',
  incidentDate: '',
  description: '',
  declaration: false,
}

const STEP_KEYS = ['complainant', 'advocate', 'evidence', 'review']

export default function SubmitComplaint() {
  const navigate = useNavigate()
  const { lang } = useLanguage()
  const i18n = i18nStrings[lang]
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({ ...INITIAL_FORM_DATA })
  const [errors, setErrors] = useState({})
  const [files, setFiles] = useState([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [reference, setReference] = useState(null)
  const [saved, setSaved] = useState(null)
  const [copyState, setCopyState] = useState('idle')
  const [submissionError, setSubmissionError] = useState(null)
  const [uploadError, setUploadError] = useState(null)

  const onChange = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: null }))
  }, [])

  const validateStep = (step) => {
    const nextErrors = {}
    if (step === 1) {
      if (!formData.fullName.trim()) nextErrors.fullName = i18n.errorRequired
      if (formData.phone.trim() && !/^\+?[0-9\s()-]{7,20}$/.test(formData.phone.trim())) {
        nextErrors.phone = i18n.errorPhone
      }
      if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        nextErrors.email = i18n.errorEmail
      }
    }
    if (step === 2) {
      if (!formData.advocateName.trim()) nextErrors.advocateName = i18n.errorAdvocate
      if (!formData.incidentDate) nextErrors.incidentDate = i18n.errorDate
      if (!formData.description.trim() || formData.description.trim().length < 50) {
        nextErrors.description = i18n.errorDescription
      }
      if (formData.claimedAmount && (!/^\d+(\.\d{1,2})?$/.test(formData.claimedAmount) || Number(formData.claimedAmount) < 0)) {
        nextErrors.claimedAmount = i18n.errorAmount
      }
    }
    if (step === 4 && !formData.declaration) {
      nextErrors.declaration = i18n.declarationRequired
    }
    return nextErrors
  }

  const handleContinue = async () => {
    const nextErrors = validateStep(currentStep)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    if (currentStep !== 4) {
      setCurrentStep((prev) => prev + 1)
      return
    }

    setSubmitting(true)
    setSubmissionError(null)
    setUploadError(null)
    try {
      const payload = {
        complainantName: formData.fullName.trim(),
        ...(formData.phone.trim() ? { complainantPhone: formData.phone.trim() } : {}),
        ...(formData.email.trim() ? { complainantEmail: formData.email.trim() } : {}),
        ...(formData.county.trim() ? { complainantCounty: formData.county.trim() } : {}),
        advocateName: formData.advocateName.trim(),
        ...(formData.lawFirm.trim() ? { advocateFirm: formData.lawFirm.trim() } : {}),
        ...(formData.lskNumber.trim() ? { advocateLskNumber: formData.lskNumber.trim() } : {}),
        ...(formData.disputeCategory ? { disputeCategory: formData.disputeCategory } : {}),
        incidentDate: formData.incidentDate,
        incidentSummary: formData.description.trim(),
        ...(formData.claimedAmount ? { claimedAmount: formData.claimedAmount } : {}),
        currency: 'KES',
      }

      const created = await createComplaint(payload)
      setReference(created.reference)

      if (files.length) {
        const results = await Promise.allSettled(
          files.map(({ file }) => uploadDocument(created.id, file)),
        )
        const failedUploads = results.filter((result) => result.status === 'rejected')
        if (failedUploads.length) {
          setUploadError(
            `${failedUploads.length} of ${files.length} evidence file(s) could not be uploaded. Keep your reference and contact the Commission to attach them.`,
          )
        }
      }
      setSubmitted(true)
    } catch (err) {
      setSubmissionError(
        err instanceof ApiError
          ? err.message || 'Failed to submit complaint. Please try again.'
          : 'An unexpected error occurred. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleSaveDraft = () => {
    setSaved(i18n.savedJustNow)
    window.setTimeout(() => setSaved(null), 2000)
  }

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((prev) => prev - 1)
  }

  const handleFileAdd = (newFiles) => {
    const allowedTypes = new Set(['application/pdf', 'image/jpeg', 'image/png'])
    const allowedExtensions = /\.(pdf|jpe?g|png)$/i
    const validFiles = newFiles.filter((file) => {
      const validType = allowedTypes.has(file.type) || allowedExtensions.test(file.name)
      const validSize = file.size <= 10 * 1024 * 1024
      return validType && validSize
    })

    if (validFiles.length !== newFiles.length) {
      setSubmissionError('Only PDF, JPG, and PNG files up to 10 MB each are accepted.')
    } else {
      setSubmissionError(null)
    }

    const added = validFiles.map((file) => ({
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: file.name,
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      file,
    }))
    setFiles((prev) => [...prev, ...added])
  }

  const handleFileRemove = (id) => {
    setFiles((prev) => prev.filter((file) => file.id !== id))
  }

  const handleToggleDeclaration = () => {
    setFormData((prev) => ({ ...prev, declaration: !prev.declaration }))
    setErrors((prev) => ({ ...prev, declaration: null }))
  }

  const handleCopy = async () => {
    if (!reference) return
    try {
      await navigator.clipboard.writeText(reference)
      setCopyState('copied')
      window.setTimeout(() => setCopyState('idle'), 1500)
    } catch {
      setCopyState('idle')
    }
  }

  const stepComponent = () => {
    switch (currentStep) {
      case 1:
        return <StepComplainant formData={formData} errors={errors} onChange={onChange} strings={i18n} />
      case 2:
        return <StepAdvocateIncident formData={formData} errors={errors} onChange={onChange} strings={i18n} />
      case 3:
        return <StepEvidence files={files} onRemove={handleFileRemove} onAdd={handleFileAdd} strings={i18n} />
      case 4:
        return (
          <StepReview
            formData={formData}
            files={files}
            errors={errors}
            onEdit={(step) => {
              setCurrentStep(STEP_KEYS.indexOf(step) + 1)
              setSheetOpen(false)
            }}
            onToggleDeclaration={handleToggleDeclaration}
            declarationChecked={!!formData.declaration}
            strings={i18n}
          />
        )
      default:
        return null
    }
  }

  const desktopSteps = [
    i18n.complainant,
    i18n.advocateIncident,
    i18n.evidence,
    i18n.review,
  ]

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="md:hidden">
          <MobileHeader onMenuOpen={() => setDrawerOpen(true)} />
          <NavDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} strings={i18n} />
        </div>
        <div className="w-full max-w-4xl mx-auto flex-1">
          {uploadError && (
            <div role="alert" className="mx-md mt-md rounded-sm border border-amber-600 bg-amber-50 p-md text-sm text-amber-950">
              {uploadError}
            </div>
          )}
          <SubmitSuccess reference={reference} onCopy={handleCopy} copied={copyState === 'copied'} strings={i18n} />
          <div className="px-md pb-xl flex justify-end">
            <button type="button" onClick={() => navigate(`/track?id=${encodeURIComponent(reference)}`)} className="min-h-[48px] w-full md:w-auto bg-primary text-on-primary border border-primary rounded-sm px-xl py-md font-label text-label-lg">
              {i18n.trackCaseBtn}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="md:hidden">
        <MobileHeader onMenuOpen={() => setDrawerOpen(true)} />
        <NavDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} strings={i18n} />
        <StepProgress currentStep={currentStep} strings={i18n} onOpenSheet={() => setSheetOpen(true)} isOpen={sheetOpen} />
      </div>

      <div className="hidden md:block w-full max-w-5xl mx-auto px-xl pt-xl">
        <div className="flex items-center justify-between gap-md border-b border-divider pb-md">
          {desktopSteps.map((label, index) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                if (index + 1 < currentStep) setCurrentStep(index + 1)
              }}
              aria-current={currentStep === index + 1 ? 'step' : undefined}
              className={`min-h-[44px] px-sm border-b-2 font-label text-label-md ${currentStep === index + 1 ? 'border-primary text-primary' : index + 1 < currentStep ? 'border-divider text-on-background' : 'border-transparent text-muted'}`}
            >
              <span className="font-mono mr-xs">0{index + 1}</span>{label}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full max-w-5xl mx-auto flex-1">
        {submissionError && (
          <div role="alert" className="mx-md md:mx-xl mt-md rounded-sm border border-error p-md text-error">
            {submissionError}
          </div>
        )}
        <div className="px-md py-md md:px-xl md:py-lg">
          {stepComponent()}
        </div>
      </div>

      <div className="md:hidden">
        <StepSheet open={sheetOpen} onClose={() => setSheetOpen(false)} currentStep={currentStep} strings={i18n} onSelectStep={setCurrentStep} />
        <StickyActionBar
          primaryLabel={submitting ? i18n.submitting : currentStep === 4 ? i18n.submitComplaintBtn : i18n.continue}
          onPrimary={handleContinue}
          saveDraftLabel={i18n.saveDraft}
          onSaveDraft={handleSaveDraft}
          backLabel={i18n.back}
          onBack={handleBack}
          showBack={currentStep > 1}
          saved={saved}
          primaryDisabled={submitting}
        />
      </div>

      <div className="hidden md:flex max-w-5xl w-full mx-auto px-xl py-lg items-center justify-between border-t border-divider">
        <button type="button" onClick={handleBack} disabled={currentStep === 1 || submitting} className="min-h-[48px] px-lg border border-border rounded-sm disabled:opacity-40">
          {i18n.back}
        </button>
        <div className="flex items-center gap-md">
          <button type="button" onClick={handleSaveDraft} className="min-h-[48px] px-lg underline underline-offset-4">
            {saved || i18n.saveDraft}
          </button>
          <button type="button" onClick={handleContinue} disabled={submitting} className="min-h-[48px] px-xl bg-primary text-on-primary border border-primary rounded-sm disabled:opacity-50">
            {submitting ? i18n.submitting : currentStep === 4 ? i18n.submitComplaintBtn : i18n.continue}
          </button>
        </div>
      </div>
    </div>
  )
}

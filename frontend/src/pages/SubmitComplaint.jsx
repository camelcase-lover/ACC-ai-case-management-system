import { useState, useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useLanguage } from '@/context/LanguageContext'
import i18nStrings from '@/i18n/strings'
import { createComplaint } from '@/api/complaints.jsx'
import { ApiError } from '@/api/client.jsx'
import AuthSso from '@/pages/auth/auth-sso'
import MobileHeader from '@/components/layout/MobileHeader'
import NavDrawer from '@/components/layout/NavDrawer'
import StepProgress from '@/components/form/StepProgress'
import StepSheet from '@/components/form/StepSheet'
import StickyActionBar from '@/components/form/StickyActionBar'
import StepComplainant from '@/pages/submit/StepComplainant'
import StepAdvocateIncident from '@/pages/submit/StepAdvocateIncident'
import StepEvidence from '@/pages/submit/StepEvidence'
import StepReview from '@/pages/submit/StepReview'
import LoadingButton from '@/components/form/LoadingButton'

const INITIAL_FORM_DATA = {
  fullName: '',
  phone: '',
  email: '',
  county: '',
  advocateName: '',
  lawFirm: '',
  lskNumber: '',
  claimedAmount: '',
  incidentDate: '',
  description: '',
  declaration: false,
}

const STEP_KEYS = ['complainant', 'advocate', 'evidence', 'review']

export default function SubmitComplaint() {
  const navigate = useNavigate()
  const location = useLocation()
  const { lang } = useLanguage()
  const i18n = i18nStrings[lang]
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState(() => {
    if (location.state?.draft) return { ...INITIAL_FORM_DATA, ...location.state.draft }
    try {
      return { ...INITIAL_FORM_DATA, ...JSON.parse(sessionStorage.getItem('acc_complaint_draft') || '{}') }
    } catch {
      return { ...INITIAL_FORM_DATA }
    }
  })
  const [errors, setErrors] = useState({})
  const [files, setFiles] = useState(() => location.state?.evidenceFiles || [])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [autoRetrying, setAutoRetrying] = useState(false)
  const [submissionError, setSubmissionError] = useState(null)
  const [retryAvailable, setRetryAvailable] = useState(false)
  const [authRequired, setAuthRequired] = useState(false)

  const onChange = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: null }))
  }, [])

  const validateStep = (step) => {
    const nextErrors = {}
    if (step === 1) {
      if (!formData.fullName.trim()) nextErrors.fullName = i18n.errorRequired
      if (!/^\+254[17]\d{8}$/.test(formData.phone.trim())) {
        nextErrors.phone = i18n.errorPhone
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        nextErrors.email = i18n.errorEmail
      }
    }
    if (step === 2) {
      if (!formData.advocateName.trim()) nextErrors.advocateName = i18n.errorAdvocate
      const parsedDate = new Date(`${formData.incidentDate}T00:00:00Z`)
      const validIsoDate = /^\d{4}-\d{2}-\d{2}$/.test(formData.incidentDate)
        && !Number.isNaN(parsedDate.getTime())
        && parsedDate.toISOString().slice(0, 10) === formData.incidentDate
      if (!validIsoDate) nextErrors.incidentDate = i18n.errorDate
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

    if (!localStorage.getItem('acc_auth_token')) {
      setAuthRequired(true)
      return
    }

    setSubmitting(true)
    setAutoRetrying(false)
    setSubmissionError(null)
    setRetryAvailable(false)
    try {
      sessionStorage.setItem('acc_complaint_draft', JSON.stringify(formData))
      const payload = {
        complainant_name: formData.fullName.trim(),
        complainant_phone: formData.phone.trim(),
        complainant_email: formData.email.trim(),
        incident_county: formData.county.trim(),
        advocate_name: formData.advocateName.trim(),
        law_firm: formData.lawFirm.trim(),
        lsk_practising_number: formData.lskNumber.trim(),
        date_of_incident: formData.incidentDate,
        disputed_amount: formData.claimedAmount.trim(),
        description: formData.description.trim(),
        documents: files.map(({ file }) => file),
      }
      let created
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          created = await createComplaint(payload)
          break
        } catch (err) {
          if (err instanceof ApiError || attempt === 1) throw err
          setAutoRetrying(true)
          setSubmissionError(i18n.autoRetryNotice)
          await new Promise((resolve) => window.setTimeout(resolve, 800))
        }
      }
      sessionStorage.removeItem('acc_complaint_draft')
      navigate('/submission-result', { state: { response: created, isError: false } })
    } catch (err) {
      if (err instanceof ApiError) {
        navigate('/submission-result', {
          state: {
            response: err.response || { message: err.message, details: err.details },
            isError: true,
            status: err.status,
            draft: formData,
            evidenceFiles: files,
          },
        })
        return
      }
      setSubmissionError(
        err?.name === 'AbortError'
          ? 'The request took too long. Check your connection and try again.'
          : err instanceof TypeError && err.message === 'Failed to fetch'
            ? 'We could not reach the server. Check your internet connection and try again.'
            : err?.message || 'We could not submit the complaint. Please try again.',
      )
      setRetryAvailable(true)
    } finally {
      setAutoRetrying(false)
      setSubmitting(false)
    }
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
      setRetryAvailable(false)
    } else {
      setSubmissionError(null)
      setRetryAvailable(false)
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

  if (authRequired) {
    return <AuthSso onAuthenticated={() => setAuthRequired(false)} />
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
          <div role="alert" className="mx-md md:mx-xl mt-md flex flex-col items-start gap-md rounded-sm border border-error p-md text-error">
            {submissionError}
            {retryAvailable && (
              <LoadingButton
                loading={submitting}
                loadingLabel={autoRetrying ? i18n.retryingSubmission : i18n.submitting}
                onClick={handleContinue}
                className="h-10 rounded-sm border border-primary bg-primary px-md font-label text-label-sm text-on-primary"
              >
                {i18n.retrySubmission}
              </LoadingButton>
            )}
          </div>
        )}
        <div className="px-md py-md md:px-xl md:py-lg">
          {stepComponent()}
        </div>
      </div>

      <div className="md:hidden">
        <StepSheet open={sheetOpen} onClose={() => setSheetOpen(false)} currentStep={currentStep} strings={i18n} onSelectStep={setCurrentStep} />
        <StickyActionBar
          primaryLabel={currentStep === 4 ? i18n.submitComplaintBtn : i18n.continue}
          primaryLoadingLabel={autoRetrying ? i18n.retryingSubmission : i18n.submitting}
          loading={submitting}
          onPrimary={handleContinue}
          backLabel={i18n.back}
          onBack={handleBack}
          showBack={currentStep > 1}
          primaryDisabled={submitting}
        />
      </div>

      <div className="hidden md:flex max-w-5xl w-full mx-auto px-xl py-lg items-center justify-between border-t border-divider">
        <button type="button" onClick={handleBack} disabled={currentStep === 1 || submitting} className="min-h-[48px] px-lg border border-border rounded-sm disabled:opacity-40">
          {i18n.back}
        </button>
        <div className="flex items-center gap-md">
          <LoadingButton
            loading={submitting}
            loadingLabel={autoRetrying ? i18n.retryingSubmission : i18n.submitting}
            onClick={handleContinue}
            className="min-h-[48px] rounded-sm border border-primary bg-primary px-xl text-on-primary disabled:opacity-50"
          >
            {currentStep === 4 ? i18n.submitComplaintBtn : i18n.continue}
          </LoadingButton>
        </div>
      </div>
    </div>
  )
}

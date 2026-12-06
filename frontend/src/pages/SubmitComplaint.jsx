import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '@/context/LanguageContext'
import i18nStrings from '@/i18n/strings'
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
  idNumber: '',
  phone: '',
  email: '',
  county: '',
  advocateName: '',
  lawFirm: '',
  incidentDate: '',
  description: '',
}

const STEP_KEYS = ['complainant', 'advocate', 'evidence', 'review']

function generateReference() {
  const num = Math.floor(100000 + Math.random() * 900000)
  return `ACC-2026-${num}`
}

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
  const [reference, setReference] = useState(null)
  const [saved, setSaved] = useState(null)
  const [copyState, setCopyState] = useState('idle')

  const onChange = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: null }))
  }, [])

  const validateStep = (step) => {
    const nextErrors = {}
    switch (step) {
      case 1:
        if (!formData.fullName) nextErrors.fullName = i18n.errorRequired
        if (!formData.idNumber) nextErrors.idNumber = i18n.errorRequired
        if (!formData.phone) nextErrors.phone = i18n.errorRequired
        if (!formData.county) nextErrors.county = i18n.errorRequired
        break
      case 2:
        if (!formData.advocateName) nextErrors.advocateName = i18n.errorAdvocate
        if (!formData.incidentDate) nextErrors.incidentDate = i18n.errorDate
        if (!formData.description || formData.description.length < 50) {
          nextErrors.description = i18n.errorDescription
        }
        break
      case 4:
        if (!formData.declaration) nextErrors.declaration = i18n.declarationRequired
        break
    }
    return nextErrors
  }

  const handleContinue = () => {
    const nextErrors = validateStep(currentStep)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    if (currentStep === 4) {
      const ref = generateReference()
      setReference(ref)
      setSubmitted(true)
      return
    }
    setCurrentStep((prev) => prev + 1)
  }

  const handleSaveDraft = () => {
    setSaved(i18n.savedJustNow)
    setTimeout(() => setSaved(null), 2000)
  }

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((prev) => prev - 1)
  }

  const handleFileAdd = (newFiles) => {
    const now = Date.now()
    const added = newFiles.map((f, i) => ({
      id: `doc-${now}-${i}`,
      name: f.name,
      size: `${Math.round(f.size / 1024)} KB`,
    }))
    setFiles((prev) => [...prev, ...added])
  }

  const handleFileRemove = (id) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }

  const handleToggleDeclaration = () => {
    setFormData((prev) => ({ ...prev, declaration: !prev.declaration }))
  }

  const handleCopy = async () => {
    if (!reference) return
    setCopyState('copying')
    try {
      await navigator.clipboard.writeText(reference)
      setCopyState('copied')
      setTimeout(() => setCopyState('idle'), 1500)
    } catch {
      setCopyState('idle')
    }
  }

  const stepComponent = () => {
    switch (currentStep) {
      case 1:
        return (
          <StepComplainant
            formData={formData}
            errors={errors}
            onChange={onChange}
            strings={i18n}
          />
        )
      case 2:
        return (
          <StepAdvocateIncident
            formData={formData}
            errors={errors}
            onChange={onChange}
            strings={i18n}
          />
        )
      case 3:
        return (
          <StepEvidence
            files={files}
            onRemove={handleFileRemove}
            onAdd={handleFileAdd}
            strings={i18n}
          />
        )
      case 4:
        return (
          <StepReview
            formData={formData}
            files={files}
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

  const primaryLabel =
    currentStep === 4
      ? i18n.submitComplaintBtn
      : currentStep < 4
        ? i18n.continue
        : i18n.continue

  if (submitted) {
    return (
      <div className="bg-background min-h-screen flex flex-col">
        <MobileHeader onMenuOpen={() => setDrawerOpen(true)} />
        <NavDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} strings={i18n} />
        <SubmitSuccess
          reference={reference}
          onCopy={handleCopy}
          copied={copyState === 'copied'}
          strings={i18n}
        />
        <StickyActionBar
          primaryLabel={i18n.trackCaseBtn}
          onPrimary={() => navigate('/track')}
          saveDraftLabel={i18n.saveDraft}
          onSaveDraft={handleSaveDraft}
          backLabel={i18n.back}
          onBack={handleBack}
          showBack={false}
        />
      </div>
    )
  }

  return (
    <div className="bg-background min-h-screen flex flex-col">
      <MobileHeader onMenuOpen={() => setDrawerOpen(true)} />
      <NavDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} strings={i18n} />
      <StepProgress currentStep={currentStep} strings={i18n} onOpenSheet={() => setSheetOpen(true)} />
      {stepComponent()}
      <StepSheet open={sheetOpen} onClose={() => setSheetOpen(false)} currentStep={currentStep} strings={i18n} />
      <StickyActionBar
        primaryLabel={primaryLabel}
        onPrimary={handleContinue}
        saveDraftLabel={i18n.saveDraft}
        onSaveDraft={handleSaveDraft}
        backLabel={i18n.back}
        onBack={handleBack}
        showBack={currentStep > 1}
        saved={saved}
      />
    </div>
  )
}

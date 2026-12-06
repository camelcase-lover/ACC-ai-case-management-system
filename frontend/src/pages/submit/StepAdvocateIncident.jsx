import FormField from '@/components/form/FormField'

export default function StepAdvocateIncident({ formData, errors, onChange, strings }) {
  return (
    <main className="flex-1 px-md py-md flex flex-col gap-lg">
      <div className="flex flex-col gap-xs">
        <h1 className="font-headline text-headline-md text-on-background">
          {strings.advocateIncident}
        </h1>
        <p className="font-body text-body-md text-muted">
          Name the advocate and describe what happened under Section 53.
        </p>
      </div>
      <form className="grid grid-cols-1 md:grid-cols-2 gap-md" noValidate>
        <FormField
          id="advocateName"
          label={strings.advocateName}
          placeholder="e.g. John Kamau"
          value={formData.advocateName || ''}
          onChange={(e) => onChange('advocateName', e.target.value)}
          error={errors.advocateName}
        />
        <FormField
          id="lawFirm"
          label={strings.lawFirm}
          hint={strings.lawFirmHint}
          placeholder="e.g. Kamau & Associates Advocates"
          value={formData.lawFirm || ''}
          onChange={(e) => onChange('lawFirm', e.target.value)}
        />
        <FormField
          id="lskNumber"
          label={strings.lskNumber}
          placeholder="e.g. P.105/12345"
          value={formData.lskNumber || ''}
          onChange={(e) => onChange('lskNumber', e.target.value)}
        />
        <FormField
          id="disputeCategory"
          label={strings.disputeCategory}
          type="select"
          value={formData.disputeCategory || ''}
          onChange={(e) => onChange('disputeCategory', e.target.value)}
        >
          <option value="">{strings.selectDisputeCategory}</option>
          <option value="withholding_client_funds">{strings.categoryWithholdingFunds}</option>
          <option value="professional_misconduct">{strings.categoryProfessionalMisconduct}</option>
          <option value="negligence">{strings.categoryNegligence}</option>
          <option value="overcharging_fees">{strings.categoryOverchargingFees}</option>
          <option value="conflict_of_interest">{strings.categoryConflictOfInterest}</option>
          <option value="other">{strings.categoryOther}</option>
        </FormField>
        <FormField
          id="claimedAmount"
          label={strings.claimedAmount}
          placeholder="e.g. 1450000.00"
          inputMode="decimal"
          value={formData.claimedAmount || ''}
          onChange={(e) => onChange('claimedAmount', e.target.value)}
          error={errors.claimedAmount}
        />
        <FormField
          id="incidentDate"
          label={strings.incidentDate}
          type="date"
          value={formData.incidentDate || ''}
          onChange={(e) => onChange('incidentDate', e.target.value)}
          error={errors.incidentDate}
        />
        <FormField
          id="description"
          className="md:col-span-2"
          label={strings.whatHappened}
          type="textarea"
          rows="4"
          placeholder="Describe what happened under Section 53"
          value={formData.description || ''}
          onChange={(e) => onChange('description', e.target.value)}
          error={errors.description}
        />
      </form>
    </main>
  )
}

import FormField from '@/components/form/FormField'

const COUNTIES = [
  { value: 'nairobi', label: 'nairobi' },
  { value: 'mombasa', label: 'mombasa' },
  { value: 'kisumu', label: 'kisumu' },
  { value: 'nakuru', label: 'nakuru' },
  { value: 'kiambu', label: 'kiambu' },
  { value: 'uasin-gishu', label: 'uasinGishu' },
]

export default function StepComplainant({ formData, errors, onChange, strings }) {
  return (
    <main className="flex-1 px-md py-md flex flex-col gap-lg">
      <div className="flex flex-col gap-xs">
        <h1 className="font-display text-display-lg-mobile text-on-background text-balance">
          {strings.title}
        </h1>
        <p className="font-body text-body-md text-muted text-pretty">
          {strings.subtitle}
        </p>
      </div>
      <form className="flex flex-col gap-md" noValidate>
        <FormField
          id="fullName"
          label={strings.fullName}
          hint={strings.fullNameHint}
          placeholder="e.g. Wanjiku Mwangi"
          value={formData.fullName || ''}
          onChange={(e) => onChange('fullName', e.target.value)}
          error={errors.fullName}
        />
        <FormField
          id="idNumber"
          label={strings.idNumber}
          hint={strings.idNumberHint}
          inputMode="numeric"
          placeholder="e.g. 29481052"
          value={formData.idNumber || ''}
          onChange={(e) => onChange('idNumber', e.target.value)}
          error={errors.idNumber}
        />
        <FormField
          id="phone"
          label={strings.phoneNumber}
          hint={strings.phoneNumberHint}
          type="tel"
          inputMode="tel"
          placeholder="e.g. 0712 345 678"
          value={formData.phone || ''}
          onChange={(e) => onChange('phone', e.target.value)}
          error={errors.phone}
        />
        <FormField
          id="email"
          label={strings.emailAddress}
          hint={strings.emailAddressHint}
          type="email"
          inputMode="email"
          placeholder="e.g. wanjiku@example.co.ke"
          value={formData.email || ''}
          onChange={(e) => onChange('email', e.target.value)}
          error={errors.email}
        />
        <FormField
          id="county"
          label={strings.county}
          hint={strings.countyHint}
          type="select"
          value={formData.county || ''}
          onChange={(e) => onChange('county', e.target.value)}
          error={errors.county}
        >
          <option value="">{strings.selectCounty}</option>
          {COUNTIES.map((c) => (
            <option key={c.value} value={c.value}>
              {strings[c.label]}
            </option>
          ))}
        </FormField>
      </form>
    </main>
  )
}

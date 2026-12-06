import FormField from '@/components/form/FormField'

const COUNTIES = [
  { value: 'Nairobi', label: 'nairobi' },
  { value: 'Mombasa', label: 'mombasa' },
  { value: 'Kisumu', label: 'kisumu' },
  { value: 'Nakuru', label: 'nakuru' },
  { value: 'Kiambu', label: 'kiambu' },
  { value: 'Uasin Gishu', label: 'uasinGishu' },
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
      <form className="grid grid-cols-1 md:grid-cols-2 gap-md" noValidate>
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

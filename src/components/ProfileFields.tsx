import type { CountryCode } from 'libphonenumber-js'
import { COUNTRIES, findCountry, formatPhone, TEAM_SIZES, type AccountType, type ProfileErrors, type ProfileValues } from '../lib/profile'
import { Field } from './form'

const TYPES: { value: AccountType; label: string; text: string }[] = [
  { value: 'individual', label: 'Individual', text: 'I work for myself' },
  { value: 'organization', label: 'Organization', text: 'A business with staff' },
]

export function ProfileFields({ values, errors, onChange }: {
  values: ProfileValues
  errors: ProfileErrors
  onChange: (values: ProfileValues) => void
}) {
  const set = (patch: Partial<ProfileValues>) => onChange({ ...values, ...patch })
  const country = findCountry(values.country)

  return (
    <>
      <fieldset aria-describedby={errors.accountType && 'type-error'}>
        <legend className="mb-1.5 font-semibold">What kind of business is it?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {TYPES.map(({ value, label, text }) => (
            <label key={value} className="flex cursor-pointer items-center gap-3 rounded-lg border border-field bg-white p-4 transition-colors duration-150 has-checked:border-brand has-checked:bg-canary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
              <input type="radio" name="accountType" value={value} checked={values.accountType === value} aria-invalid={errors.accountType ? true : undefined} onChange={() => set({ accountType: value })} className="size-5 shrink-0 accent-brand outline-none" />
              <span><strong className="block">{label}</strong>{text}</span>
            </label>
          ))}
        </div>
        {errors.accountType && <p id="type-error" className="mt-1.5 text-sm text-error">{errors.accountType}</p>}
      </fieldset>

      {values.accountType === 'organization' && (
        <div className="grid gap-5 transition-[opacity,transform] duration-200 ease-out sm:grid-cols-2 starting:-translate-y-1.5 starting:opacity-0">
          <Field label="Organization name" error={errors.organizationName}>
            {(props) => <input {...props} className="control" name="organization" autoComplete="organization" maxLength={80} value={values.organizationName} onChange={(e) => set({ organizationName: e.target.value })} />}
          </Field>
          <Field label="Number of staff" error={errors.teamSize}>
            {(props) => (
              <select {...props} className="control" value={values.teamSize} onChange={(e) => set({ teamSize: e.target.value })}>
                <option value="" disabled>Select a size</option>
                {TEAM_SIZES.map((size) => <option key={size}>{size}</option>)}
              </select>
            )}
          </Field>
        </div>
      )}

      <Field label="Your full name" error={errors.fullName}>
        {(props) => <input {...props} className="control" name="name" autoComplete="name" maxLength={80} value={values.fullName} onChange={(e) => set({ fullName: e.target.value })} />}
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Country" error={errors.country}>
          {(props) => (
            <select {...props} className="control" name="country" autoComplete="country" value={values.country} onChange={(e) => set({ country: e.target.value as CountryCode })}>
              <option value="" disabled>Select your country</option>
              {COUNTRIES.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
            </select>
          )}
        </Field>
        <Field label="Phone number" error={errors.phone} hint={country ? undefined : 'Your country sets the code.'}>
          {(props) => (
            <div className="flex">
              <span className="grid min-w-16 place-items-center rounded-l-lg border border-r-0 border-field bg-mist px-3 font-semibold tabular-nums">
                <span className="sr-only">Country code </span>{country?.dialCode ?? '+'}
              </span>
              <input {...props} className="control rounded-l-none" type="tel" name="phone" autoComplete="tel-national" maxLength={24} value={values.phone} onChange={(e) => set({ phone: e.target.value })} onBlur={() => set({ phone: formatPhone(values.phone, values.country) })} />
            </div>
          )}
        </Field>
      </div>
    </>
  )
}

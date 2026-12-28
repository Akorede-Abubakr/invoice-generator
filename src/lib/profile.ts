import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from 'libphonenumber-js'

export type AccountType = 'individual' | 'organization'

export type ProfileValues = {
  accountType: AccountType | ''
  fullName: string
  organizationName: string
  teamSize: string
  country: CountryCode | ''
  phone: string
}
export type ProfileErrors = Partial<Record<keyof ProfileValues, string>>

export const TEAM_SIZES = ['2–10', '11–50', '51–200', '201 or more']

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })

export const COUNTRIES = getCountries()
  .map((code) => ({
    code,
    name: regionNames.of(code) ?? code,
    dialCode: `+${getCountryCallingCode(code)}`,
  }))
  .sort((a, b) => a.name.localeCompare(b.name, 'en'))

export const findCountry = (code: string) => COUNTRIES.find((c) => c.code === code)

/** The number in international form, or undefined when it does not belong to the country's code. */
function parsePhone(phone: string, country: CountryCode) {
  const parsed = parsePhoneNumberFromString(phone, country)
  // Compare calling codes, not countries: the US and Canada, for example, share +1.
  if (!parsed?.isValid() || parsed.countryCallingCode !== getCountryCallingCode(country)) return
  return parsed
}

export const formatPhone = (phone: string, country: CountryCode | '') =>
  (country && parsePhone(phone, country)?.formatNational()) || phone

/** Takes a saved number such as +2348031234567 and adds the spacing. */
export const internationalPhone = (phone: string) =>
  parsePhoneNumberFromString(phone)?.formatInternational() ?? phone

export function validateProfile(values: ProfileValues): ProfileErrors {
  const errors: ProfileErrors = {}
  if (!values.accountType) errors.accountType = 'Choose individual or organization.'
  if (!values.fullName.trim()) errors.fullName = 'Enter your full name.'
  if (values.accountType === 'organization') {
    if (!values.organizationName.trim()) errors.organizationName = "Enter your organization's name."
    if (!values.teamSize) errors.teamSize = 'Select how many people work there.'
  }
  const country = findCountry(values.country)
  if (!country) errors.country = 'Select your country.'
  if (!values.phone.trim()) errors.phone = 'Enter your phone number.'
  else if (country && !parsePhone(values.phone, country.code))
    errors.phone = `This isn't a valid number for ${country.name} (${country.dialCode}). Check the digits.`
  return errors
}

/** Saved as Supabase user metadata. Call after validateProfile returns no errors. */
export function toMetadata(values: ProfileValues) {
  const isOrganization = values.accountType === 'organization'
  return {
    account_type: values.accountType,
    full_name: values.fullName.trim(),
    organization_name: isOrganization ? values.organizationName.trim() : null,
    team_size: isOrganization ? values.teamSize : null,
    country: values.country,
    phone_number: values.country ? parsePhone(values.phone, values.country)?.number : undefined,
  }
}

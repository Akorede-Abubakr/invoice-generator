import { useRef, useState } from 'react'
import { validateProfile, type AccountType, type ProfileErrors, type ProfileValues } from '../lib/profile'

export function useProfileForm(initial: { accountType?: AccountType; fullName?: string }) {
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<ProfileValues>({
    accountType: initial.accountType ?? '',
    fullName: initial.fullName ?? '',
    organizationName: '',
    teamSize: '',
    country: '',
    phone: '',
  })
  const [submitted, setSubmitted] = useState(false)
  // Once a submit has failed, errors clear as each field is fixed.
  const errors: ProfileErrors = submitted ? validateProfile(values) : {}

  /** Shows any errors and moves focus to the first one. Pass false if a field outside the profile is wrong. */
  function validate(othersValid = true): boolean {
    setSubmitted(true)
    const valid = othersValid && Object.keys(validateProfile(values)).length === 0
    if (!valid)
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
    return valid
  }

  return { formRef, values, setValues, errors, submitted, validate }
}

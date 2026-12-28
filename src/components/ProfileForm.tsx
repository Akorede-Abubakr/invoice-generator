import type { User } from '@supabase/supabase-js'
import type { CountryCode } from 'libphonenumber-js'
import type { FormEvent } from 'react'
import { useAuthAction } from '../hooks/useAuthAction'
import { useProfileForm } from '../hooks/useProfileForm'
import { findCountry, formatPhone, toMetadata } from '../lib/profile'
import { supabase } from '../lib/supabase'
import { readUser } from '../lib/user'
import { FormMessage } from './form'
import { ProfileFields } from './ProfileFields'

function savedValues(user: User) {
  const saved = readUser(user)
  const country = (findCountry(saved.country ?? '')?.code ?? '') as CountryCode | ''
  return {
    accountType: saved.accountType === 'individual' || saved.accountType === 'organization' ? saved.accountType : '',
    // Individuals used to register with only their own name. A new Google account has one too,
    // but it isn't a business name.
    businessName: saved.organizationName ?? (saved.accountType && saved.fullName) ?? '',
    teamSize: saved.teamSize ?? '',
    country,
    phone: formatPhone(saved.phone ?? '', country),
  } as const
}

export function ProfileForm({ user }: { user: User }) {
  const profile = useProfileForm(savedValues(user))
  const { pending, message, run } = useAuthAction()

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!profile.validate()) return
    void run(async () => {
      const { error } = await supabase.auth.updateUser({ data: toMetadata(profile.values) })
      return error ? { kind: 'error', text: error.message } : { kind: 'info', text: 'Details saved.' }
    })
  }

  return (
    <form ref={profile.formRef} onSubmit={handleSubmit} noValidate className="grid max-w-2xl gap-6">
      <ProfileFields values={profile.values} errors={profile.errors} onChange={profile.setValues} />
      <FormMessage message={message} />
      <button type="submit" className="btn-brand sm:justify-self-start" disabled={pending}>{pending ? 'Saving…' : 'Save details'}</button>
    </form>
  )
}

import type { User } from '@supabase/supabase-js'
import type { FormEvent } from 'react'
import { FormMessage } from '../components/form'
import { ProfileFields } from '../components/ProfileFields'
import { useProfileForm } from '../hooks/useProfileForm'
import { toMetadata } from '../lib/profile'
import { useAuthAction } from '../hooks/useAuthAction'
import { supabase } from '../lib/supabase'
import { readUser } from '../lib/user'

export default function CompleteProfile({ user }: { user: User }) {
  const profile = useProfileForm({ fullName: readUser(user).fullName })
  const { pending, message, run } = useAuthAction()

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!profile.validate()) return
    // On success the session updates and the workspace replaces this form.
    void run(async () => {
      const { error } = await supabase.auth.updateUser({ data: toMetadata(profile.values) })
      return error && { kind: 'error', text: error.message }
    })
  }

  return (
    <section className="shell max-w-2xl py-12 sm:py-16">
      <h1 className="text-4xl font-bold">Add your business details</h1>
      <p className="mt-2 text-lg text-muted">Your name or your organization’s goes on each invoice and receipt.</p>
      <form ref={profile.formRef} onSubmit={handleSubmit} noValidate className="mt-8 grid gap-6">
        <ProfileFields values={profile.values} errors={profile.errors} onChange={profile.setValues} />
        <FormMessage message={message} />
        <button type="submit" className="btn-brand" disabled={pending}>{pending ? 'Saving…' : 'Save details'}</button>
      </form>
    </section>
  )
}

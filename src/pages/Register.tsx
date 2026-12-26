import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Field, FormMessage, GoogleButton, PasswordInput } from '../components/form'
import { ProfileFields } from '../components/ProfileFields'
import { useProfileForm } from '../hooks/useProfileForm'
import { toMetadata } from '../lib/profile'
import { useAuthAction } from '../hooks/useAuthAction'
import { supabase } from '../lib/supabase'

const MIN_PASSWORD_LENGTH = 8

export default function Register() {
  const [params] = useSearchParams()
  const type = params.get('type')
  const profile = useProfileForm({
    accountType: type === 'individual' || type === 'organization' ? type : undefined,
  })
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { pending, message, run } = useAuthAction()
  const emailError = /^\S+@\S+\.\S+$/.test(email) ? undefined : 'Enter an email address, like name@example.com.'
  const passwordError =
    password.length >= MIN_PASSWORD_LENGTH ? undefined : `Use at least ${MIN_PASSWORD_LENGTH} characters.`
  // After a successful sign-up the password is cleared; that isn't a mistake to flag.
  const showErrors = profile.submitted && message?.kind !== 'info'

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!profile.validate(!emailError && !passwordError)) return
    void run(async () => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin, data: toMetadata(profile.values) },
      })
      if (error) return { kind: 'error', text: error.message }
      if (data.session) return null

      // No session means email confirmation is on. Supabase answers the same way for
      // an address that is already registered, so the message covers both cases.
      setPassword('')
      return {
        kind: 'info',
        text: `Check ${email} for a confirmation link. Already have an account? Sign in instead.`,
      }
    })
  }

  return (
    <section className="shell max-w-2xl py-12 sm:py-16">
      <h1 className="text-4xl font-bold sm:text-5xl">Create your account</h1>
      <p className="mt-3 text-lg text-muted">Already have one? <Link to="/sign-in" className="text-link text-brand">Sign in</Link></p>
      <div className="mt-8"><GoogleButton label="Sign up with Google" disabled={pending} run={run} /></div>
      <p className="mt-3 text-muted">With Google, we’ll ask for your business details next.</p>

      <form ref={profile.formRef} onSubmit={handleSubmit} noValidate className="mt-8 grid gap-6 border-t border-ink/30 pt-8">
        <ProfileFields values={profile.values} errors={profile.errors} onChange={profile.setValues} />
        <Field label="Email" error={showErrors ? emailError : undefined}>
          {(props) => <input {...props} className="control" type="email" name="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />}
        </Field>
        <Field label="Password" error={showErrors ? passwordError : undefined} hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}>
          {(props) => <PasswordInput {...props} name="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />}
        </Field>
        <FormMessage message={message} />
        <button type="submit" className="btn-brand" disabled={pending}>{pending ? 'Creating your account…' : 'Create account'}</button>
      </form>
    </section>
  )
}

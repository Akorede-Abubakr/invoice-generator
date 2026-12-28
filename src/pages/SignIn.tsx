import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { Field, FormMessage, GoogleButton, OrDivider, PasswordInput } from '../components/form'
import { useAuthAction } from '../hooks/useAuthAction'
import { supabase } from '../lib/supabase'

export default function SignIn() {
  const { state } = useLocation() as { state: { error?: string } | null }
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { pending, message, run } = useAuthAction(state?.error ? { kind: 'error', text: state.error } : null)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    void run(async () => {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      return error && { kind: 'error', text: error.message }
    })
  }

  return (
    <section className="shell max-w-lg py-12 sm:py-20">
      <h1 className="text-4xl font-bold">Sign in</h1>
      <p className="mt-2 text-lg text-muted">Get back to your invoices and receipts.</p>
      <form onSubmit={handleSubmit} className="mt-8 grid gap-5">
        <Field label="Email">
          {(props) => <input {...props} className="control" type="email" name="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />}
        </Field>
        <Field label="Password">
          {(props) => <PasswordInput {...props} name="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />}
        </Field>
        <FormMessage message={message} />
        <button type="submit" className="btn-brand" disabled={pending}>{pending ? 'Please wait…' : 'Sign in'}</button>
      </form>
      <OrDivider />
      <GoogleButton label="Sign in with Google" disabled={pending} run={run} />
      <p className="mt-8">New here? <Link to="/register" className="text-link text-brand">Create an account</Link></p>
    </section>
  )
}

import type { User } from '@supabase/supabase-js'
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useAuthAction } from '../hooks/useAuthAction'
import { LOGO_BUCKET, logoUrl, prepareLogo } from '../lib/brand'
import { cleanHandle, socialError, SOCIALS, type Socials } from '../lib/socials'
import { supabase } from '../lib/supabase'
import { readUser } from '../lib/user'
import { Field, FormMessage } from './form'
import { SocialIcon } from './SocialLinks'

const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value)
const isWebsite = (value: string) => /^(https?:\/\/)?[^\s/]+\.[^\s/]{2,}(\/\S*)?$/i.test(value)

/** Logo, contact details, payment details and socials. Everything here is optional. */
export function BusinessForm({ user, onSkip }: { user: User; onSkip?: () => void }) {
  const saved = readUser(user)
  const formRef = useRef<HTMLFormElement>(null)
  const [email, setEmail] = useState(saved.businessEmail ?? '')
  const [website, setWebsite] = useState(saved.website ?? '')
  const [address, setAddress] = useState(saved.address ?? '')
  const [payment, setPayment] = useState(saved.paymentDetails ?? '')
  const [socials, setSocials] = useState<Socials>(saved.socials)
  // undefined keeps the saved logo, null removes it.
  const [newLogo, setNewLogo] = useState<Blob | null>()
  const [logoError, setLogoError] = useState<string>()
  const [submitted, setSubmitted] = useState(false)
  const { pending, message, run } = useAuthAction()

  const preview = useMemo(() => (newLogo ? URL.createObjectURL(newLogo) : undefined), [newLogo])
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview])
  const shownLogo = newLogo === undefined ? logoUrl(saved.logoPath) : preview

  const emailError = email.trim() && !isEmail(email.trim()) ? 'Enter an email address, like name@example.com.' : undefined
  const websiteError = website.trim() && !isWebsite(website.trim()) ? 'Enter a web address, like example.com.' : undefined

  async function handleLogo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // lets the same file be picked again
    if (!file) return
    setLogoError(undefined)
    try {
      setNewLogo(await prepareLogo(file))
    } catch {
      setLogoError('This file couldn’t be read as an image. Choose a PNG, JPG or WebP.')
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitted(true)
    if (emailError || websiteError || SOCIALS.some(({ key }) => socialError(key, socials[key] ?? ''))) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    void run(async () => {
      let logoPath = newLogo === null ? null : (saved.logoPath ?? null)
      if (newLogo) {
        logoPath = `${user.id}/${crypto.randomUUID()}.png`
        const { error } = await supabase.storage.from(LOGO_BUCKET).upload(logoPath, newLogo, { contentType: 'image/png' })
        if (error)
          return { kind: 'error', text: 'The logo couldn’t be uploaded, so nothing was saved. Try again, or remove the logo to save the rest.' }
      }
      const cleaned = Object.fromEntries(SOCIALS.map(({ key }) => [key, cleanHandle(key, socials[key] ?? '')]).filter(([, handle]) => handle))
      const { error } = await supabase.auth.updateUser({
        data: {
          business_email: email.trim() || null,
          website: website.trim().replace(/^https?:\/\//i, '').replace(/\/$/, '') || null,
          business_address: address.trim() || null,
          payment_details: payment.trim() || null,
          socials: cleaned,
          logo_path: logoPath,
          business_info_done: true,
        },
      })
      const unused = error ? newLogo && logoPath : newLogo !== undefined && saved.logoPath
      if (unused) await supabase.storage.from(LOGO_BUCKET).remove([unused]) // a leftover file is harmless if this fails
      if (error) return { kind: 'error', text: error.message }
      setNewLogo(undefined)
      setSocials(cleaned)
      return { kind: 'info', text: 'Business information saved.' }
    })
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="grid max-w-2xl gap-6">
      <div>
        <p className="mb-1.5 font-semibold" id="logo-label">Logo</p>
        <div className="flex flex-wrap items-center gap-4">
          <div className="grid size-24 place-items-center rounded-lg border border-field bg-white p-2 text-sm text-press">
            {shownLogo ? <img src={shownLogo} alt="Your logo" className="size-full object-contain" /> : 'No logo'}
          </div>
          <label className="btn-line cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-3">
            {shownLogo ? 'Change logo' : 'Choose logo'}
            <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-describedby="logo-note" onChange={handleLogo} />
          </label>
          {shownLogo && <button type="button" className="text-link min-h-11 px-2" onClick={() => setNewLogo(null)}>Remove logo</button>}
        </div>
        <p id="logo-note" role={logoError ? 'alert' : undefined} className={`mt-1.5 text-sm ${logoError ? 'text-error' : 'text-muted'}`}>{logoError ?? 'PNG, JPG or WebP. Goes at the top of every invoice and receipt.'}</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Business email" error={submitted ? emailError : undefined}>
          {(props) => <input {...props} className="control" type="email" autoComplete="email" maxLength={120} value={email} onChange={(e) => setEmail(e.target.value)} />}
        </Field>
        <Field label="Website" error={submitted ? websiteError : undefined}>
          {(props) => <input {...props} className="control" type="url" autoComplete="url" maxLength={120} placeholder="example.com" value={website} onChange={(e) => setWebsite(e.target.value)} />}
        </Field>
      </div>
      <Field label="Address">
        {(props) => <textarea {...props} className="control py-2.5" rows={2} autoComplete="street-address" maxLength={160} value={address} onChange={(e) => setAddress(e.target.value)} />}
      </Field>
      <Field label="Payment details" hint="How customers should pay you. Fills in on each new invoice, where you can change it.">
        {(props) => <textarea {...props} className="control py-2.5" rows={3} maxLength={300} placeholder={'Bank name\nAccount name\nAccount number'} value={payment} onChange={(e) => setPayment(e.target.value)} />}
      </Field>

      <fieldset>
        <legend className="font-semibold">Social accounts</legend>
        <p className="mb-4 text-sm text-muted">Type the username or paste a link. The ones you fill in appear at the bottom of your documents.</p>
        <div className="grid gap-5 sm:grid-cols-2">
          {SOCIALS.map(({ key, label, example }) => (
            <Field key={key} label={label} error={submitted ? socialError(key, socials[key] ?? '') : undefined}>
              {(props) => (
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3.5 grid place-items-center"><SocialIcon name={key} className="size-5" /></span>
                  <input {...props} className="control pl-11" name={key} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={100} placeholder={example} value={socials[key] ?? ''} onChange={(e) => setSocials({ ...socials, [key]: e.target.value })} />
                </div>
              )}
            </Field>
          ))}
        </div>
      </fieldset>

      <FormMessage message={message} />
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn-brand" disabled={pending}>{pending ? 'Saving…' : 'Save business information'}</button>
        {onSkip && <button type="button" className="btn-line" disabled={pending} onClick={onSkip}>Skip for now</button>}
      </div>
    </form>
  )
}

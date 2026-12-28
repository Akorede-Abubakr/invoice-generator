import type { User } from '@supabase/supabase-js'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useSearchParams } from 'react-router'
import { Avatar } from '../components/Avatar'
import { BusinessForm } from '../components/BusinessForm'
import { DocumentPad } from '../components/DocumentPad'
import { FormMessage } from '../components/form'
import { Icon } from '../components/Icon'
import { OpenInvoice } from '../components/OpenInvoice'
import { OpenReceipt } from '../components/OpenReceipt'
import { Overview } from '../components/Overview'
import { ProfileForm } from '../components/ProfileForm'
import { ReceiptList } from '../components/ReceiptList'
import { RollCover } from '../components/RollCover'
import { SocialLinks } from '../components/SocialLinks'
import { ThemeToggle } from '../components/ThemeToggle'
import { useAuthAction } from '../hooks/useAuthAction'
import { useSignOut } from '../hooks/useSignOut'
import { useTheme, type Theme } from '../hooks/useTheme'
import { readBrand } from '../lib/brand'
import { nextNumber } from '../lib/document'
import { getOverview, type Overview as OverviewData } from '../lib/invoices'
import { findCountry, internationalPhone } from '../lib/profile'
import { supabase } from '../lib/supabase'
import { hasProfile, hasSeenBusinessStep, readUser } from '../lib/user'

const TABS = [
  { to: '/dashboard', label: 'Dashboard', icon: 'chart' },
  { to: '/dashboard/invoice', label: 'New invoice', icon: 'document' },
  { to: '/dashboard/receipt', label: 'Receipt', icon: 'receipt' },
  { to: '/dashboard/profile', label: 'Profile', icon: 'user' },
  { to: '/dashboard/settings', label: 'Settings', icon: 'settings' },
] as const

const joined = (user: User) => new Date(user.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })

function signInMethods(user: User) {
  const providers = (user.app_metadata.providers as string[] | undefined) ?? ['email']
  return providers.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(', ')
}

function Facts({ items }: { items: [string, string | undefined][] }) {
  return (
    <dl className="border-t border-line">
      {items.map(([label, value]) => value && (
        <div key={label} className="grid gap-x-6 border-b border-line py-4 sm:grid-cols-[12rem_1fr]">
          <dt className="text-muted">{label}</dt>
          <dd className="font-semibold whitespace-pre-line wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Profile({ user }: { user: User }) {
  const { fullName, avatarUrl, accountType, organizationName, teamSize, country, phone, businessEmail, website, address, paymentDetails, socials } = readUser(user)
  const { logoUrl } = readBrand(user)
  const picture = logoUrl ?? avatarUrl
  const place = findCountry(country ?? '')
  const name = organizationName ?? fullName ?? 'Your business'
  return (
    <>
      <div className="h-32 rounded-2xl bg-cover sm:h-44" aria-hidden="true" />
      <div className="-mt-12 flex flex-wrap items-end justify-between gap-5 px-1 sm:-mt-14 sm:px-8">
        <Avatar key={picture} url={picture} isLogo={Boolean(logoUrl)} name={name} className="size-24 border-4 border-page font-display text-4xl sm:size-28" />
        <div className="flex flex-wrap gap-3">
          <Link to="/dashboard/settings" className="btn-line">Edit details</Link>
        </div>
      </div>
      <div className="mt-5 px-1 sm:px-8">
        <h1 className="text-4xl font-bold wrap-anywhere">{name}</h1>
        <p className="mt-1 text-lg text-muted">This is the name on your invoices and receipts.</p>
        <h2 className="mt-10 mb-4 text-2xl font-bold">About</h2>
        <Facts
          items={[
            ['Business type', accountType === 'organization' ? 'Organization' : 'Individual'],
            ['Contact person', name === fullName ? undefined : fullName],
            ['Number of staff', teamSize],
            ['Country', place?.name],
            ['Phone', phone && internationalPhone(phone)],
            ['Business email', businessEmail],
            ['Website', website],
            ['Address', address],
            ['Payment details', paymentDetails],
            ['Account email', user.email],
            ['Member since', joined(user)],
          ]}
        />
        <SocialLinks socials={socials} className="mt-6" />
      </div>
    </>
  )
}

function GeneralSettings({ user }: { user: User }) {
  const { theme, setTheme } = useTheme()
  const options: { value: Theme; label: string }[] = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ]
  return (
    <div className="grid max-w-2xl gap-14">
      <fieldset>
        <legend className="mb-4 font-display text-2xl font-bold">Theme</legend>
        <div className="grid grid-cols-2 gap-3">
          {options.map(({ value, label }) => (
            <label key={value} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border border-field bg-surface px-4 font-semibold has-checked:border-brand has-checked:bg-band-canary has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
              <input type="radio" name="theme" value={value} checked={theme === value} onChange={() => setTheme(value)} className="size-5 accent-brand outline-none" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <section>
        <h2 className="mb-4 text-2xl font-bold">Sign-in</h2>
        <Facts items={[['Email', user.email], ['Sign-in method', signInMethods(user)]]} />
      </section>
    </div>
  )
}

function Settings({ user }: { user: User }) {
  return (
    <>
      <h1 className="mb-10 text-4xl font-bold">Settings</h1>
      <div className="grid gap-14">
        <section>
          <h2 className="mb-6 text-2xl font-bold">Registration details</h2>
          <ProfileForm user={user} />
        </section>
        <section>
          <h2 className="mb-6 text-2xl font-bold">Business information</h2>
          <BusinessForm user={user} />
        </section>
        <GeneralSettings user={user} />
      </div>
    </>
  )
}

/** Shown once after sign-up. Saving or skipping updates the session, which opens the workspace. */
function BusinessStep({ user }: { user: User }) {
  const { message, run } = useAuthAction()
  function skip() {
    void run(async () => {
      const { error } = await supabase.auth.updateUser({ data: { business_info_done: true } })
      return error && { kind: 'error', text: error.message }
    })
  }
  return (
    <>
      <h1 className="text-4xl font-bold">Add your business information</h1>
      <p className="mt-2 mb-8 max-w-[60ch] text-lg text-muted">It goes on your invoices and receipts. Fill in what you have; you can change it any time in Settings.</p>
      <BusinessForm user={user} onSkip={skip} />
      <div className="mt-4 max-w-2xl"><FormMessage message={message} /></div>
    </>
  )
}

function SignOutButton() {
  const { signOut, signingOut, error } = useSignOut()
  return (
    <>
      <button type="button" className="flex min-h-11 items-center gap-3 rounded-lg px-3 font-semibold hover:bg-tint" disabled={signingOut} onClick={signOut}>
        <Icon name="signOut" /> <span className="max-sm:sr-only">{signingOut ? 'Signing out…' : 'Sign out'}</span>
      </button>
      {error && <FormMessage message={{ kind: 'error', text: error }} />}
    </>
  )
}

/** The totals, loaded again each time the overview is opened. */
function useOverview(isOpen: boolean, isReady: boolean) {
  const [data, setData] = useState<OverviewData>()
  const [error, setError] = useState<string>()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!isReady) return
    let current = true
    void getOverview().then((reply) => {
      if (!current) return
      if (reply.ok) setData(reply.data)
      setError(reply.ok ? undefined : reply.error)
    })
    return () => {
      current = false
    }
  }, [isOpen, isReady, attempt])

  return { data, error, retry: () => setAttempt(attempt + 1) }
}

export default function Dashboard({ user }: { user: User }) {
  const { pathname } = useLocation()
  const path = pathname.replace(/\/$/, '')
  const [covered, setCovered] = useState(true)
  const registered = hasProfile(user)
  const complete = registered && hasSeenBusinessStep(user)
  const brand = readBrand(user)
  const openId = useSearchParams()[0].get('id')
  const overview = useOverview(path === '/dashboard', complete)
  const { lastInvoice, lastReceipt } = overview.data ?? {}

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[17rem_1fr]">
      {covered && <RollCover onDone={() => setCovered(false)} />}

      <div className="z-20 flex flex-col border-line bg-page max-lg:sticky max-lg:top-0 max-lg:border-b lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-r lg:p-5">
        <div className="flex items-center justify-between gap-3 max-lg:px-5 max-lg:pt-2">
          <Link to="/dashboard" className="flex min-h-11 items-center gap-2.5 font-display leading-tight font-bold">
            <img src="/favicon.svg" alt="" width="30" height="30" />
            <span className="max-w-40">Invoice &amp; Receipt Generator</span>
          </Link>
          <div className="flex items-center lg:hidden"><ThemeToggle /><SignOutButton /></div>
        </div>

        {complete && (
          <nav aria-label="Workspace" className="lg:mt-10">
            <ul className="grid grid-cols-5 gap-1 max-lg:px-3 max-lg:py-2 sm:flex lg:grid lg:grid-cols-1">
              {TABS.map(({ to, label, icon }) => (
                <li key={to} className="sm:shrink-0">
                  <NavLink to={to} end={to === '/dashboard'} className="relative isolate flex h-full min-h-11 items-center gap-3 rounded-lg px-3 font-semibold hover:bg-tint max-sm:flex-col max-sm:gap-1 max-sm:px-0 max-sm:py-2 max-sm:text-center max-sm:text-xs lg:min-h-12">
                    {({ isActive }) => (
                      <>
                        {isActive && <motion.span layoutId="workspace-tab" className="absolute inset-0 -z-10 rounded-lg bg-band-canary" transition={{ type: 'spring', duration: 0.35, bounce: 0.1 }} />}
                        <Icon name={icon} className="size-5 shrink-0" /> {label}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="mt-auto hidden border-t border-line pt-4 lg:grid">
          <div className="flex items-center justify-between pl-3 font-semibold">Theme <ThemeToggle /></div>
          <SignOutButton />
        </div>
      </div>

      <div className="min-w-0 overflow-x-clip px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto max-w-5xl">
          {registered && !complete ? (
            <BusinessStep user={user} />
          ) : !registered ? (
            <>
              <h1 className="text-4xl font-bold">Add your business details</h1>
              <p className="mt-2 mb-8 text-lg text-muted">Your business name goes on each invoice and receipt.</p>
              <ProfileForm user={user} />
            </>
          ) : (
            <>
              {path === '/dashboard' && <Overview data={overview.data} error={overview.error} onRetry={overview.retry} />}
              {path === '/dashboard/profile' && <Profile user={user} />}
              {path === '/dashboard/settings' && <Settings user={user} />}
              {/* Both stay mounted, so an unfinished document survives a visit to another tab. */}
              {path === '/dashboard/receipts' && (openId ? <OpenReceipt key={openId} id={openId} brand={brand} userId={user.id} /> : <ReceiptList />)}
              {path === '/dashboard/invoice' && openId && <OpenInvoice key={openId} id={openId} brand={brand} userId={user.id} />}
              <div hidden={path !== '/dashboard/invoice' || Boolean(openId)}>
                <h1 className="text-4xl font-bold">New invoice</h1>
                <p className="mt-2 max-w-[60ch] text-lg text-muted">Once created, it’s counted on your dashboard and stays there until you mark it as paid.</p>
                <div className="mt-10"><DocumentPad brand={brand} userId={user.id} suggestedNumber={lastInvoice ? nextNumber(lastInvoice) : undefined} /></div>
              </div>
              <div hidden={path !== '/dashboard/receipt'}>
                <h1 className="text-4xl font-bold">New receipt</h1>
                <p className="mt-2 max-w-[60ch] text-lg text-muted">For a customer who has already paid. It gets a QR code they can scan to check that it came from you. You can add a photo to each item.</p>
                <div className="mt-10"><DocumentPad brand={brand} userId={user.id} kind="receipt" suggestedNumber={lastReceipt ? nextNumber(lastReceipt) : undefined} /></div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

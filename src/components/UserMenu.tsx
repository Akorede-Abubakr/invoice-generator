import type { User } from '@supabase/supabase-js'
import { useEffect, useRef, useState } from 'react'
import { useSignOut } from '../hooks/useSignOut'
import { readUser } from '../lib/user'
import { Avatar } from './Avatar'
import { FormMessage } from './form'
import { Icon } from './Icon'

export function UserMenu({ user }: { user: User }) {
  const [open, setOpen] = useState(false)
  const { signOut, signingOut, error } = useSignOut()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const email = user.email ?? ''
  const { fullName, avatarUrl, accountType, organizationName, phone } = readUser(user)
  const name = fullName ?? organizationName ?? (email || 'Account')
  const providers = (user.app_metadata.providers as string[] | undefined) ?? ['email']

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div className="relative" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="flex min-h-11 items-center gap-2 rounded-full px-2 hover:bg-tint aria-expanded:bg-tint"
        aria-label={`Account: ${name}`}
        aria-expanded={open}
        aria-controls="user-panel"
        onClick={() => setOpen(!open)}
      >
        <Avatar url={avatarUrl} name={name} />
        <span className="hidden max-w-36 truncate sm:block">{name}</span>
        <Icon name="chevron" className="size-4" />
      </button>

      {open && (
        <div className="absolute top-full right-0 z-10 mt-2 grid w-[min(20rem,calc(100vw-2.5rem))] origin-top-right gap-4 rounded-xl bg-surface ring-1 ring-line p-5 shadow-[0_12px_32px_-8px_rgb(7_35_28/0.35)] transition-[opacity,transform] duration-150 ease-out starting:scale-95 starting:opacity-0" id="user-panel">
          <div className="grid wrap-anywhere">
            <strong>{name}</strong>
            {email && name !== email && <span>{email}</span>}
            {organizationName && name !== organizationName && <span>{organizationName}</span>}
          </div>
          <dl className="grid gap-2 border-t border-line pt-4 text-sm [&_dd]:text-right [&_div]:flex [&_div]:justify-between [&_div]:gap-4 [&_dt]:text-muted">
            {accountType && (
              <div>
                <dt>Account type</dt>
                <dd className="capitalize">{accountType}</dd>
              </div>
            )}
            {phone && (
              <div>
                <dt>Phone</dt>
                <dd>{phone}</dd>
              </div>
            )}
            <div>
              <dt>Sign-in method</dt>
              <dd>{providers.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(', ')}</dd>
            </div>
            <div>
              <dt>Member since</dt>
              <dd>{new Date(user.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}</dd>
            </div>
          </dl>
          {error && <FormMessage message={{ kind: 'error', text: error }} />}
          <button type="button" className="btn-line" disabled={signingOut} onClick={signOut}>
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      )}
    </div>
  )
}

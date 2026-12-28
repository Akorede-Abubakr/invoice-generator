import type { User } from '@supabase/supabase-js'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { NAV } from '../lib/nav'
import { Icon } from './Icon'
import { ThemeToggle } from './ThemeToggle'
import { UserMenu } from './UserMenu'

export function Header({ user }: { user?: User }) {
  const { pathname } = useLocation()
  // Remembers the page the menu was opened on, so changing page closes it.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpenOn(null)
      document.getElementById('menu-button')?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-page">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-canary focus:text-press focus:p-3">Skip to content</a>
      <div className="shell flex min-h-17 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 font-display leading-tight font-bold">
          <img src="/favicon.svg" alt="" width="30" height="30" />
          <span className={`max-w-40 sm:max-w-none lg:max-w-40 xl:max-w-none ${user ? 'max-[26rem]:sr-only' : ''}`}>Invoice &amp; Receipt Generator</span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex gap-1">
            {NAV.map(({ to, label }) => (
              <li key={to}>
                <NavLink to={to} className="relative flex min-h-11 items-center px-3 font-medium hover:text-brand">
                  {({ isActive }) => (
                    <>
                      {label}
                      {isActive && (
                        <motion.span layoutId="nav-mark" className="absolute inset-x-3 bottom-1 h-1 rounded-full bg-canary-deep" transition={{ type: 'spring', duration: 0.4, bounce: 0.1 }} />
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          {user ? (
            <>
              <Link to="/dashboard" className="hidden px-3 py-2.5 font-semibold hover:text-brand sm:block">Workspace</Link>
              <UserMenu key={user.id} user={user} />
            </>
          ) : (
            <>
              <Link to="/sign-in" className="hidden px-3 py-2.5 font-semibold hover:text-brand sm:block">Sign in</Link>
              <Link to="/register" className="btn-brand hidden min-h-11 px-5 sm:inline-flex">Create account</Link>
            </>
          )}
          <button id="menu-button" type="button" className="grid size-11 place-items-center rounded-full hover:bg-tint lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpenOn(open ? null : pathname)}>
            <Icon name={open ? 'close' : 'menu'} className="size-6" />
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Main" className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.25rem)] overflow-y-auto border-b border-line bg-page transition-[opacity,transform] duration-200 ease-out lg:hidden starting:-translate-y-2 starting:opacity-0">
          <ul className="shell grid py-3 text-lg font-medium">
            {[...NAV, ...(user ? [{ to: '/dashboard', label: 'Workspace' }] : [{ to: '/sign-in', label: 'Sign in' }])].map(({ to, label }) => (
              <li key={to}>
                <NavLink to={to} onClick={() => setOpenOn(null)} className={({ isActive }) => `flex min-h-12 items-center ${isActive ? 'font-bold text-brand' : ''}`}>{label}</NavLink>
              </li>
            ))}
          </ul>
          {!user && <div className="shell pb-5"><Link to="/register" className="btn-brand w-full">Create account</Link></div>}
        </nav>
      )}
    </header>
  )
}

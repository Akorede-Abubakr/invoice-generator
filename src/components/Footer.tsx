import { Link } from 'react-router'
import { NAV } from '../lib/nav'

export function Footer() {
  return (
    <footer className="mt-auto bg-cover text-white">
      <div className="shell flex flex-wrap items-start justify-between gap-8 py-10">
        <p className="max-w-60 font-display text-lg font-bold">Invoice &amp; Receipt Generator</p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6">
            {[...NAV, { to: '/sign-in', label: 'Sign in' }, { to: '/register', label: 'Create account' }].map(({ to, label }) => (
              <li key={to}><Link to={to} className="flex min-h-11 items-center underline-offset-4 hover:underline">{label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}

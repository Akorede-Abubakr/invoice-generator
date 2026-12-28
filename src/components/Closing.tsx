import type { User } from '@supabase/supabase-js'
import { Link } from 'react-router'

export function Closing({ user }: { user?: User }) {
  return (
    <section className="bg-band-canary">
      <div className="shell flex flex-wrap items-center justify-between gap-8 py-14 sm:py-20">
        <h2 className="max-w-[20ch] text-3xl leading-tight font-bold sm:text-5xl">Put your business name on the next invoice</h2>
        <Link to={user ? '/dashboard' : '/register'} className="btn-brand">{user ? 'Open your workspace' : 'Create your account'}</Link>
      </div>
    </section>
  )
}

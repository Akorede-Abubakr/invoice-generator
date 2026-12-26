import type { User } from '@supabase/supabase-js'
import { lazy } from 'react'
import { DocumentPad } from '../components/DocumentPad'
import { hasProfile, readUser } from '../lib/user'

const CompleteProfile = lazy(() => import('./CompleteProfile'))

export default function Dashboard({ user }: { user: User }) {
  if (!hasProfile(user)) return <CompleteProfile user={user} />

  const { fullName, organizationName } = readUser(user)
  return (
    <section className="shell overflow-x-clip py-12 sm:py-16">
      <h1 className="text-4xl font-bold">New invoice</h1>
      <p className="mt-2 max-w-[60ch] text-lg text-muted">Documents aren’t saved here yet. Print this one, or save it as a PDF, before you leave the page.</p>
      <div className="mt-10"><DocumentPad key={user.id} from={organizationName ?? fullName} /></div>
    </section>
  )
}

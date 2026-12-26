import type { User } from '@supabase/supabase-js'
import { Closing } from '../components/Closing'
import { Faq } from '../components/Faq'
import { PageIntro } from '../components/PageIntro'

export default function Questions({ user }: { user?: User }) {
  return (
    <>
      <PageIntro title="Questions and answers">How accounts, documents and payments work here.</PageIntro>
      <section className="shell py-14 sm:py-20"><div className="max-w-3xl"><Faq /></div></section>
      <Closing user={user} />
    </>
  )
}

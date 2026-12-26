import type { User } from '@supabase/supabase-js'
import { Link } from 'react-router'
import { Closing } from '../components/Closing'
import { DocumentPad } from '../components/DocumentPad'
import { Faq } from '../components/Faq'
import { QUESTIONS } from '../lib/questions'

const STEPS = [
  { title: 'Fill in the invoice', text: 'Who it’s for, what you sold and when payment is due. The total adds itself up.' },
  { title: 'Share it', text: 'Print it, or save it as a PDF and send it the way you already talk to your customer.' },
  { title: 'Mark it as paid', text: 'When the money arrives, the same details become a receipt. Nothing to type twice.' },
]

export default function Home({ user }: { user?: User }) {
  return (
    <>
      <section className="overflow-hidden bg-cover text-white">
        <div className="shell grid items-center gap-x-16 gap-y-12 py-12 sm:py-16 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <h1 className="text-[clamp(2.6rem,6vw,4.75rem)] leading-none font-bold">Write the invoice once. The receipt is ready when they pay.</h1>
            <p className="mt-6 max-w-[46ch] text-lg sm:text-xl">Invoices and receipts for people who work alone and organizations with staff. This one is live: change anything on it, then mark it as paid.</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link to={user ? '/dashboard' : '/register'} className="btn-canary">{user ? 'Open your workspace' : 'Create your account'}</Link>
              <Link to="/features" className="text-link py-3">See what it does</Link>
            </div>
          </div>
          <section aria-label="Sample invoice you can edit" className="flex min-w-0 lg:justify-end">
            <DocumentPad sample />
          </section>
        </div>
      </section>

      <section className="shell py-16 sm:py-24">
        <h2 className="text-3xl font-bold sm:text-5xl">From the job to the receipt</h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-0">
          {STEPS.map(({ title, text }, index) => (
            <li key={title} className="relative md:pr-10">
              <div className="flex items-center gap-4" aria-hidden="true">
                <span className={`grid size-12 shrink-0 place-items-center rounded-full font-display text-xl font-bold ${['bg-white', 'bg-rose', 'bg-canary'][index]}`}>{index + 1}</span>
                {index < 2 && <span className="hidden h-px flex-1 bg-field md:block" />}
              </div>
              <h3 className="mt-5 text-2xl font-bold">{title}</h3>
              <p className="mt-2 max-w-[40ch] text-lg text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid md:grid-cols-[1fr_1.3fr]">
        <div className="bg-white px-5 py-14 sm:px-8 md:py-20 md:pl-[max(2rem,calc((100vw-72rem)/2+2rem))]">
          <h2 className="text-3xl font-bold">On your own</h2>
          <p className="mt-3 max-w-[38ch] text-lg">Freelancers, traders, tutors, repairers. Register as an individual and invoice under your own name.</p>
          <Link to="/register?type=individual" className="text-link mt-6 inline-block py-2 text-brand">Register as an individual</Link>
        </div>
        <div className="bg-rose px-5 py-14 sm:px-8 md:py-20 md:pl-14">
          <h2 className="text-3xl font-bold sm:text-5xl">With a team</h2>
          <p className="mt-3 max-w-[46ch] text-lg">Shops, agencies, clinics, schools, charities. Register your organization so its name is the one customers see.</p>
          <Link to="/register?type=organization" className="text-link mt-6 inline-block py-2">Register an organization</Link>
        </div>
      </section>

      <section className="shell grid gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 className="text-3xl font-bold sm:text-4xl">Before you start</h2>
          <Link to="/faq" className="text-link mt-4 inline-block py-2 text-brand">Read all questions</Link>
        </div>
        <Faq items={QUESTIONS.slice(0, 4)} />
      </section>
      <Closing user={user} />
    </>
  )
}

import type { User } from '@supabase/supabase-js'
import { Closing } from '../components/Closing'
import { Icon } from '../components/Icon'
import { PageIntro } from '../components/PageIntro'

const SHEETS = [
  { title: 'Invoice', tone: 'bg-white ring-1 ring-line lg:-rotate-1', lead: 'Asks for money. Send it before you’re paid.', points: [
    'A number, so you can both refer to it', 'Your name and your customer’s', 'What you sold, with quantities and prices', 'The amount due and the date it’s due',
  ] },
  { title: 'Receipt', tone: 'bg-canary lg:rotate-1', lead: 'Proves money changed hands. Give it after you’re paid.', points: [
    'Its own number, and the invoice it settles', 'Who paid and who received it', 'What the payment was for', 'The amount, the date and how it was paid',
  ] },
]

const SITUATIONS = [
  ['You finished a job and the customer will pay later', 'Send an invoice.'],
  ['A customer paid your invoice', 'Mark it as paid and give them the receipt.'],
  ['Someone paid on the spot', 'Fill in the invoice, mark it as paid straight away and hand over the receipt.'],
  ['A customer needs approval before paying', 'Send an invoice. Their finance team will usually ask for one.'],
]

export default function Guide({ user }: { user?: User }) {
  return (
    <>
      <PageIntro title="Invoice or receipt?">An invoice asks for payment. A receipt confirms it. Most sales need both, in that order.</PageIntro>
      <section className="shell grid gap-8 py-14 sm:py-20 md:grid-cols-2 lg:gap-14">
        {SHEETS.map(({ title, tone, lead, points }) => (
          <article key={title} data-theme="light" className={`rounded-sm text-ink p-7 shadow-[0_18px_40px_-22px_rgb(7_35_28/0.5)] sm:p-10 ${tone}`}>
            <h2 className="text-4xl font-bold">{title}</h2>
            <p className="mt-3 text-xl">{lead}</p>
            <h3 className="mt-8 text-lg font-bold">What goes on it</h3>
            <ul className="mt-3 grid gap-3 text-lg">
              {points.map((point) => <li key={point} className="flex gap-3"><Icon name="check" className="mt-1 size-5 shrink-0 text-brand" />{point}</li>)}
            </ul>
          </article>
        ))}
      </section>
      <section className="border-t border-line">
        <div className="shell py-14 sm:py-20">
          <h2 className="text-3xl font-bold sm:text-4xl">Which one do you need now?</h2>
          <dl className="mt-8 border-t border-ink/30 text-lg">
            {SITUATIONS.map(([when, then]) => (
              <div key={when} className="grid gap-1 border-b border-ink/30 py-5 md:grid-cols-2 md:gap-10"><dt className="font-semibold">{when}</dt><dd>{then}</dd></div>
            ))}
          </dl>
          <p className="mt-8 max-w-[65ch] text-muted">Some countries require extra details, such as a tax number. Check with your tax authority before you rely on any template, including this one.</p>
        </div>
      </section>
      <Closing user={user} />
    </>
  )
}

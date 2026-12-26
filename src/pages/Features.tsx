import type { User } from '@supabase/supabase-js'
import { Closing } from '../components/Closing'
import { PageIntro } from '../components/PageIntro'

const GROUPS = [
  { title: 'On the invoice', tone: 'bg-white', items: [
    ['Any number of items', 'Give each one a description, quantity and price.'],
    ['Totals that add up', 'Tax and the amount due update as you type.'],
    ['Issue and due dates', 'Starts at today, with payment due in 14 days. Change either one.'],
    ['Ten currencies', 'Pick one and every amount on the page follows.'],
  ] },
  { title: 'On the receipt', tone: 'bg-canary', items: [
    ['Made from the invoice', 'Mark it as paid and the customer, items and total carry over.'],
    ['How they paid', 'Bank transfer, card, cash, mobile money or cheque.'],
    ['Linked by number', 'The receipt names the invoice it settles.'],
  ] },
  { title: 'For your customer', tone: 'bg-rose', items: [
    ['Print or PDF', 'Only the document is printed, without the rest of the page.'],
    ['Your name at the top', 'Your workspace fills in your name or your organization’s.'],
    ['Works on your phone', 'Write an invoice at the job, on the same page you use at a desk.'],
  ] },
]

export default function Features({ user }: { user?: User }) {
  return (
    <>
      <PageIntro title="What you can do with it">Everything here works today, on the homepage sample and in your workspace.</PageIntro>
      {GROUPS.map(({ title, tone, items }) => (
        <section key={title} className={tone}>
          <div className="shell grid gap-8 py-14 sm:py-20 lg:grid-cols-[1fr_2fr]">
            <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
            <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
              {items.map(([name, text]) => (
                <div key={name}><dt className="text-xl font-bold">{name}</dt><dd className="mt-1 max-w-[42ch] text-lg">{text}</dd></div>
              ))}
            </dl>
          </div>
        </section>
      ))}
      <Closing user={user} />
    </>
  )
}

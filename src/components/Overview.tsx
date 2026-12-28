import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { DEFAULT_CURRENCY, isoDate, money, showDate } from '../lib/document'
import type { Overview as Data } from '../lib/invoices'
import { MonthChart } from './MonthChart'

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

function Stat({ label, value, note }: { label: string; value: string; note: ReactNode }) {
  return (
    <div className="min-w-0 border-line p-4 sm:p-5">
      <dt className="text-muted">{label}</dt>
      {/* A normal space after the currency code, so a long amount breaks there and not inside the number. */}
      <dd className="mt-1 font-display text-3xl font-bold wrap-break-word">{value.replace(/\u00a0/g, ' ')}</dd>
      <dd className="mt-1 text-sm text-muted">{note}</dd>
    </div>
  )
}

export function ListRow({ to, title, note, amount, tag }: { to: string; title: string; note: string; amount: string; tag?: string }) {
  return (
    <li className="border-b border-line">
      <Link to={to} className="flex min-h-16 items-center justify-between gap-x-4 px-2 py-2.5 hover:bg-tint">
        <span className="min-w-0">
          <span className="block font-semibold wrap-anywhere">{title}</span>
          <span className="text-sm text-muted">{note}</span>
          {tag && <strong className="ml-2 rounded-sm bg-error-tint px-1.5 py-0.5 text-sm text-error">{tag}</strong>}
        </span>
        <span className="shrink-0 font-semibold tabular-nums">{amount}</span>
      </Link>
    </li>
  )
}

/** How the business is doing: totals, the last six months, and who still has to pay. */
export function Overview({ data, error, onRetry }: { data?: Data; error?: string; onRetry: () => void }) {
  const [picked, setPicked] = useState<string>()

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-4xl font-bold">Dashboard</h1>
          <p className="mt-1 text-lg text-muted">What you’ve billed, and what’s been paid.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/dashboard/receipt" className="btn-line">New receipt</Link>
          <Link to="/dashboard/invoice" className="btn-canary">New invoice</Link>
        </div>
      </div>
      {error && (
        <div role="alert" className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-error-tint p-4">
          <p>{data ? 'These numbers may be out of date.' : 'Your numbers couldn’t be loaded.'} {error}</p>
          <button type="button" className="btn-line" onClick={onRetry}>Try again</button>
        </div>
      )}
      {data ? <Numbers data={data} picked={picked} onPick={setPicked} /> : !error && <p role="status" className="mt-10 text-lg text-muted">Loading your numbers…</p>}
    </>
  )
}

function Numbers({ data, picked, onPick }: { data: Data; picked?: string; onPick: (currency: string) => void }) {
  const { months, currencies } = data
  const current = currencies.find((c) => c.currency === picked) ?? currencies[0] ?? { currency: DEFAULT_CURRENCY, received: 0, unpaid: 0, unpaidCount: 0, overdue: 0, overdueCount: 0 }
  const { currency } = current
  const cash = (value: number) => money(value, currency)
  const thisMonth = months[months.length - 1]
  const today = isoDate()
  const labels = months.map((m) => m.month)

  return (
    <>
      {currencies.length > 1 && (
        <label className="mt-8 flex items-center gap-3">
          Show amounts in
          <select className="min-h-11 rounded-lg border border-field bg-surface px-3" value={currency} onChange={(e) => onPick(e.target.value)}>
            {currencies.map((c) => <option key={c.currency}>{c.currency}</option>)}
          </select>
        </label>
      )}

      <dl className="mt-8 grid grid-cols-2 overflow-hidden rounded-xl border border-line max-sm:[&>*:nth-child(-n+2)]:col-span-2 max-xl:[&>*:nth-child(-n+2)]:border-b sm:[&>*:nth-child(1)]:border-r xl:grid-cols-[1.5fr_1.5fr_1fr_1fr] xl:[&>*:nth-child(2)]:border-r [&>*:nth-child(3)]:border-r">
        <Stat label="Money received" value={cash(current.received)} note={`${cash(thisMonth.received[currency] ?? 0)} this month`} />
        <Stat
          label="Still unpaid"
          value={cash(current.unpaid)}
          note={current.overdueCount > 0
            ? <strong className="text-error">{cash(current.overdue)} is overdue</strong>
            : current.unpaidCount > 0 ? `On ${plural(current.unpaidCount, 'invoice', 'invoices')}` : 'Nothing to collect'}
        />
        <Stat label="Invoices created" value={data.invoices.toLocaleString()} note={`${thisMonth.invoices} this month`} />
        <Stat label="Receipts created" value={data.receipts.toLocaleString()} note={`${thisMonth.receipts} this month`} />
      </dl>

      <div className="mt-12 grid gap-x-12 gap-y-12 xl:grid-cols-2">
        <MonthChart title={`Money received (${currency})`} months={labels} series={[{ name: 'Received', color: 'var(--color-chart-invoice)', values: months.map((m) => m.received[currency] ?? 0) }]} format={cash} />
        <MonthChart
          title="Invoices and receipts"
          wholeNumbers
          months={labels}
          series={[
            { name: 'Invoices', color: 'var(--color-chart-invoice)', values: months.map((m) => m.invoices) },
            { name: 'Receipts', color: 'var(--color-chart-receipt)', values: months.map((m) => m.receipts) },
          ]}
          format={(value) => value.toLocaleString()}
        />
      </div>

      <div className="mt-14 grid items-start gap-x-12 gap-y-12 xl:grid-cols-2">
        <section>
          <h2 className="text-xl font-bold">Unpaid invoices</h2>
          <p className="mt-1 text-muted">Open one to print it again or mark it as paid.</p>
          {data.unpaid.length > 0 ? (
            <ul className="mt-3 border-t border-line">
              {data.unpaid.map((invoice) => (
                <ListRow key={invoice.id} to={`/dashboard/invoice?id=${invoice.id}`} title={`${invoice.number}${invoice.customer && `, ${invoice.customer}`}`} note={`Due ${showDate(invoice.due)}`} tag={invoice.due < today ? 'Overdue' : undefined} amount={money(invoice.total, invoice.currency)} />
              ))}
            </ul>
          ) : (
            <p className="mt-3 border-t border-line py-4">{data.invoices > 0 ? 'Every invoice has been paid.' : 'The invoices you create will be listed here until they’re paid.'}</p>
          )}
        </section>
        <section>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-bold">Latest receipts</h2>
            {data.receipts > 0 && <Link to="/dashboard/receipts" className="text-link shrink-0">View all</Link>}
          </div>
          <p className="mt-1 text-muted">Open one to view it or print it again.</p>
          {data.recentReceipts.length > 0 ? (
            <ul className="mt-3 border-t border-line">
              {data.recentReceipts.map((receipt) => (
                <ListRow key={receipt.id} to={`/dashboard/receipts?id=${receipt.id}`} title={`${receipt.number}${receipt.customer && `, ${receipt.customer}`}`} note={`Paid ${showDate(receipt.paidOn)}`} amount={money(receipt.total, receipt.currency)} />
              ))}
            </ul>
          ) : (
            <p className="mt-3 border-t border-line py-4">Mark an invoice as paid, or create a receipt, and it will be listed here.</p>
          )}
        </section>
      </div>
    </>
  )
}

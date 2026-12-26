import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'

type Item = { id: number; description: string; quantity: string; price: string }
type Doc = {
  from: string
  to: string
  issued: string
  due: string
  currency: string
  taxRate: string
  method: string
  items: Item[]
}

const CURRENCIES = ['USD', 'EUR', 'GBP', 'NGN', 'GHS', 'KES', 'ZAR', 'INR', 'CAD', 'AUD']
const METHODS = ['Bank transfer', 'Card', 'Cash', 'Mobile money', 'Cheque']
const EASE_OUT = [0.23, 1, 0.32, 1] as const

const isoDate = (daysAhead = 0) => {
  const date = new Date()
  date.setDate(date.getDate() + daysAhead)
  // Local calendar date; toISOString alone would give the UTC one.
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}
const showDate = (iso: string) =>
  iso ? new Date(`${iso}T00:00`).toLocaleDateString(undefined, { dateStyle: 'medium' }) : 'Not set'

const amount = (value: string) => Math.max(0, Number(value) || 0)
const round = (value: number) => Math.round(value * 100) / 100
const lineTotal = (item: Item) => round(amount(item.quantity) * amount(item.price))

function totals(doc: Doc) {
  const subtotal = round(doc.items.reduce((sum, item) => sum + lineTotal(item), 0))
  const tax = round((subtotal * amount(doc.taxRate)) / 100)
  return { subtotal, tax, total: round(subtotal + tax) }
}

const money = (value: number, currency: string) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value)

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt>{label}</dt>
      <dd className="tabular-nums">{children}</dd>
    </div>
  )
}

/** A finished document: the receipt on screen, and whichever document is being printed. */
function ReadOnlyDocument({ doc, paid, still }: { doc: Doc; paid: boolean; still?: boolean }) {
  const { subtotal, tax, total } = totals(doc)
  return (
    <div className="grid gap-6 text-[0.9375rem]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-display text-3xl font-bold">{paid ? 'Receipt' : 'Invoice'}</p>
          <p>{paid ? 'REC-001, for invoice INV-001' : 'INV-001'}</p>
        </div>
        {paid && (
          <motion.p
            // Printing captures the first frame, so the stamp must already be there.
            initial={still ? false : { opacity: 0, scale: 1.35, rotate: -8 }}
            animate={{ opacity: 1, scale: 1, rotate: -8 }}
            transition={{ type: 'spring', duration: 0.5, bounce: 0.2, delay: 0.22 }}
            className="rounded-md border-[3px] border-brand px-3 font-display text-2xl font-extrabold text-brand"
          >
            Paid
          </motion.p>
        )}
      </div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 [&_dd]:font-semibold [&_dd]:wrap-anywhere">
        <div><dt>From</dt><dd>{doc.from || 'Your business'}</dd></div>
        <div><dt>{paid ? 'Received from' : 'Bill to'}</dt><dd>{doc.to || 'Your customer'}</dd></div>
        <div><dt>{paid ? 'Date paid' : 'Issued'}</dt><dd>{showDate(paid ? isoDate() : doc.issued)}</dd></div>
        <div><dt>{paid ? 'Paid by' : 'Due'}</dt><dd>{paid ? doc.method : showDate(doc.due)}</dd></div>
      </dl>
      <table className="w-full border-y border-ink/30">
        <caption className="sr-only">Items</caption>
        <thead className="sr-only"><tr><th>Item</th><th>Amount</th></tr></thead>
        <tbody>
          {doc.items.map((item) => (
            <tr key={item.id} className="align-top">
              <td className="py-2 pr-4 wrap-anywhere">
                {item.description || 'Item'}
                <span className="block text-sm">
                  {amount(item.quantity)} at {money(amount(item.price), doc.currency)}
                </span>
              </td>
              <td className="py-2 text-right tabular-nums">{money(lineTotal(item), doc.currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="ml-auto grid w-full max-w-64 gap-1.5">
        {tax > 0 && <Row label="Subtotal">{money(subtotal, doc.currency)}</Row>}
        {tax > 0 && <Row label={`Tax (${amount(doc.taxRate)}%)`}>{money(tax, doc.currency)}</Row>}
        <div className="font-display text-xl font-bold">
          <Row label={paid ? 'Amount paid' : 'Amount due'}>{money(total, doc.currency)}</Row>
        </div>
      </dl>
    </div>
  )
}

function InvoiceEditor({ doc, onChange }: { doc: Doc; onChange: (doc: Doc) => void }) {
  const id = useId()
  const { tax, total } = totals(doc)
  const set = (patch: Partial<Doc>) => onChange({ ...doc, ...patch })
  const setItem = (itemId: number, patch: Partial<Item>) =>
    set({ items: doc.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)) })

  return (
    <div className="grid gap-5 text-[0.9375rem]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-display text-3xl font-bold">Invoice</p>
          <p className="text-muted">INV-001</p>
        </div>
        <label className="grid text-sm text-muted">
          Currency
          <select className="on-paper text-base text-ink" value={doc.currency} onChange={(e) => set({ currency: e.target.value })}>
            {CURRENCIES.map((code) => <option key={code}>{code}</option>)}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-2 gap-x-5 gap-y-3 [&_input]:w-full [&_input]:min-w-0 [&_input]:text-base [&_input]:text-ink [&_label]:min-w-0 [&_label]:text-sm [&_label]:text-muted">
        <label>From<input className="on-paper font-semibold" autoComplete="off" maxLength={80} placeholder="Your business" value={doc.from} onChange={(e) => set({ from: e.target.value })} /></label>
        <label>Bill to<input className="on-paper font-semibold" autoComplete="off" maxLength={80} placeholder="Your customer" value={doc.to} onChange={(e) => set({ to: e.target.value })} /></label>
        <label>Issued<input className="on-paper" type="date" value={doc.issued} onChange={(e) => set({ issued: e.target.value })} /></label>
        <label>Due<input className="on-paper" type="date" min={doc.issued} value={doc.due} onChange={(e) => set({ due: e.target.value })} /></label>
      </div>

      <div>
        <div className="hidden grid-cols-[1fr_3rem_5.5rem_2.25rem] gap-2 text-sm text-muted sm:grid" aria-hidden="true">
          <span>Item</span><span>Qty</span><span>Price</span>
        </div>
        <ul>
          {doc.items.map((item, index) => (
            <li key={item.id} className="grid grid-cols-[1fr_1fr_2.25rem] gap-x-3 gap-y-1 py-2 sm:grid-cols-[1fr_3rem_5.5rem_2.25rem] sm:gap-x-2 sm:py-1 [&_input]:w-full [&_input]:min-w-0">
              <input className="on-paper max-sm:col-span-full" aria-label={`Item ${index + 1}`} autoComplete="off" maxLength={120} placeholder="What you sold" value={item.description} onChange={(e) => setItem(item.id, { description: e.target.value })} />
              <input className="on-paper" placeholder="Qty" aria-label={`Quantity of item ${index + 1}`} type="number" inputMode="decimal" min="0" step="any" value={item.quantity} onChange={(e) => setItem(item.id, { quantity: e.target.value })} />
              <input className="on-paper" placeholder="Price" aria-label={`Price of item ${index + 1}`} type="number" inputMode="decimal" min="0" step="any" value={item.price} onChange={(e) => setItem(item.id, { price: e.target.value })} />
              {doc.items.length > 1 && (
                <button type="button" className="grid size-9 place-items-center rounded-full text-muted hover:bg-mist hover:text-ink" aria-label={`Remove item ${index + 1}`} onClick={() => set({ items: doc.items.filter((i) => i.id !== item.id) })}>
                  <Icon name="close" className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="mt-1 flex min-h-10 items-center gap-1.5 font-semibold text-brand hover:underline"
          onClick={() => set({ items: [...doc.items, { id: Math.max(...doc.items.map((i) => i.id)) + 1, description: '', quantity: '1', price: '' }] })}
        >
          <Icon name="plus" className="size-4" /> Add item
        </button>
      </div>

      <div className="grid gap-1.5 border-t border-ink/30 pt-3">
        <div className="flex items-center justify-between gap-4">
          <label htmlFor={`${id}-tax`}>Tax %</label>
          <span className="flex items-center gap-4 tabular-nums">
            <input id={`${id}-tax`} className="on-paper w-16" type="number" inputMode="decimal" min="0" max="100" step="any" value={doc.taxRate} onChange={(e) => set({ taxRate: e.target.value })} />
            {money(tax, doc.currency)}
          </span>
        </div>
        <p className="flex flex-wrap items-baseline justify-between gap-x-4 font-display text-2xl font-bold">
          Amount due <output className="tabular-nums">{money(total, doc.currency)}</output>
        </p>
      </div>
    </div>
  )
}

const SHEET = 'relative rounded-sm p-5 shadow-[0_18px_40px_-18px_rgb(7_35_28/0.55)] sm:p-8 [grid-area:1/1]'

/** An invoice you fill in. Marking it paid tears it off the pad and leaves the receipt. */
export function DocumentPad({ from = '', sample = false }: { from?: string; sample?: boolean }) {
  const [paid, setPaid] = useState(false)
  const [printing, setPrinting] = useState(false)
  const [doc, setDoc] = useState<Doc>(() => ({
    from: from || (sample ? 'Harbour Print' : ''),
    to: sample ? 'Corner Bakery' : '',
    issued: isoDate(),
    due: isoDate(14),
    currency: 'USD',
    taxRate: '0',
    method: METHODS[0],
    items: sample
      ? [
          { id: 1, description: 'Menu design', quantity: '1', price: '180' },
          { id: 2, description: 'Printed menus', quantity: '40', price: '2.5' },
        ]
      : [{ id: 1, description: '', quantity: '1', price: '' }],
  }))
  const number = paid ? 'REC-001' : 'INV-001'

  useEffect(() => {
    if (!printing) return
    const title = document.title
    document.title = number // the suggested file name when saving as PDF
    const done = () => setPrinting(false)
    window.addEventListener('afterprint', done)
    window.print()
    return () => {
      window.removeEventListener('afterprint', done)
      document.title = title
    }
  }, [printing, number])

  return (
    <div className="w-full max-w-xl">
      <div className="relative isolate grid text-ink">
        <motion.div aria-hidden="true" className="absolute inset-0 -z-10 rounded-sm bg-rose" initial={{ rotate: 0 }} animate={{ rotate: 3.2 }} transition={{ duration: 0.9, delay: 0.25, ease: EASE_OUT }} />
        <motion.div aria-hidden="true" className="absolute inset-0 -z-10 rounded-sm bg-canary-deep" initial={{ rotate: 0 }} animate={{ rotate: paid ? 0 : -1.8 }} transition={{ duration: 0.9, delay: paid ? 0 : 0.25, ease: EASE_OUT }} />
        <AnimatePresence initial={false}>
          {paid ? (
            <motion.div
              key="receipt"
              className={`${SHEET} z-0 bg-canary`}
              initial={{ opacity: 0, rotate: -1.8 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.2, delay: 0.25 } }}
              transition={{ duration: 0.4, ease: EASE_OUT, opacity: { duration: 0.1 } }}
            >
              <ReadOnlyDocument doc={doc} paid />
            </motion.div>
          ) : (
            <motion.div
              key="invoice"
              className={`${SHEET} z-10 origin-top-left bg-white`}
              initial={{ opacity: 0, y: -90, rotate: -7 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, y: -90, rotate: -7, transition: { duration: 0.6, ease: EASE_OUT, opacity: { duration: 0.25, delay: 0.2 } } }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
            >
              <InvoiceEditor doc={doc} onChange={setDoc} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button type="button" className={paid ? 'btn-line' : 'btn-canary'} onClick={() => setPaid(!paid)}>
          {paid ? 'Back to invoice' : 'Mark as paid'}
        </button>
        <button type="button" className={paid ? 'btn-canary' : 'btn-line'} onClick={() => setPrinting(true)}>
          Print or save as PDF
        </button>
        {paid && (
          <label className="flex items-center gap-2">
            Paid by
            <select className="min-h-11 rounded-lg bg-white px-3 text-ink ring-1 ring-field" value={doc.method} onChange={(e) => setDoc({ ...doc, method: e.target.value })}>
              {METHODS.map((method) => <option key={method}>{method}</option>)}
            </select>
          </label>
        )}
      </div>
      <p className="sr-only" role="status">{paid ? 'Receipt REC-001 is ready.' : ''}</p>

      {printing && createPortal(
        <div className="print-root text-black"><ReadOnlyDocument doc={doc} paid={paid} still /></div>,
        document.body,
      )}
    </div>
  )
}

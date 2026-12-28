import { motion } from 'motion/react'
import { useId, type ReactNode } from 'react'
import type { Brand } from '../lib/brand'
import { amount, CURRENCIES, lineTotal, METHODS, money, receiptNumber, showDate, totals, type Doc, type Item } from '../lib/document'
import { Icon } from './Icon'
import { ItemPhoto, PhotoGrid } from './ProductPhotos'
import { QrCode } from './QrCode'
import { SocialLinks } from './SocialLinks'

export type Kind = 'invoice' | 'receipt'
export type PhotoFieldOf = (item: Item, position: number) => ReactNode

function BrandHeader({ brand, name, title, children }: { brand: Brand; name: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-ink/30 pb-4">
      <div className="flex min-w-0 flex-1 items-start gap-3 max-sm:flex-col max-sm:gap-2">
        {brand.logoUrl && <img src={brand.logoUrl} alt="" className="size-14 shrink-0 object-contain object-left-top" />}
        <div className="min-w-0 max-sm:w-full">
          {name}
          <address className="text-sm leading-snug text-muted not-italic wrap-anywhere">
            {brand.contact.map((line) => <span key={line} className="block whitespace-pre-line">{line}</span>)}
          </address>
        </div>
      </div>
      <div className="shrink-0 text-right">
        <p className="font-display text-3xl leading-none font-bold">{title}</p>
        {children}
      </div>
    </div>
  )
}

function Stamp({ still }: { still?: boolean }) {
  return (
    <motion.p
      // Printing captures the first frame, so the stamp must already be there.
      initial={still ? false : { opacity: 0, scale: 1.35, rotate: -8 }}
      animate={{ opacity: 1, scale: 1, rotate: -8 }}
      transition={{ type: 'spring', duration: 0.5, bounce: 0.2, delay: 0.22 }}
      className="mt-3 inline-block rounded-md border-[3px] border-brand px-3 font-display text-2xl font-extrabold text-brand"
    >
      Paid
    </motion.p>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt>{label}</dt>
      <dd className="tabular-nums">{children}</dd>
    </div>
  )
}

/** A finished document: an invoice's receipt on screen, and whichever document is being printed. */
export function ReadOnlyDocument({ doc, brand, kind, paid, still, photoField, oldPhotos = [], qrText }: {
  doc: Doc
  brand: Brand
  kind: Kind
  /** True for any receipt, including the one made from an invoice. */
  paid: boolean
  still?: boolean
  /** Lets the photo of each item still be changed. */
  photoField?: PhotoFieldOf
  oldPhotos?: string[]
  /** The address that proves who issued this receipt. */
  qrText?: string
}) {
  const { subtotal, tax, total } = totals(doc)
  return (
    <div className="grid gap-5 text-[0.9375rem]">
      <BrandHeader brand={brand} title={paid ? 'Receipt' : 'Invoice'} name={<p className="font-display text-xl leading-tight font-bold wrap-anywhere">{doc.from || 'Your business'}</p>}>
        <p className="mt-1">{paid && kind === 'invoice' ? receiptNumber(doc.number) : doc.number}</p>
        {paid && kind === 'invoice' && <p className="text-sm text-muted">For invoice {doc.number}</p>}
        {paid && <Stamp still={still} />}
      </BrandHeader>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-[1.4fr_1fr_1fr] [&_dd]:font-semibold [&_dd]:wrap-anywhere [&_dt]:text-sm [&_dt]:text-muted">
        <div className="max-sm:col-span-2"><dt>{paid ? 'Received from' : 'Bill to'}</dt><dd>{doc.to || 'Your customer'}</dd></div>
        <div><dt>{paid ? 'Date paid' : 'Issued'}</dt><dd>{showDate(paid ? doc.paidOn : doc.issued)}</dd></div>
        <div><dt>{paid ? 'Paid by' : 'Due'}</dt><dd>{paid ? doc.method : showDate(doc.due)}</dd></div>
      </dl>
      <table className="w-full border-y border-ink/30">
        <caption className="sr-only">Items</caption>
        <thead className="sr-only"><tr><th>Item</th><th>Amount</th></tr></thead>
        <tbody>
          {doc.items.map((item, index) => (
            <tr key={item.id} className="break-inside-avoid align-top">
              <td className="py-2 pr-4 wrap-anywhere">
                <div className="flex items-start gap-3">
                  {paid && (photoField ? photoField(item, index + 1) : item.photo && <ItemPhoto url={item.photo.url} name={item.description} />)}
                  <div className="min-w-0">
                    {item.description || 'Item'}
                    <span className="block text-sm">{amount(item.quantity)} at {money(amount(item.price), doc.currency)}</span>
                  </div>
                </div>
              </td>
              <td className="py-2 text-right tabular-nums">{money(lineTotal(item), doc.currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <PhotoGrid urls={oldPhotos} />
      <div className="grid break-inside-avoid gap-5 sm:grid-cols-2">
        <div className="max-sm:order-last">
          {!paid && doc.payment.trim() && (
            <>
              <p className="text-sm text-muted">Payment details</p>
              <p className="font-semibold whitespace-pre-line wrap-anywhere">{doc.payment.trim()}</p>
            </>
          )}
          {qrText && (
            <div className="flex items-center gap-3">
              <QrCode text={qrText} label="QR code to check this receipt" className="size-32 shrink-0" />
              <p className="text-sm leading-snug">Scan to check that <strong className="wrap-anywhere">{doc.from}</strong> issued this receipt.</p>
            </div>
          )}
        </div>
        <dl className="grid content-start gap-1.5">
          {tax > 0 && <Row label="Subtotal">{money(subtotal, doc.currency)}</Row>}
          {tax > 0 && <Row label={`Tax (${amount(doc.taxRate)}%)`}>{money(tax, doc.currency)}</Row>}
          <div className="font-display text-xl font-bold">
            <Row label={paid ? 'Amount paid' : 'Amount due'}>{money(total, doc.currency)}</Row>
          </div>
        </dl>
      </div>
      <SocialLinks socials={brand.socials} className="justify-end border-t border-ink/30 pt-4 text-sm" />
    </div>
  )
}

export function DocumentEditor({ doc, brand, kind, photoField, onChange }: {
  doc: Doc
  brand: Brand
  kind: Kind
  photoField?: PhotoFieldOf
  onChange: (doc: Doc) => void
}) {
  const id = useId()
  const isReceipt = kind === 'receipt'
  const { tax, total } = totals(doc)
  const set = (patch: Partial<Doc>) => onChange({ ...doc, ...patch })
  const setItem = (itemId: number, patch: Partial<Item>) =>
    set({ items: doc.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)) })

  return (
    <div className="grid gap-4 text-[0.9375rem]">
      <BrandHeader
        brand={brand}
        title={isReceipt ? 'Receipt' : 'Invoice'}
        name={<input className="on-paper -ml-1 w-full min-w-0 font-display text-xl font-bold" aria-label="Your business name" autoComplete="off" maxLength={80} placeholder="Your business" value={doc.from} onChange={(e) => set({ from: e.target.value })} />}
      >
        <input className="on-paper mt-1 w-24 text-right" aria-label={`${isReceipt ? 'Receipt' : 'Invoice'} number`} autoComplete="off" maxLength={20} value={doc.number} onChange={(e) => set({ number: e.target.value })} />
        {isReceipt && <div><Stamp /></div>}
      </BrandHeader>

      <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-[1.2fr_1fr_1fr] [&_input]:w-full [&_input]:min-w-0 [&_input]:text-base [&_input]:text-ink [&_label]:min-w-0 [&_label]:text-sm [&_label]:text-muted">
        <label className="max-sm:col-span-2">{isReceipt ? 'Received from' : 'Bill to'}<input className="on-paper font-semibold" autoComplete="off" maxLength={80} placeholder="Your customer" value={doc.to} onChange={(e) => set({ to: e.target.value })} /></label>
        {isReceipt ? (
          <>
            <label>Date paid<input className="on-paper" type="date" value={doc.paidOn} onChange={(e) => set({ paidOn: e.target.value })} /></label>
            <label>Paid by
              <select className="on-paper w-full text-base text-ink" value={doc.method} onChange={(e) => set({ method: e.target.value })}>
                {METHODS.map((method) => <option key={method}>{method}</option>)}
              </select>
            </label>
          </>
        ) : (
          <>
            <label>Issued<input className="on-paper" type="date" value={doc.issued} onChange={(e) => set({ issued: e.target.value })} /></label>
            <label>Due<input className="on-paper" type="date" min={doc.issued} value={doc.due} onChange={(e) => set({ due: e.target.value })} /></label>
          </>
        )}
      </div>

      <div>
        <div className={`hidden grid-cols-[1fr_3rem_5.5rem_2.25rem] gap-2 text-sm text-muted sm:grid ${photoField ? 'pl-19' : ''}`} aria-hidden="true">
          <span>Item or service</span><span>Qty</span><span>Price</span>
        </div>
        <ul>
          {doc.items.map((item, index) => (
            <li key={item.id} className={`flex items-center gap-3 ${photoField ? 'py-2' : 'py-2 sm:py-1'}`}>
              {photoField?.(item, index + 1)}
              <div className="grid min-w-0 flex-1 grid-cols-[1fr_1fr_2.25rem] gap-x-3 gap-y-1 sm:grid-cols-[1fr_3rem_5.5rem_2.25rem] sm:gap-x-2 [&_input]:w-full [&_input]:min-w-0">
                <input className="on-paper max-sm:col-span-full" aria-label={`Item ${index + 1}`} autoComplete="off" maxLength={120} placeholder="What you sold" value={item.description} onChange={(e) => setItem(item.id, { description: e.target.value })} />
                <input className="on-paper" placeholder="Qty" aria-label={`Quantity of item ${index + 1}`} type="number" inputMode="decimal" min="0" step="any" value={item.quantity} onChange={(e) => setItem(item.id, { quantity: e.target.value })} />
                <input className="on-paper" placeholder="Price" aria-label={`Price of item ${index + 1}`} type="number" inputMode="decimal" min="0" step="any" value={item.price} onChange={(e) => setItem(item.id, { price: e.target.value })} />
                {doc.items.length > 1 && (
                  <button type="button" className="grid size-9 place-items-center rounded-full text-muted hover:bg-brand/10 hover:text-ink" aria-label={`Remove item ${index + 1}`} onClick={() => set({ items: doc.items.filter((i) => i.id !== item.id) })}>
                    <Icon name="close" className="size-4" />
                  </button>
                )}
              </div>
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

      <div className="grid gap-x-8 gap-y-4 border-t border-ink/30 pt-3 sm:grid-cols-2">
        {!isReceipt && (
          <label className="flex flex-col text-sm text-muted max-sm:order-last">
            Payment details
            <textarea className="on-paper field-sizing-content min-h-20 w-full resize-none py-1.5 text-base text-ink" rows={3} maxLength={300} placeholder={'Bank, account name\nand account number'} value={doc.payment} onChange={(e) => set({ payment: e.target.value })} />
          </label>
        )}
        <div className="grid content-start gap-1 sm:col-start-2">
          <div className="flex items-center justify-between gap-4">
            <label htmlFor={`${id}-currency`}>Currency</label>
            <select id={`${id}-currency`} className="on-paper" value={doc.currency} onChange={(e) => set({ currency: e.target.value })}>
              {CURRENCIES.map((code) => <option key={code}>{code}</option>)}
            </select>
          </div>
          <div className="flex items-center justify-between gap-4">
            <label htmlFor={`${id}-tax`}>Tax %</label>
            <span className="flex items-center gap-3 tabular-nums">
              <input id={`${id}-tax`} className="on-paper w-14" type="number" inputMode="decimal" min="0" max="100" step="any" value={doc.taxRate} onChange={(e) => set({ taxRate: e.target.value })} />
              {money(tax, doc.currency)}
            </span>
          </div>
          <p className="mt-1 flex flex-wrap items-baseline justify-between gap-x-4 font-display text-xl font-bold">
            {isReceipt ? 'Amount paid' : 'Amount due'} <output className="tabular-nums">{money(total, doc.currency)}</output>
          </p>
        </div>
      </div>
      <SocialLinks socials={brand.socials} className="justify-end border-t border-ink/30 pt-4 text-sm" />
    </div>
  )
}

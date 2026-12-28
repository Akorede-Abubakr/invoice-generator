/** A product photo. While a receipt is being written it has a `blob`, and a `path` once uploaded. */
export type Photo = { url: string; blob?: Blob; path?: string }

export type Item = { id: number; description: string; quantity: string; price: string; photo?: Photo }

export type Doc = {
  number: string
  from: string
  to: string
  issued: string
  /** The due date of an invoice. */
  due: string
  paidOn: string
  method: string
  currency: string
  taxRate: string
  payment: string
  items: Item[]
}

export const DEFAULT_CURRENCY = 'NGN'
export const CURRENCIES = [DEFAULT_CURRENCY, 'USD', 'EUR', 'GBP', 'GHS', 'KES', 'ZAR', 'INR', 'CAD', 'AUD']
export const METHODS = ['Bank transfer', 'Card', 'Cash', 'Mobile money', 'Cheque']

export const isoDate = (daysAhead = 0) => {
  const date = new Date()
  date.setDate(date.getDate() + daysAhead)
  // Local calendar date; toISOString alone would give the UTC one.
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}

export const showDate = (iso: string) =>
  iso ? new Date(`${iso}T00:00`).toLocaleDateString(undefined, { dateStyle: 'medium' }) : 'Not set'

export const amount = (value: string) => Math.max(0, Number(value) || 0)
const round = (value: number) => Math.round(value * 100) / 100
export const lineTotal = (item: Pick<Item, 'quantity' | 'price'>) => round(amount(item.quantity) * amount(item.price))

export function totals(doc: Pick<Doc, 'taxRate'> & { items: Pick<Item, 'quantity' | 'price'>[] }) {
  const subtotal = round(doc.items.reduce((sum, item) => sum + lineTotal(item), 0))
  const tax = round((subtotal * amount(doc.taxRate)) / 100)
  return { subtotal, tax, total: round(subtotal + tax) }
}

export const money = (value: number, currency: string) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value)

/** INV-014 becomes REC-014, so an invoice and its receipt are easy to match. */
export const receiptNumber = (invoice: string) =>
  /^INV/i.test(invoice) ? invoice.replace(/^INV/i, 'REC') : `REC-${invoice}`

/** REC-009 becomes REC-010. A number without digits at the end stays the same. */
export const nextNumber = (number: string) =>
  number.replace(/\d+$/, (digits) => String(Number(digits) + 1).padStart(digits.length, '0'))

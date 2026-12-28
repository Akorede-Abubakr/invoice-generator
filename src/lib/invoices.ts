import { callApi } from './api'
import { amount, isoDate, METHODS, type Doc } from './document'

type StoredInvoice = {
  document: Pick<Doc, 'number' | 'from' | 'to' | 'issued' | 'due' | 'currency' | 'taxRate' | 'payment'> & {
    items: { description: string; quantity: string; price: string }[]
  }
  status: 'unpaid' | 'paid' | 'cancelled'
}
export type SavedInvoice = { id: string; doc: Doc; status: StoredInvoice['status'] }

export type Overview = {
  invoices: number
  receipts: number
  lastInvoice: string | null
  lastReceipt: string | null
  /** The last six months, oldest first. `received` holds an amount per currency. */
  months: { month: string; invoices: number; receipts: number; received: Record<string, number> }[]
  /** Most used first. */
  currencies: { currency: string; received: number; unpaid: number; unpaidCount: number; overdue: number; overdueCount: number }[]
  unpaid: { id: string; number: string; customer: string; due: string; total: number; currency: string }[]
  recentReceipts: { id: string; number: string; customer: string; paidOn: string; total: number; currency: string }[]
}

export const getOverview = () => callApi<Overview>(`overview?today=${isoDate()}`, { asUser: true })

/** What still has to be filled in before an invoice can be created. */
export function invoiceProblem(doc: Doc): string | undefined {
  if (!doc.from.trim()) return 'Add your business name to the invoice.'
  if (!doc.number.trim()) return 'Add an invoice number.'
  if (!doc.issued || !doc.due) return 'Choose the issue date and the due date.'
  if (doc.items.some((item) => !item.description.trim())) return 'Give every item a name, or remove the empty ones.'
}

/** The fields invoices and receipts share, as the server expects them. */
export const sharedFields = (doc: Doc) => ({
  from: doc.from,
  to: doc.to.trim(),
  currency: doc.currency,
  taxRate: String(amount(doc.taxRate)),
  items: doc.items.map(({ description, quantity, price }) => ({ description, quantity: String(amount(quantity)), price: String(amount(price)) })),
})

export const createInvoice = (doc: Doc) =>
  callApi<{ id: string }>('invoices', {
    body: { ...sharedFields(doc), number: doc.number, issued: doc.issued, due: doc.due, payment: doc.payment.trim() },
  })

export const cancelInvoice = (id: string) => callApi<{ cancelled: boolean }>(`invoices/${id}/cancel`, { body: {} })

export async function findInvoice(id: string) {
  const reply = await callApi<StoredInvoice>(`invoices/${encodeURIComponent(id)}`, { asUser: true })
  if (!reply.ok) return reply
  const { document, status } = reply.data
  const items = document.items.map((item, index) => ({ ...item, id: index + 1 }))
  const invoice: SavedInvoice = { id, status, doc: { ...document, items, paidOn: isoDate(), method: METHODS[0] } }
  return { ok: true as const, invoice }
}

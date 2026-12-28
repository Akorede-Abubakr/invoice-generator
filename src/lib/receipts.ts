import { callApi } from './api'
import { shrinkImage } from './brand'
import { amount, isoDate, type Doc, type Photo } from './document'
import { sharedFields } from './invoices'
import { supabase } from './supabase'

const MAX_PHOTOS = 20
const PHOTO_BUCKET = 'receipt-photos'

export type IssuedReceipt = {
  /** Read from the vendor's account, so it cannot be typed freely on a receipt. */
  vendor: { name: string; logoPath: string | null; since: string }
  issuedAt: string
  document: Pick<Doc, 'number' | 'from' | 'to' | 'paidOn' | 'method' | 'currency' | 'taxRate'> & {
    items: { description: string; quantity: string; price: string; photo?: string }[]
    /** Photos of receipts from before each item had its own. */
    photos: string[]
  }
}

export async function readPhoto(file: File): Promise<Photo> {
  // Encoding again also drops hidden details, such as where the photo was taken.
  const blob = await shrinkImage(file, 1200, 'image/jpeg')
  return { blob, url: URL.createObjectURL(blob) }
}

export const photoUrl = (path: string) => supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl

/** The address in the QR code. */
export const verifyUrl = (id: string) =>
  `${(import.meta.env.VITE_PUBLIC_URL || window.location.origin).replace(/\/$/, '')}/verify?id=${id}`

/** What still has to be filled in before a receipt can be issued. */
export function receiptProblem(doc: Doc): string | undefined {
  if (!doc.from.trim()) return 'Add your business name to the receipt.'
  if (!doc.number.trim()) return 'Add a receipt number.'
  if (!doc.paidOn) return 'Choose the date it was paid.'
  if (doc.items.some((item) => !item.description.trim())) return 'Give every item a name, or remove the empty ones.'
  if (doc.items.filter((item) => item.photo).length > MAX_PHOTOS) return `A receipt can have up to ${MAX_PHOTOS} photos. Remove some to continue.`
}

type IssueReply = { ok: true; id: string } | { ok: false; error: string }

export async function issueReceipt(doc: Doc, number: string, userId: string, invoiceId?: string): Promise<IssueReply> {
  const uploads = await Promise.all(
    doc.items.map(async ({ photo }) => {
      if (!photo?.blob || photo.path) return true // none, or uploaded by an earlier try
      const path = `${userId}/${crypto.randomUUID()}.jpg`
      const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, photo.blob, { contentType: 'image/jpeg' })
      if (!error) photo.path = path
      return !error
    }),
  )
  if (uploads.includes(false)) return { ok: false, error: 'The product photos couldn’t be uploaded. Try again, or remove them to continue.' }

  const reply = await callApi<{ id: string }>('receipts', {
    body: {
      ...sharedFields(doc),
      items: doc.items.map(({ description, quantity, price, photo }) => ({ description, quantity: String(amount(quantity)), price: String(amount(price)), photo: photo?.path })),
      number, paidOn: doc.paidOn, method: doc.method, invoiceId,
    },
  })
  return reply.ok ? { ok: true, id: reply.data.id } : reply
}

export const findReceipt = (id: string) => callApi<IssuedReceipt>(`receipts/${encodeURIComponent(id)}`)

export type ReceiptSummary = { id: string; number: string; customer: string; paidOn: string; total: number; currency: string }

export const listReceipts = (search: string, offset: number) =>
  callApi<{ receipts: ReceiptSummary[]; hasMore: boolean }>(`receipts?${new URLSearchParams({ search, offset: String(offset) })}`, { asUser: true })

export type SavedReceipt = { id: string; doc: Doc; oldPhotos: string[] }

/** The vendor's own copy of a receipt, which has the customer's full name. */
export async function openReceipt(id: string) {
  const reply = await callApi<IssuedReceipt>(`receipts/${encodeURIComponent(id)}/own`, { asUser: true })
  if (!reply.ok) return reply
  const { items, photos, ...rest } = reply.data.document
  const receipt: SavedReceipt = {
    id,
    doc: {
      ...rest,
      // Only invoices use these.
      issued: isoDate(), due: isoDate(), payment: '',
      items: items.map((item, index) => ({ ...item, id: index + 1, photo: item.photo ? { url: photoUrl(item.photo), path: item.photo } : undefined })),
    },
    oldPhotos: photos.map(photoUrl),
  }
  return { ok: true as const, receipt }
}

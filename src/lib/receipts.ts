import { callApi } from './api'
import { shrinkImage } from './brand'
import type { Doc } from './document'
import { sharedFields } from './invoices'
import { supabase } from './supabase'

export const MAX_PHOTOS = 4
const PHOTO_BUCKET = 'receipt-photos'

/** A product photo on the receipt being written. `path` is set once it has been uploaded. */
export type Photo = { url: string; blob: Blob; path?: string }

export type IssuedReceipt = {
  /** Read from the vendor's account, so it cannot be typed freely on a receipt. */
  vendor: { name: string; logoPath: string | null; since: string }
  issuedAt: string
  document: Pick<Doc, 'number' | 'from' | 'to' | 'paidOn' | 'method' | 'currency' | 'taxRate'> & {
    items: { description: string; quantity: string; price: string }[]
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
}

type IssueReply = { ok: true; id: string } | { ok: false; error: string }

export async function issueReceipt(doc: Doc, number: string, photos: Photo[], userId: string, invoiceId?: string): Promise<IssueReply> {
  const uploads = await Promise.all(
    photos.map(async (photo) => {
      if (photo.path) return true // uploaded by an earlier try
      const path = `${userId}/${crypto.randomUUID()}.jpg`
      const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, photo.blob, { contentType: 'image/jpeg' })
      if (!error) photo.path = path
      return !error
    }),
  )
  if (uploads.includes(false)) return { ok: false, error: 'The product photos couldn’t be uploaded. Try again, or remove them to continue.' }

  const reply = await callApi<{ id: string }>('receipts', {
    body: { ...sharedFields(doc), number, paidOn: doc.paidOn, method: doc.method, photos: photos.map((photo) => photo.path), invoiceId },
  })
  return reply.ok ? { ok: true, id: reply.data.id } : reply
}

export const findReceipt = (id: string) => callApi<IssuedReceipt>(`receipts/${encodeURIComponent(id)}`)

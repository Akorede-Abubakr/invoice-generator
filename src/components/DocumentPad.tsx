import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Brand } from '../lib/brand'
import { DEFAULT_CURRENCY, isoDate, METHODS, nextNumber, receiptNumber, type Doc, type Photo } from '../lib/document'
import { cancelInvoice, createInvoice, invoiceProblem, type SavedInvoice } from '../lib/invoices'
import { issueReceipt, receiptProblem, verifyUrl, type SavedReceipt } from '../lib/receipts'
import { DocumentEditor, ReadOnlyDocument, type Kind, type PhotoFieldOf } from './DocumentPaper'
import { FormMessage } from './form'
import { ItemPhotoField } from './ProductPhotos'

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const SHEET = 'relative text-ink rounded-sm p-5 shadow-[0_18px_40px_-18px_rgb(7_35_28/0.55)] sm:p-8 [grid-area:1/1]'

const SAMPLE_BRAND: Brand = {
  name: 'Harbour Print',
  logoUrl: '/sample-logo.svg',
  contact: ['12 Quay Street', 'hello@harbourprint.example'],
  payment: 'Example Bank\nHarbour Print\n0123456789',
  socials: { instagram: 'harbourprint', facebook: 'harbourprint' },
}
const NO_BRAND: Brand = { name: '', contact: [], payment: '', socials: {} }

// While null, the name and payment follow the saved business information, and the number
// follows the last one used. Editing them here sets them.
type Draft = Omit<Doc, 'number' | 'from' | 'payment'> & { number: string | null; from: string | null; payment: string | null }

const newDraft = (number: string | null, isSample: boolean): Draft => ({
  number,
  from: null,
  to: isSample ? 'Corner Bakery' : '',
  issued: isoDate(),
  due: isoDate(14),
  paidOn: isoDate(),
  method: METHODS[0],
  currency: DEFAULT_CURRENCY,
  taxRate: '0',
  payment: null,
  items: isSample
    ? [
        { id: 1, description: 'Menu design', quantity: '1', price: '45000' },
        { id: 2, description: 'Printed menus', quantity: '40', price: '1500' },
      ]
    : [{ id: 1, description: '', quantity: '1', price: '' }],
})

/**
 * A document you fill in. An invoice marked as paid tears off the pad and leaves its receipt.
 * In the workspace a document is recorded before it is printed, which locks it; a receipt also
 * gets its QR code. Without a brand it shows the homepage sample, which records nothing.
 */
export function DocumentPad({ brand: ownBrand, userId, kind = 'invoice', suggestedNumber, saved, savedReceipt, onStartNew }: {
  brand?: Brand
  userId?: string
  kind?: Kind
  suggestedNumber?: string
  /** An invoice created earlier. */
  saved?: SavedInvoice
  /** A receipt created earlier. */
  savedReceipt?: SavedReceipt
  /** Replaces starting a new document in place. */
  onStartNew?: () => void
}) {
  const defaults = ownBrand ?? SAMPLE_BRAND
  const [paid, setPaid] = useState(false)
  const [printing, setPrinting] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ kind: 'error' | 'info'; text: string }>()
  const setError = (text: string | undefined) => setMessage(text ? { kind: 'error', text } : undefined)
  const [invoiceId, setInvoiceId] = useState(saved?.id) // set once the invoice is recorded
  const [askCancel, setAskCancel] = useState(false)
  // The receipt exactly as it was recorded, whatever changes in Settings afterwards.
  const [issued, setIssued] = useState<{ qrText: string; doc: Doc; brand: Brand } | undefined>(
    () => savedReceipt && { qrText: verifyUrl(savedReceipt.id), doc: savedReceipt.doc, brand: ownBrand ?? NO_BRAND },
  )
  const [draft, setDraft] = useState<Draft>(() => saved?.doc ?? newDraft(null, !ownBrand))
  const defaultNumber = suggestedNumber ?? (kind === 'receipt' ? 'REC-001' : 'INV-001')

  // Once a visitor types their own name on the sample, the made-up business details must go.
  const isRenamedSample = !ownBrand && draft.from !== null
  const brand = issued?.brand ?? (isRenamedSample ? NO_BRAND : defaults)
  const doc: Doc = issued?.doc ?? { ...draft, number: draft.number ?? defaultNumber, from: draft.from ?? defaults.name, payment: draft.payment ?? brand.payment }
  const setDoc = (next: Doc) => {
    setError(undefined)
    setDraft({
      ...next,
      number: next.number === defaultNumber ? null : next.number,
      from: next.from === defaults.name ? null : next.from,
      payment: next.payment === brand.payment ? null : next.payment,
    })
  }

  const isReceipt = kind === 'receipt' || paid
  const number = kind === 'invoice' && paid ? receiptNumber(doc.number) : doc.number

  const inWorkspace = userId !== undefined
  const mustIssue = isReceipt && !issued && inWorkspace
  const mustCreate = !isReceipt && !invoiceId && inWorkspace
  const isClosed = saved !== undefined && saved.id === invoiceId && saved.status !== 'unpaid'

  async function create() {
    const problem = invoiceProblem(doc)
    if (problem) return setError(problem)
    setBusy(true)
    setError(undefined)
    const reply = await createInvoice(doc)
    setBusy(false)
    if (!reply.ok) return setError(reply.error)
    setDraft(doc) // from here on it no longer follows Settings
    setInvoiceId(reply.data.id)
    setMessage({ kind: 'info', text: `Invoice ${doc.number} was created. You’ll find it on your dashboard until it’s paid.` })
  }

  async function cancel() {
    if (!invoiceId) return
    setBusy(true)
    const reply = await cancelInvoice(invoiceId)
    setBusy(false)
    setAskCancel(false)
    if (!reply.ok) return setError(reply.error)
    setInvoiceId(undefined)
    setMessage({ kind: 'info', text: 'Invoice cancelled. You can correct it here and create it again.' })
  }

  async function issue() {
    if (!userId) return
    const problem = receiptProblem(doc)
    if (problem) return setError(problem)
    setBusy(true)
    setError(undefined)
    const reply = await issueReceipt(doc, number, userId, invoiceId)
    setBusy(false)
    if (reply.ok) setIssued({ qrText: verifyUrl(reply.id), doc, brand })
    else setError(reply.error)
  }

  function startNew() {
    if (onStartNew) return onStartNew()
    setError(undefined)
    setInvoiceId(undefined)
    for (const { photo } of doc.items) if (photo) URL.revokeObjectURL(photo.url)
    setPaid(false)
    setIssued(undefined)
    setDraft(newDraft(nextNumber(doc.number), false))
  }

  useEffect(() => {
    if (!printing) return
    let cancelled = false
    const title = document.title
    document.title = number // the suggested file name when saving as PDF
    const done = () => setPrinting(false)
    window.addEventListener('afterprint', done)
    // The logo has to be decoded first, or it prints as a blank space.
    const images = [...document.querySelectorAll<HTMLImageElement>('.print-root img')]
    void Promise.allSettled(images.map((image) => image.decode())).then(() => {
      if (!cancelled) window.print()
    })
    return () => {
      cancelled = true
      window.removeEventListener('afterprint', done)
      document.title = title
    }
  }, [printing, number])

  const setPhoto = (itemId: number, photo: Photo | undefined) =>
    setDraft((current) => ({ ...current, items: current.items.map((item) => (item.id === itemId ? { ...item, photo } : item)) }))
  const photoField: PhotoFieldOf | undefined = mustIssue
    ? (item, position) => <ItemPhotoField photo={item.photo} position={position} onChange={(photo) => setPhoto(item.id, photo)} onError={setError} />
    : undefined

  return (
    <div className="w-full max-w-xl">
      <div className="relative isolate grid" inert={busy}>
        <motion.div aria-hidden="true" className="absolute inset-0 -z-10 rounded-sm bg-rose" initial={{ rotate: 0 }} animate={{ rotate: 3.2 }} transition={{ duration: 0.9, delay: 0.25, ease: EASE_OUT }} />
        <motion.div aria-hidden="true" className="absolute inset-0 -z-10 rounded-sm bg-canary-deep" initial={{ rotate: 0 }} animate={{ rotate: isReceipt ? 0 : -1.8 }} transition={{ duration: 0.9, delay: isReceipt ? 0 : 0.25, ease: EASE_OUT }} />
        <AnimatePresence initial={false}>
          {paid || issued ? (
            <motion.div
              key="receipt"
              data-theme="light"
              className={`${SHEET} z-0 bg-canary`}
              initial={{ opacity: 0, rotate: -1.8 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.2, delay: 0.25 } }}
              transition={{ duration: 0.4, ease: EASE_OUT, opacity: { duration: 0.1 } }}
            >
              <ReadOnlyDocument doc={doc} brand={brand} kind={kind} paid photoField={photoField} oldPhotos={savedReceipt?.oldPhotos} qrText={issued?.qrText} />
            </motion.div>
          ) : (
            <motion.div
              key="editor"
              data-theme="light"
              className={`${SHEET} z-10 origin-top-left ${isReceipt ? 'bg-canary' : 'bg-white'}`}
              initial={{ opacity: 0, y: -90, rotate: -7 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, y: -90, rotate: -7, transition: { duration: 0.6, ease: EASE_OUT, opacity: { duration: 0.25, delay: 0.2 } } }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
            >
              {invoiceId ? (
                <ReadOnlyDocument doc={doc} brand={brand} kind={kind} paid={false} />
              ) : (
                <DocumentEditor doc={doc} brand={brand} kind={kind} photoField={photoField} onChange={setDoc} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {mustCreate && <button type="button" className="btn-canary" disabled={busy} onClick={create}>{busy ? 'Creating…' : 'Create invoice'}</button>}
        {mustIssue && <button type="button" className="btn-canary" disabled={busy} onClick={issue}>{busy ? 'Creating…' : 'Create receipt with QR code'}</button>}
        {kind === 'invoice' && !issued && !mustCreate && !isClosed && (
          <button type="button" className={paid ? 'btn-line' : 'btn-canary'} disabled={busy} onClick={() => { setPaid(!paid); setError(undefined); setAskCancel(false) }}>
            {paid ? 'Back to invoice' : 'Mark as paid'}
          </button>
        )}
        {!mustCreate && !mustIssue && <button type="button" className={isReceipt ? 'btn-canary' : 'btn-line'} onClick={() => setPrinting(true)}>Print or save as PDF</button>}
        {(issued || (invoiceId && !paid)) && <button type="button" className="btn-line" disabled={busy} onClick={startNew}>{kind === 'receipt' ? 'New receipt' : 'New invoice'}</button>}
      </div>
      {paid && !issued && (
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
          <label className="flex items-center gap-2">
            Paid by
            <select className="min-h-11 rounded-lg bg-surface px-3 text-ink ring-1 ring-field" disabled={busy} value={doc.method} onChange={(e) => setDraft({ ...draft, method: e.target.value })}>
              {METHODS.map((method) => <option key={method}>{method}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2">
            Date paid
            <input type="date" className="min-h-11 rounded-lg bg-surface px-3 text-ink ring-1 ring-field" disabled={busy} value={doc.paidOn} onChange={(e) => setDraft({ ...draft, paidOn: e.target.value })} />
          </label>
        </div>
      )}
      {mustCreate && <p className="mt-3 text-muted">Check it first. Once created, an invoice can’t be changed, only cancelled.</p>}
      {mustIssue && <p className="mt-3 text-muted">Check it first. Once created, a receipt can’t be changed.</p>}
      {isClosed && <p className="mt-3 text-muted">This invoice {saved.status === 'paid' ? 'has been paid' : 'was cancelled'}.</p>}
      {invoiceId && !paid && !issued && !isClosed && (askCancel ? (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <p>Cancel this invoice? It will no longer count in your totals.</p>
          <button type="button" className="text-link min-h-11 text-error" disabled={busy} onClick={cancel}>Yes, cancel it</button>
          <button type="button" className="text-link min-h-11" disabled={busy} onClick={() => setAskCancel(false)}>Keep it</button>
        </div>
      ) : (
        <button type="button" className="text-link mt-3 min-h-11" onClick={() => setAskCancel(true)}>Cancel invoice</button>
      ))}
      <div className="mt-4"><FormMessage message={message ?? null} /></div>
      <p className="sr-only" role="status">{issued ? `Receipt ${number} was created.` : paid ? `Receipt ${number} is ready.` : ''}</p>

      {printing && createPortal(
        <div data-theme="light" className="print-root text-black"><ReadOnlyDocument doc={doc} brand={brand} kind={kind} paid={isReceipt} still oldPhotos={savedReceipt?.oldPhotos} qrText={issued?.qrText} /></div>,
        document.body,
      )}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { Brand } from '../lib/brand'
import { findInvoice, type SavedInvoice } from '../lib/invoices'
import { DocumentPad } from './DocumentPad'

/** An invoice that was created earlier. Give it the invoice's id as `key`. */
export function OpenInvoice({ id, brand, userId }: { id: string; brand: Brand; userId: string }) {
  const navigate = useNavigate()
  const [invoice, setInvoice] = useState<SavedInvoice>()
  const [error, setError] = useState<string>()

  useEffect(() => {
    let current = true
    void findInvoice(id).then((reply) => {
      if (!current) return
      if (reply.ok) setInvoice(reply.invoice)
      else setError(reply.error)
    })
    return () => {
      current = false
    }
  }, [id])

  return (
    <>
      <p className="mb-3"><Link to="/dashboard" className="text-link">Back to dashboard</Link></p>
      <h1 className="text-4xl font-bold wrap-anywhere">{invoice ? `Invoice ${invoice.doc.number}` : 'Invoice'}</h1>
      {error && <p role="alert" className="mt-4 text-lg">{error}</p>}
      {!invoice && !error && <p role="status" className="mt-4 text-lg text-muted">Opening the invoice…</p>}
      {invoice && <div className="mt-10"><DocumentPad brand={brand} userId={userId} saved={invoice} onStartNew={() => void navigate('/dashboard/invoice')} /></div>}
    </>
  )
}

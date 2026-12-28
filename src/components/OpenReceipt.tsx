import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { Brand } from '../lib/brand'
import { openReceipt, type SavedReceipt } from '../lib/receipts'
import { DocumentPad } from './DocumentPad'

/** A receipt that was created earlier. Give it the receipt's id as `key`. */
export function OpenReceipt({ id, brand, userId }: { id: string; brand: Brand; userId: string }) {
  const navigate = useNavigate()
  const [receipt, setReceipt] = useState<SavedReceipt>()
  const [error, setError] = useState<string>()

  useEffect(() => {
    let current = true
    void openReceipt(id).then((reply) => {
      if (!current) return
      if (reply.ok) setReceipt(reply.receipt)
      else setError(reply.error)
    })
    return () => {
      current = false
    }
  }, [id])

  return (
    <>
      <p className="mb-3"><Link to="/dashboard/receipts" className="text-link">All receipts</Link></p>
      <h1 className="text-4xl font-bold wrap-anywhere">{receipt ? `Receipt ${receipt.doc.number}` : 'Receipt'}</h1>
      {error && <p role="alert" className="mt-4 text-lg">{error}</p>}
      {!receipt && !error && <p role="status" className="mt-4 text-lg text-muted">Opening the receipt…</p>}
      {receipt && (
        <>
          <p className="mt-2"><Link to={`/verify?id=${id}`} className="text-link">See what your customer sees when they scan it</Link></p>
          <div className="mt-10"><DocumentPad brand={brand} userId={userId} kind="receipt" savedReceipt={receipt} onStartNew={() => void navigate('/dashboard/receipt')} /></div>
        </>
      )}
    </>
  )
}

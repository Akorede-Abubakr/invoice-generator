import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { money, showDate } from '../lib/document'
import { listReceipts, type ReceiptSummary } from '../lib/receipts'
import { ListRow } from './Overview'

/** Every receipt the vendor has created, newest first. */
export function ReceiptList() {
  const [search, setSearch] = useState('')
  const [receipts, setReceipts] = useState<ReceiptSummary[]>()
  const [hasMore, setHasMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string>()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    // Waits for a pause in typing. The list on screen stays until the new one arrives.
    const timer = setTimeout(async () => {
      const reply = await listReceipts(search, 0)
      if (!current) return
      setError(reply.ok ? undefined : reply.error)
      if (!reply.ok) return
      setReceipts(reply.data.receipts)
      setHasMore(reply.data.hasMore)
    }, search ? 300 : 0)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [search, attempt])

  async function loadMore() {
    const before = receipts
    if (!before) return
    setLoadingMore(true)
    const reply = await listReceipts(search, before.length)
    setLoadingMore(false)
    if (!reply.ok) return setError(reply.error)
    setError(undefined)
    // Leaves the list alone if a search replaced it in the meantime. A receipt created since
    // the first page moves the others along, so one may come twice.
    setReceipts((now) => (now === before ? [...before, ...reply.data.receipts.filter(({ id }) => !before.some((r) => r.id === id))] : now))
    setHasMore(reply.data.hasMore)
  }

  return (
    <>
      <p className="mb-3"><Link to="/dashboard" className="text-link">Back to dashboard</Link></p>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold">All receipts</h1>
        <Link to="/dashboard/receipt" className="btn-canary">New receipt</Link>
      </div>
      <label className="mt-6 block max-w-md font-semibold">
        Search
        <input type="search" className="control mt-1.5 font-normal" maxLength={80} placeholder="Customer or receipt number" value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>
      {error && (
        <div role="alert" className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-error-tint p-4">
          <p>{error}</p>
          <button type="button" className="btn-line" onClick={() => setAttempt(attempt + 1)}>Try again</button>
        </div>
      )}
      {!receipts && !error && <p role="status" className="mt-8 text-lg text-muted">Loading your receipts…</p>}
      {receipts?.length === 0 && <p role="status" className="mt-8 text-lg">{search ? 'No receipt matches your search.' : 'The receipts you create will be listed here.'}</p>}
      {receipts && receipts.length > 0 && (
        <ul className="mt-6 border-t border-line">
          {receipts.map((receipt) => (
            <ListRow key={receipt.id} to={`/dashboard/receipts?id=${receipt.id}`} title={`${receipt.number}${receipt.customer && `, ${receipt.customer}`}`} note={`Paid ${showDate(receipt.paidOn)}`} amount={money(receipt.total, receipt.currency)} />
          ))}
        </ul>
      )}
      {hasMore && <button type="button" className="btn-line mt-6" disabled={loadingMore} onClick={loadMore}>{loadingMore ? 'Loading…' : 'Show more'}</button>}
    </>
  )
}

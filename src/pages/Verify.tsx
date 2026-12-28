import { useEffect, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { ItemPhoto, PhotoGrid } from '../components/ProductPhotos'
import { logoUrl } from '../lib/brand'
import { amount, lineTotal, money, showDate, totals } from '../lib/document'
import { findReceipt, photoUrl, type IssuedReceipt } from '../lib/receipts'

type Result = { step: 'checking' } | { step: 'found'; receipt: IssuedReceipt } | { step: 'unknown' } | { step: 'failed'; error: string }

function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="shell max-w-2xl py-16 sm:py-24">
      <h1 className="text-4xl font-bold sm:text-5xl">{title}</h1>
      <div className="mt-4 grid justify-items-start gap-6 text-lg text-muted">{children}</div>
    </section>
  )
}

/** Where the QR code on a receipt leads. Open to everyone. */
export default function Verify() {
  const id = useSearchParams()[0].get('id')
  if (!id) return <Notice title="Check a receipt"><p>Scan the QR code on the receipt with your phone’s camera. The page it opens shows who issued it.</p></Notice>
  return <Check key={id} id={id} />
}

function Check({ id }: { id: string }) {
  const [result, setResult] = useState<Result>({ step: 'checking' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    void findReceipt(id).then((reply) => {
      if (!current) return
      if (reply.ok) setResult({ step: 'found', receipt: reply.data })
      else setResult(reply.status === 404 ? { step: 'unknown' } : { step: 'failed', error: reply.error })
    })
    return () => {
      current = false
    }
  }, [id, attempt])

  if (result.step === 'checking') return <p role="status" className="shell py-20 text-lg text-muted">Checking this receipt…</p>
  if (result.step === 'unknown')
    return <Notice title="We have no record of this receipt"><p role="alert">It wasn’t issued through Invoice &amp; Receipt Generator, so treat it as unverified. Ask the seller for the original receipt.</p></Notice>
  if (result.step === 'failed')
    return (
      <Notice title="We couldn’t check this receipt">
        <p role="alert">{result.error} This doesn’t mean the receipt is false.</p>
        <button type="button" className="btn-brand" onClick={() => { setResult({ step: 'checking' }); setAttempt(attempt + 1) }}>Try again</button>
      </Notice>
    )
  return <Found receipt={result.receipt} />
}

function Found({ receipt: { vendor, document: doc, issuedAt } }: { receipt: IssuedReceipt }) {
  const [logoFailed, setLogoFailed] = useState(false)
  const items = doc.items.map((item, id) => ({ ...item, id }))
  const { tax, total } = totals({ ...doc, items })
  const logo = logoUrl(vendor.logoPath ?? undefined)
  const facts = [
    ['Receipt number', doc.number],
    ['Business name on the receipt', doc.from !== vendor.name && doc.from],
    ['Issued to', doc.to],
    ['Date paid', showDate(doc.paidOn)],
    ['Paid by', doc.method],
    ['Recorded on', new Date(issuedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })],
  ].filter(([, value]) => value)

  return (
    <>
      <div className="bg-cover text-white">
        <div className="shell flex max-w-3xl flex-wrap items-center gap-6 py-10 sm:py-14">
          {logo && !logoFailed && <img src={logo} alt="" className="size-20 rounded-lg bg-white object-contain p-2" onError={() => setLogoFailed(true)} />}
          <div className="min-w-0">
            <p className="text-lg">This receipt was issued by</p>
            <h1 className="text-4xl font-bold wrap-anywhere sm:text-5xl">{vendor.name}</h1>
          </div>
        </div>
      </div>
      <div className="shell grid max-w-3xl gap-8 py-10">
        <p className="rounded-lg bg-band-canary p-4 text-lg">
          <strong>Now compare it with the receipt you were given.</strong> If anything below is different, that copy was changed or the code was taken from another receipt.
        </p>
        <dl className="border-t border-line">
          {facts.map(([label, value]) => (
            <div key={String(label)} className="grid gap-x-6 border-b border-line py-3 sm:grid-cols-[15rem_1fr]">
              <dt className="text-muted">{label}</dt>
              <dd className="font-semibold wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
        <section>
          <h2 className="text-2xl font-bold">What was sold</h2>
          <ul className="mt-3">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between gap-4 border-b border-line py-3">
                <span className="flex min-w-0 items-start gap-3">
                  {item.photo && <a href={photoUrl(item.photo)} target="_blank" rel="noreferrer" className="shrink-0"><ItemPhoto url={photoUrl(item.photo)} name={item.description} /></a>}
                  <span className="min-w-0 wrap-anywhere">{item.description}<span className="block text-sm text-muted">{amount(item.quantity)} at {money(amount(item.price), doc.currency)}</span></span>
                </span>
                <span className="tabular-nums">{money(lineTotal(item), doc.currency)}</span>
              </li>
            ))}
          </ul>
          {tax > 0 && <p className="mt-3 flex justify-between gap-4">Tax ({amount(doc.taxRate)}%) <span className="tabular-nums">{money(tax, doc.currency)}</span></p>}
          <p className="mt-3 flex flex-wrap justify-between gap-x-4 font-display text-2xl font-bold">Amount paid <span className="tabular-nums">{money(total, doc.currency)}</span></p>
        </section>
        <PhotoGrid urls={doc.photos.map(photoUrl)} />
        <p className="text-muted">
          {vendor.name} has used Invoice &amp; Receipt Generator since {new Date(vendor.since).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}. Vendors enter their own details, and we don’t check them or their company registration.
        </p>
      </div>
    </>
  )
}

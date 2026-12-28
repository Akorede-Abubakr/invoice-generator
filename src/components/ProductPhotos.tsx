import { useState, type ChangeEvent } from 'react'
import { MAX_PHOTOS, readPhoto, type Photo } from '../lib/receipts'
import { Icon } from './Icon'

const GRID = 'grid grid-cols-2 gap-3 sm:grid-cols-4'
const PICTURE = 'aspect-square w-full rounded-sm bg-white object-contain ring-1 ring-ink/20'

export function PhotoGrid({ urls }: { urls: string[] }) {
  if (urls.length === 0) return null
  return (
    <div className="break-inside-avoid">
      <p className="mb-2 text-sm text-muted">{urls.length === 1 ? 'Product photo' : 'Product photos'}</p>
      <ul className={GRID}>
        {urls.map((url, index) => <li key={url}><img src={url} alt={`Product ${index + 1}`} className={PICTURE} /></li>)}
      </ul>
    </div>
  )
}

/** The optional photo section of a receipt that is still being written. */
export function PhotoField({ photos, onChange }: { photos: Photo[]; onChange: (photos: Photo[]) => void }) {
  const [error, setError] = useState<string>()

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])]
    event.target.value = '' // lets the same file be picked again
    const room = MAX_PHOTOS - photos.length
    const results = await Promise.allSettled(files.slice(0, room).map(readPhoto))
    const added = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []))
    if (added.length < Math.min(files.length, room)) setError('Some files couldn’t be read as images. Choose PNG, JPG or WebP.')
    else setError(files.length > room ? `A receipt holds up to ${MAX_PHOTOS} photos, so the rest were left out.` : undefined)
    onChange([...photos, ...added])
  }

  function remove(photo: Photo) {
    URL.revokeObjectURL(photo.url)
    setError(undefined)
    onChange(photos.filter((p) => p !== photo))
  }

  return (
    <section aria-label="Product photos" className="border-t border-ink/30 pt-3">
      <p className="mb-2 text-sm text-muted">Product photos (optional)</p>
      <ul className={GRID}>
        {photos.map((photo, index) => (
          <li key={photo.url} className="relative">
            <img src={photo.url} alt={`Product ${index + 1}`} className={PICTURE} />
            <button type="button" className="absolute top-1 right-1 grid size-9 place-items-center rounded-full bg-press text-white hover:bg-brand" aria-label={`Remove photo ${index + 1}`} onClick={() => remove(photo)}>
              <Icon name="close" className="size-4" />
            </button>
          </li>
        ))}
        {photos.length < MAX_PHOTOS && (
          <li>
            <label className={`grid cursor-pointer place-content-center justify-items-center gap-1 rounded-sm border border-dashed border-field p-2 text-center font-semibold text-brand hover:bg-brand/10 has-focus-visible:outline-2 has-focus-visible:outline-brand ${photos.length ? 'aspect-square' : 'min-h-24'}`}>
              <Icon name="plus" /> Add photo
              <input type="file" accept="image/png,image/jpeg,image/webp" multiple className="sr-only" onChange={handleFiles} />
            </label>
          </li>
        )}
      </ul>
      {error && <p role="alert" className="mt-2 text-sm text-error">{error}</p>}
    </section>
  )
}

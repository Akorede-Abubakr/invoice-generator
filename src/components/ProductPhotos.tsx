import type { ChangeEvent } from 'react'
import type { Photo } from '../lib/document'
import { readPhoto } from '../lib/receipts'
import { Icon } from './Icon'

const PICTURE = 'shrink-0 rounded-sm bg-white object-contain ring-1 ring-ink/20'

/** The photo beside an item on a finished receipt. */
export const ItemPhoto = ({ url, name }: { url: string; name: string }) => <img src={url} alt={`Photo of ${name || 'the item'}`} className={`size-20 ${PICTURE}`} />

/** Adds, shows or removes the photo of an item while the receipt is being written. */
export function ItemPhotoField({ photo, position, onChange, onError }: {
  photo?: Photo
  position: number
  onChange: (photo: Photo | undefined) => void
  onError: (error: string | undefined) => void
}) {
  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // lets the same file be picked again
    if (!file) return
    onError(undefined)
    try {
      onChange(await readPhoto(file))
    } catch {
      onError('This file couldn’t be read as an image. Choose a PNG, JPG or WebP.')
    }
  }

  if (photo)
    return (
      <div className="relative size-16 shrink-0">
        <img src={photo.url} alt={`Item ${position}`} className={`size-16 ${PICTURE}`} />
        <button type="button" className="absolute -top-2 -right-2 grid size-7 place-items-center rounded-full bg-press text-white hover:bg-brand" aria-label={`Remove the photo of item ${position}`} onClick={() => onChange(undefined)}>
          <Icon name="close" className="size-3.5" />
        </button>
      </div>
    )
  return (
    <label className="grid size-16 shrink-0 cursor-pointer place-content-center justify-items-center rounded-sm border border-dashed border-field text-xs font-semibold text-brand hover:bg-brand/10 has-focus-visible:outline-2 has-focus-visible:outline-brand">
      <Icon name="plus" /> Photo
      <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" aria-label={`Add a photo of item ${position}`} onChange={handleFile} />
    </label>
  )
}

/** The photos of an older receipt, from before each item had its own. */
export function PhotoGrid({ urls }: { urls: string[] }) {
  if (urls.length === 0) return null
  return (
    <div className="break-inside-avoid">
      <p className="mb-2 text-sm text-muted">{urls.length === 1 ? 'Product photo' : 'Product photos'}</p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {urls.map((url, index) => <li key={url}><img src={url} alt={`Product ${index + 1}`} className={`aspect-square w-full ${PICTURE}`} /></li>)}
      </ul>
    </div>
  )
}

import type { User } from '@supabase/supabase-js'
import { internationalPhone } from './profile'
import type { Socials } from './socials'
import { supabase } from './supabase'
import { readUser } from './user'

/** What a business prints on its documents. */
export type Brand = {
  name: string
  logoUrl?: string
  contact: string[]
  payment: string
  socials: Socials
}

export const LOGO_BUCKET = 'logos'

export const logoUrl = (path: string | undefined) =>
  path && supabase.storage.from(LOGO_BUCKET).getPublicUrl(path).data.publicUrl

export function readBrand(user: User): Brand {
  const saved = readUser(user)
  return {
    name: saved.organizationName ?? saved.fullName ?? '',
    logoUrl: logoUrl(saved.logoPath),
    contact: [saved.address, saved.phone && internationalPhone(saved.phone), saved.businessEmail, saved.website].filter(
      (line) => line !== undefined && line !== '',
    ) as string[],
    payment: saved.paymentDetails ?? '',
    socials: saved.socials,
  }
}

/** Shrinks an image and encodes it again, so uploads stay small and are always real images. */
export async function shrinkImage(file: File, maxSide: number, type: 'image/png' | 'image/jpeg'): Promise<Blob> {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  const context = canvas.getContext('2d')
  if (context && type === 'image/jpeg') {
    context.fillStyle = '#fff' // JPEG has no transparency; without this it turns black
    context.fillRect(0, 0, canvas.width, canvas.height)
  }
  context?.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not encode the image'))), type, 0.85),
  )
}

export const prepareLogo = (file: File) => shrinkImage(file, 512, 'image/png')

export const SOCIALS = [
  { key: 'instagram', label: 'Instagram', example: 'yourbusiness' },
  { key: 'facebook', label: 'Facebook', example: 'yourbusiness' },
  { key: 'x', label: 'X', example: 'yourbusiness' },
  { key: 'tiktok', label: 'TikTok', example: 'yourbusiness' },
  { key: 'linkedin', label: 'LinkedIn', example: 'your-business' },
  { key: 'youtube', label: 'YouTube', example: 'yourbusiness' },
  { key: 'whatsapp', label: 'WhatsApp', example: '+234 803 123 4567' },
] as const

export type SocialKey = (typeof SOCIALS)[number]['key']
export type Socials = Partial<Record<SocialKey, string>>

/** Reduces a pasted profile link or an @name to the plain name. */
export function cleanHandle(key: SocialKey, value: string): string {
  const trimmed = value.trim()
  const isLink = /^(https?:\/\/|www\.)|^[\w.-]+\.[a-z]{2,}\//i.test(trimmed)
  const name = isLink ? (trimmed.split(/[?#]/)[0].split('/').filter(Boolean).at(-1) ?? '') : trimmed
  if (key !== 'whatsapp') return name.replace(/^@/, '')
  return isLink ? `+${name}` : name
}

export function socialError(key: SocialKey, value: string): string | undefined {
  const handle = cleanHandle(key, value)
  if (!handle) return
  if (key === 'whatsapp')
    return /^\+?[\d\s().-]+$/.test(handle) && handle.replace(/\D/g, '').length >= 7
      ? undefined
      : 'Enter a phone number, with its country code.'
  // profile.php is what remains of a Facebook link that has no username in it.
  if (!/^[\p{L}\p{N}._-]+$/u.test(handle) || handle === 'profile.php')
    return 'Enter the username only, without spaces.'
}

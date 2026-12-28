import type { IconType } from 'react-icons'
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaTiktok, FaWhatsapp, FaXTwitter, FaYoutube } from 'react-icons/fa6'
import { SOCIALS, type SocialKey, type Socials } from '../lib/socials'

const ICONS: Record<SocialKey, IconType> = {
  instagram: FaInstagram,
  facebook: FaFacebookF,
  x: FaXTwitter,
  tiktok: FaTiktok,
  linkedin: FaLinkedinIn,
  youtube: FaYoutube,
  whatsapp: FaWhatsapp,
}

export function SocialIcon({ name, className = 'size-4' }: { name: SocialKey; className?: string }) {
  const Icon = ICONS[name]
  return <Icon className={`shrink-0 ${className}`} aria-hidden="true" />
}

export function SocialLinks({ socials, className = '' }: { socials: Socials; className?: string }) {
  const present = SOCIALS.filter(({ key }) => socials[key])
  if (!present.length) return null
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-1.5 ${className}`}>
      {present.map(({ key, label }) => (
        <li key={key} className="flex items-center gap-1.5 wrap-anywhere">
          <SocialIcon name={key} />
          <span className="sr-only">{label}: </span>{socials[key]}
        </li>
      ))}
    </ul>
  )
}

import type { User } from '@supabase/supabase-js'
import { SOCIALS, type Socials } from './socials'

const text = (value: unknown) => (typeof value === 'string' && value ? value : undefined)

function readSocials(value: unknown): Socials {
  if (typeof value !== 'object' || value === null) return {}
  const saved = value as Record<string, unknown>
  return Object.fromEntries(SOCIALS.map(({ key }) => [key, text(saved[key])]).filter(([, handle]) => handle))
}

export function readUser(user: User) {
  const meta = user.user_metadata
  return {
    fullName: text(meta.full_name) ?? text(meta.name),
    avatarUrl: text(meta.avatar_url),
    accountType: text(meta.account_type),
    organizationName: text(meta.organization_name),
    teamSize: text(meta.team_size),
    country: text(meta.country),
    phone: text(meta.phone_number),
    businessEmail: text(meta.business_email),
    website: text(meta.website),
    address: text(meta.business_address),
    paymentDetails: text(meta.payment_details),
    logoPath: text(meta.logo_path),
    socials: readSocials(meta.socials),
  }
}

/** Google sign-ups arrive without these, so the dashboard asks for them first. */
export function hasProfile(user: User): boolean {
  const { accountType, country, phone } = readUser(user)
  return Boolean(accountType && phone && country)
}

/** True once the business information step after sign-up has been saved or skipped. */
export const hasSeenBusinessStep = (user: User) => user.user_metadata.business_info_done === true

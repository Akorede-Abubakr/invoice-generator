import type { User } from '@supabase/supabase-js'

const text = (value: unknown) => (typeof value === 'string' && value ? value : undefined)

export function readUser(user: User) {
  const meta = user.user_metadata
  return {
    fullName: text(meta.full_name) ?? text(meta.name),
    avatarUrl: text(meta.avatar_url),
    accountType: text(meta.account_type),
    organizationName: text(meta.organization_name),
    phone: text(meta.phone_number),
  }
}

/** Google sign-ups arrive without these, so the dashboard asks for them first. */
export function hasProfile(user: User): boolean {
  const { accountType, phone } = readUser(user)
  return Boolean(accountType && phone && user.user_metadata.country)
}

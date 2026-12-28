import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const isSupabaseConfigured = Boolean(url && key)

// A failed Google sign-in or expired email link comes back with the error in the URL.
// Read it before the client starts, then clean the address bar.
function takeRedirectError(): string | null {
  const query = new URLSearchParams(window.location.search)
  const hash = new URLSearchParams(window.location.hash.slice(1))
  const params = [query, hash].find((p) => p.has('error') || p.has('error_description'))
  if (!params) return null

  window.history.replaceState(null, '', window.location.pathname)
  return params.get('error_description') ?? params.get('error')
}

// Google and confirmation links land on the homepage with the session in the URL.
export const returnedSignedIn =
  new URLSearchParams(window.location.hash.slice(1)).has('access_token') ||
  new URLSearchParams(window.location.search).has('code')

export const redirectError = takeRedirectError()

// Where the browser keeps the sign-in.
const storageKey = url ? `sb-${new URL(url).hostname.split('.')[0]}-auth-token` : 'auth-token'

/** True when the visitor is probably signed in, before the session has loaded. */
export const expectsSession = returnedSignedIn || window.localStorage.getItem(storageKey) !== null

// createClient throws on empty values. App shows a setup notice instead of using
// this client when the environment is not configured.
export const supabase = createClient(url || 'http://localhost', key || 'not-configured', { auth: { storageKey } })

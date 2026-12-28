import { supabase } from './supabase'

// On the same machine as the page by default, so a phone on your network can test it too.
const API_URL = (import.meta.env.VITE_API_URL || `http://${window.location.hostname}:4000`).replace(/\/$/, '')

export type ApiReply<T> = { ok: true; data: T } | { ok: false; status: number; error: string }

/** Calls the Express server. A `body` is posted, always as the signed-in user. */
export async function callApi<T>(path: string, { body, asUser = body !== undefined }: { body?: object; asUser?: boolean } = {}): Promise<ApiReply<T>> {
  const init: RequestInit = { signal: AbortSignal.timeout(60_000) } // a sleeping host can need most of a minute to wake
  if (asUser) {
    // Read the token now: it may have been refreshed since the page loaded.
    const { data } = await supabase.auth.getSession()
    init.headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` }
  }
  if (body) {
    init.method = 'POST'
    init.body = JSON.stringify(body)
  }
  let response: Response
  try {
    response = await fetch(`${API_URL}/api/${path}`, init)
  } catch {
    return { ok: false, status: 0, error: 'We couldn’t reach the server. Check your connection and try again.' }
  }
  // The sign-in was ended elsewhere, so clear it here too. The app then shows the sign-in page.
  if (asUser && response.status === 401) void supabase.auth.signOut({ scope: 'local' })

  const reply = (await response.json().catch(() => null)) as (T & { error?: string }) | null
  if (!response.ok || !reply) return { ok: false, status: response.status, error: reply?.error ?? 'Something went wrong. Try again in a moment.' }
  return { ok: true, data: reply }
}

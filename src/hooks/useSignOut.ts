import { useState } from 'react'
import { supabase } from '../lib/supabase'

export function useSignOut() {
  const [signingOut, setSigningOut] = useState(false)
  const [error, setError] = useState<string>()

  async function signOut() {
    setSigningOut(true)
    setError(undefined)
    // "local" ends this browser's session only, not the user's other devices.
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) {
      setError(error.message)
      setSigningOut(false)
    }
  }

  return { signOut, signingOut, error }
}

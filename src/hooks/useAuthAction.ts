import { useState } from 'react'

export type Message = { kind: 'error' | 'info'; text: string }

/** Runs one auth request at a time and keeps its result message. */
export function useAuthAction(initial: Message | null = null) {
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<Message | null>(initial)

  async function run(action: () => Promise<Message | null>) {
    setPending(true)
    setMessage(null)
    try {
      setMessage(await action())
    } catch {
      setMessage({ kind: 'error', text: "We couldn't reach the server. Check your connection and try again." })
    } finally {
      setPending(false)
    }
  }
  return { pending, message, run }
}

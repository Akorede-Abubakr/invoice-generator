import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import type { Message, useAuthAction } from '../hooks/useAuthAction'
import { supabase } from '../lib/supabase'

export function FormMessage({ message }: { message: Message | null }) {
  if (!message) return null
  const isError = message.kind === 'error'
  return (
    <p role={isError ? 'alert' : 'status'} className={`rounded-lg px-4 py-3 wrap-anywhere ${isError ? 'bg-error-tint text-error' : 'bg-band-canary text-ink'}`}>
      {message.text}
    </p>
  )
}

/** Label, control and error, wired together. The control gets its props from the callback. */
export function Field({ label, hint, error, children }: {
  label: string
  hint?: string
  error?: string
  children: (props: { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string }) => ReactNode
}) {
  const id = useId()
  const note = error ?? hint
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="font-semibold">{label}</label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': note ? `${id}-note` : undefined })}
      {note && <p id={`${id}-note`} className={`text-sm ${error ? 'text-error' : 'text-muted'}`}>{note}</p>}
    </div>
  )
}

export function PasswordInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <input {...props} type={visible ? 'text' : 'password'} className="control pr-18" />
      <button type="button" className="absolute inset-y-0 right-0 px-4 font-semibold text-brand hover:underline" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  )
}

export function GoogleButton({ label, disabled, run }: {
  label: string
  disabled: boolean
  run: ReturnType<typeof useAuthAction>['run']
}) {
  function handleClick() {
    void run(async () => {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      })
      return error && { kind: 'error', text: error.message }
    })
  }
  return (
    <button type="button" className="btn-line w-full" disabled={disabled} onClick={handleClick}>
      <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
      </svg>
      {label}
    </button>
  )
}

export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-4 text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
      or
    </div>
  )
}

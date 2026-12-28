interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
  /** The Express server. Defaults to port 4000 on the machine that serves the page. */
  readonly VITE_API_URL?: string
  /** The address put in receipt QR codes. Defaults to the one the app is open on. */
  readonly VITE_PUBLIC_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

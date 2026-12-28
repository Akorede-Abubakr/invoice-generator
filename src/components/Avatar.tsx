import { useState } from 'react'

export function Avatar({ url, name, className = 'size-9', isLogo }: { url?: string; name: string; className?: string; isLogo?: boolean }) {
  const [failed, setFailed] = useState(false)
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-brand-fill font-semibold text-white ${isLogo ? 'ring-1 ring-field' : ''} ${className}`} aria-hidden="true">
      {url && !failed ? (
        <img src={url} alt="" className={`size-full ${isLogo ? 'bg-white object-contain p-2' : 'object-cover'}`} referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        name.charAt(0).toUpperCase()
      )}
    </span>
  )
}

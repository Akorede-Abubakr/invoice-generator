import type { CountryCode } from 'libphonenumber-js'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { COUNTRIES, findCountry } from '../lib/profile'
import { Icon } from './Icon'

// Everyday names that differ from the official ones in the list.
const ALIASES: Partial<Record<CountryCode, string>> = {
  AE: 'uae emirates', CD: 'drc', CI: 'ivory coast', CZ: 'czech republic', GB: 'uk britain england scotland wales',
  KR: 'korea', KP: 'korea', NL: 'holland', TR: 'turkey', US: 'usa america',
}

// Shown first among the places that share a dialling code, such as +44.
const MAIN: CountryCode[] = ['US', 'GB', 'RU', 'IT', 'AU', 'NO', 'MA', 'FI']

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

function search(query: string) {
  const wanted = plain(query.trim())
  if (!wanted) return COUNTRIES
  const digits = wanted.replace(/^\+/, '')
  if (/^\d+$/.test(digits)) 
    return COUNTRIES.filter((c) => c.dialCode.slice(1).startsWith(digits)).sort(
      (a, b) => Number(MAIN.includes(b.code)) - Number(MAIN.includes(a.code)),
    )
  const matches = COUNTRIES.filter(
    (c) => plain(c.name).includes(wanted) || c.code.toLowerCase() === wanted || ` ${ALIASES[c.code] ?? ''}`.includes(` ${wanted}`),
  )
  // Names that start with the search come before names that merely contain it.
  return matches.sort((a, b) => Number(plain(b.name).startsWith(wanted)) - Number(plain(a.name).startsWith(wanted)))
}

export function Flag({ code, className = 'w-6' }: { code: string; className?: string }) {
  return <img src={`/flags/${code}.svg`} alt="" loading="lazy" className={`aspect-3/2 shrink-0 rounded-xs object-cover ring-1 ring-ink/20 ${className}`} />
}

export function CountrySelect({ id, value, onChange, ...aria }: {
  id: string
  value: CountryCode | ''
  onChange: (value: CountryCode) => void
  'aria-invalid'?: true
  'aria-describedby'?: string
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLUListElement>(null)
  const selected = findCountry(value)
  const results = open ? search(query) : []

  useEffect(() => {
    if (open) listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  function show() {
    if (open) return
    setQuery('')
    setActive(Math.max(0, COUNTRIES.findIndex((c) => c.code === value)))
    setOpen(true)
  }

  function choose(code: CountryCode) {
    onChange(code)
    setOpen(false)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) return show()
      if (!results.length) return
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((active + step + results.length) % results.length)
    } else if (event.key === 'Enter' && open) {
      event.preventDefault() // choose, rather than submit the form
      if (results[active]) choose(results[active].code)
    } else if (event.key === 'Escape' && open) {
      setOpen(false)
    }
  }

  return (
    <div className="relative">
      {selected && !open && <span className="pointer-events-none absolute inset-y-0 left-3.5 grid place-items-center"><Flag code={selected.code} /></span>}
      <input
        {...aria}
        id={id}
        name="country"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={open && results[active] ? `${id}-${results[active].code}` : undefined}
        autoComplete="off"
        className={`control pr-10 ${selected && !open ? 'pl-12' : ''}`}
        placeholder={open ? 'Type a country or code' : 'Search for your country'}
        value={open ? query : (selected?.name ?? '')}
        onFocus={show}
        onClick={show}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
          setOpen(true)
        }}
      />
      <Icon name="chevron" className="pointer-events-none absolute top-3.5 right-3 size-5 text-muted" />
      {open && (
        <div className="absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-lg bg-surface shadow-[0_12px_32px_-8px_rgb(7_35_28/0.4)] ring-1 ring-line">
          <ul ref={listRef} id={`${id}-list`} role="listbox" aria-label="Countries" className="max-h-72 overflow-y-auto overscroll-contain py-1">
            {results.map(({ code, name, dialCode }, index) => (
              <li
                key={code}
                id={`${id}-${code}`}
                role="option"
                aria-selected={code === value}
                className={`flex min-h-11 cursor-pointer items-center gap-3 px-3.5 ${index === active ? 'bg-band-canary' : 'hover:bg-tint'} ${code === value ? 'font-bold' : ''}`}
                onPointerDown={(e) => e.preventDefault()} // keep focus in the input until the click lands
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(code)}
              >
                <Flag code={code} />
                <span className="min-w-0 flex-1">{name}</span>
                <span className="text-muted tabular-nums">{dialCode}</span>
              </li>
            ))}
          </ul>
          {!results.length && <p className="px-3.5 pb-3 text-muted">No country matches “{query}”. Check the spelling.</p>}
        </div>
      )}
    </div>
  )
}

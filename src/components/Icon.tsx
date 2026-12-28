const PATHS = {
  close: 'M5 5l10 10M15 5L5 15',
  menu: 'M3 6h14M3 10h14M3 14h14',
  plus: 'M10 4v12M4 10h12',
  chevron: 'M5 7.5l5 5 5-5',
  user: 'M10 10a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5M3.5 17c.6-3 3.200-4.500 6.500-4.500s5.900 1.500 6.500 4.500',
  document: 'M5 2.500h10v15l-2.500-1.500-2.500 1.500-2.500-1.500L5 17.500zM8 7h4M8 10.500h4',
  receipt: 'M4 2.500v15l2-1.500 2 1.500 2-1.500 2 1.500 2-1.500 2 1.500v-15zM7 9.500l2 2 4-4.500',
  chart: 'M3 17h14M5.500 14V9M10 14V4M14.500 14V7',
  business: 'M3 7h14v9.500H3zM7 7V4h6v3M3 11.500h14',
  settings: 'M3 6h7M14 6h3M3 14h3M10 14h7M12 4v4M8 12v4',
  sun: 'M10 13.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M10 1.750v1.500M10 16.750v1.500M1.750 10h1.500M16.750 10h1.500M4.200 4.200l1 1M14.800 14.800l1 1M4.200 15.800l1-1M14.800 5.200l1-1',
  moon: 'M16.500 12.200A7 7 0 0 1 7.800 3.500a7 7 0 1 0 8.700 8.700z',
  signOut: 'M8 3.500H4v13h4M8 10h9M13.500 6.500 17 10l-3.500 3.500',
  check: 'M4 10.5l4 4 8-9',
}

export function Icon({ name, className = 'size-5' }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path d={PATHS[name]} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

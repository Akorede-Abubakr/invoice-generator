import { QUESTIONS } from '../lib/questions'
import { Icon } from './Icon'

export function Faq({ items = QUESTIONS }: { items?: typeof QUESTIONS }) {
  return (
    <div className="border-t border-ink/30">
      {items.map(({ q, a }) => (
        <details key={q} className="group border-b border-ink/30">
          <summary className="flex min-h-16 list-none items-center justify-between gap-6 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
            {q}
            <Icon name="chevron" className="size-5 shrink-0 transition-transform duration-200 ease-out group-open:rotate-180" />
          </summary>
          <p className="max-w-[65ch] pb-6 text-lg">{a}</p>
        </details>
      ))}
    </div>
  )
}

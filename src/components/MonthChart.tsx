import { useState } from 'react'

export type Series = { name: string; color: string; values: number[] }

/** Round steps (1, 2 or 5 and so on) up to the highest value, at most four of them. */
function axisTicks(highest: number, wholeNumbers: boolean): number[] {
  const rough = Math.max(highest, wholeNumbers ? 4 : 1) / 4
  const power = 10 ** Math.floor(Math.log10(rough))
  let step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough) ?? rough
  if (wholeNumbers) step = Math.max(1, Math.ceil(step))
  return Array.from({ length: Math.max(1, Math.ceil(highest / step - 1e-9)) + 1 }, (_, index) => index * step)
}

const axisLabel = (value: number, compact: boolean) =>
  new Intl.NumberFormat(undefined, compact ? { notation: 'compact', maximumFractionDigits: 1 } : { maximumFractionDigits: 2 }).format(value)

const monthName = (month: string, style: 'short' | 'long') =>
  new Date(`${month}-01T00:00`).toLocaleDateString(undefined, style === 'short' ? { month: 'short' } : { month: 'long', year: 'numeric' })

/** Columns per month. Every value is also in the tooltip, on hover or focus, and in the table. */
export function MonthChart({ title, months, series, format, wholeNumbers = false }: {
  title: string
  months: string[]
  series: Series[]
  format: (value: number) => string
  wholeNumbers?: boolean
}) {
  const [active, setActive] = useState<number | null>(null)
  const [asTable, setAsTable] = useState(false)
  const ticks = axisTicks(Math.max(0, ...series.flatMap((s) => s.values)), wholeNumbers)
  const top = ticks[ticks.length - 1]
  const isEmpty = series.every((s) => s.values.every((value) => value === 0))

  return (
    <section className="min-w-0">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-xl font-bold">{title}</h2>
        <button type="button" className="text-link -mt-1 min-h-9 shrink-0 text-sm" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>{asTable ? 'Show chart' : 'Show table'}</button>
      </div>
      {series.length > 1 && (
        <ul className="mt-2 flex flex-wrap gap-x-5 text-sm">
          {series.map((s) => <li key={s.name} className="flex items-center gap-2"><span className="size-3 rounded-[3px]" style={{ background: s.color }} />{s.name}</li>)}
        </ul>
      )}

      {asTable ? (
        <table className="mt-4 w-full text-left tabular-nums">
          <thead className="text-sm text-muted"><tr><th className="py-2 font-normal">Month</th>{series.map((s) => <th key={s.name} className="py-2 text-right font-normal">{s.name}</th>)}</tr></thead>
          <tbody>
            {months.map((month, index) => (
              <tr key={month} className="border-t border-line"><th className="py-2 font-normal">{monthName(month, 'long')}</th>{series.map((s) => <td key={s.name} className="py-2 text-right">{format(s.values[index])}</td>)}</tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="relative mt-6 grid grid-cols-[auto_1fr] gap-x-3 text-sm">
          <div aria-hidden="true" className="relative h-48 min-w-6 text-right text-muted tabular-nums">
            {/* Takes up the width of the widest label; the labels themselves are placed by height. */}
            <span className="invisible">{axisLabel(top, top >= 10_000)}</span>
            {ticks.map((tick) => <span key={tick} className="absolute right-0 translate-y-1/2 leading-none" style={{ bottom: `${(tick / top) * 100}%` }}>{axisLabel(tick, top >= 10_000)}</span>)}
          </div>
          <div className="relative h-48">
            {ticks.map((tick) => <span key={tick} aria-hidden="true" className="absolute inset-x-0 border-t border-line" style={{ bottom: `${(tick / top) * 100}%` }} />)}
            <ul className="absolute inset-0 flex" aria-label={title}>
              {months.map((month, index) => (
                <li
                  key={month}
                  // Focusable, so the values can be read without a mouse.
                  // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
                  tabIndex={0}
                  aria-label={`${monthName(month, 'long')}: ${series.map((s) => `${s.name} ${format(s.values[index])}`).join(', ')}`}
                  className="relative flex flex-1 items-end justify-center gap-0.5 rounded-sm px-1 sm:px-0 focus-visible:outline-offset-0"
                  onPointerEnter={() => setActive(index)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(index)}
                  onBlur={() => setActive(null)}
                >
                  {series.map((s) => (
                    <span
                      key={s.name}
                      className="w-full max-w-6 rounded-t transition-[filter] duration-150"
                      style={{ background: s.color, height: `${(s.values[index] / top) * 100}%`, minHeight: s.values[index] > 0 ? 2 : 0, filter: active === index ? 'brightness(1.15)' : undefined }}
                    />
                  ))}
                  {active === index && (
                    <div aria-hidden="true" className={`pointer-events-none absolute bottom-full z-10 mb-1 w-max max-w-52 rounded-lg bg-surface p-3 shadow-[0_8px_24px_-8px_rgb(7_35_28/0.4)] ring-1 ring-line ${index < 2 ? 'left-0' : index >= months.length - 2 ? 'right-0' : ''}`}>
                      <p className="text-muted">{monthName(month, 'long')}</p>
                      {series.map((s) => (
                        <p key={s.name} className="mt-1 flex items-center gap-2">
                          <span className="h-0.5 w-3" style={{ background: s.color }} />
                          <strong className="tabular-nums">{format(s.values[index])}</strong> <span className="text-muted">{s.name}</span>
                        </p>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
            {isEmpty && <p className="pointer-events-none absolute inset-0 grid place-items-center text-base text-muted"><span className="bg-page px-3">Nothing in these six months yet</span></p>}
          </div>
          <span />
          <div aria-hidden="true" className="mt-2 flex text-center text-muted">{months.map((month) => <span key={month} className="flex-1">{monthName(month, 'short')}</span>)}</div>
        </div>
      )}
    </section>
  )
}

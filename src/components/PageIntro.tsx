import type { ReactNode } from 'react'

export function PageIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="bg-cover text-white">
      <div className="shell py-14 sm:py-20">
        <h1 className="max-w-[18ch] text-4xl leading-[1.05] font-bold sm:text-6xl">{title}</h1>
        <p className="mt-5 max-w-[58ch] text-lg sm:text-xl">{children}</p>
      </div>
    </div>
  )
}

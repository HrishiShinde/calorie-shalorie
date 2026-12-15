import type { ReactNode } from 'react'

export default function PageHeading({ kicker, title, description, children }: {
  kicker: string
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <section className="mt-8 flex flex-col justify-between gap-5 sm:mt-11 sm:flex-row sm:items-end">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">{kicker}</p>
        <h1 className="mt-2 font-display text-3xl font-medium leading-tight tracking-tight text-ink sm:text-[2.7rem]">{title}</h1>
        <p className="mt-2 text-sm text-muted">{description}</p>
      </div>
      {children}
    </section>
  )
}

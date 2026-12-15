import type { LucideIcon } from 'lucide-react'
import PageHeading from './PageHeading'

export default function FeaturePlaceholder({ title, description, Icon, kicker = 'A page in your food journal' }: { title: string; description: string; Icon: LucideIcon; kicker?: string }) {
  return (
    <main className="min-h-screen bg-paper px-4 pb-12 pt-5 text-ink sm:px-6 sm:pt-7 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <PageHeading kicker={kicker} title={title} description={description} />
        <section className="mt-8 flex min-h-64 flex-col items-center justify-center rounded-[1.8rem] border border-line bg-surface px-6 py-12 text-center shadow-card">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sage/20 text-sage"><Icon size={25} strokeWidth={1.7} /></span>
          <h2 className="mt-5 font-display text-2xl font-medium tracking-tight text-ink">This page is taking shape</h2>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted">The foundation is ready. Its tools and data will be added in a future stage.</p>
        </section>
      </div>
    </main>
  )
}

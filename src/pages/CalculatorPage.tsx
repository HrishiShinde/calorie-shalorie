import { useState } from 'react'
import PageHeading from '../components/PageHeading'
import PersonalCalculator from '../components/PersonalCalculator'
import StandaloneCalculator from '../components/StandaloneCalculator'

export default function CalculatorPage() {
  const [mode, setMode] = useState<'personal' | 'standalone'>('personal')
  return <main className="min-h-screen bg-paper px-4 pb-12 pt-5 text-ink sm:px-6 sm:pt-7 lg:px-8">
    <div className="mx-auto max-w-5xl">
      <PageHeading kicker="A tool in your food journal" title="Calculator" description="Explore a nutrition estimate and choose how you want to use the numbers." />
      <div className="mt-7 inline-flex rounded-full border border-line bg-surface p-1" aria-label="Calculator mode">
        <button type="button" aria-pressed={mode === 'personal'} onClick={() => setMode('personal')} className={`rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${mode === 'personal' ? 'bg-sage/20 text-ink' : 'text-muted hover:text-ink'}`}>Personal</button>
        <button type="button" aria-pressed={mode === 'standalone'} onClick={() => setMode('standalone')} className={`rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${mode === 'standalone' ? 'bg-sage/20 text-ink' : 'text-muted hover:text-ink'}`}>Standalone</button>
      </div>
      <div className={mode === 'personal' ? 'mt-1' : 'hidden'}><PersonalCalculator /></div>
      <div className={mode === 'standalone' ? 'mt-1' : 'hidden'}><StandaloneCalculator /></div>
    </div>
  </main>
}

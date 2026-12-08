import { useCallback, useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { initialState, judgedCount, withKit, type AppState, type Update } from './state'
import { kitFor } from './data/presets'
import { TopBar } from './components/TopBar'
import { ModelsSheet } from './components/ModelsSheet'
import { Warning, Btn } from './components/ui'
import { warnings, WARN_STEP } from './lib/warnings'
import { Setup } from './screens/Setup'
import { Research } from './screens/Research'
import { Fit } from './screens/Fit'
import { Reposition } from './screens/Reposition'
import { Verdict } from './screens/Verdict'

const LOAD_STEPS = ['Reading local habits', 'Checking competitor prices', 'Reading cultural values', 'Simulating Gen Z reactions']

export default function App() {
  const [s, setS] = useState<AppState>(initialState)
  const update: Update = useCallback((fn) => setS((prev) => fn(prev)), [])
  const [loading, setLoading] = useState<number | null>(null)
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const [models, setModels] = useState(false)
  const toastTimer = useRef<number | undefined>(undefined)

  const toast = useCallback((m: string) => {
    setToastMsg(m)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2400)
  }, [])

  const goStep = useCallback((i: number) => {
    setS((st) => ({ ...st, step: i, maxStep: Math.max(st.maxStep, i) }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const runResearch = () => {
    const { kit, presetId } = kitFor(s.setup)
    setS((st) => ({ ...withKit(st, kit), presetId, maxStep: 1 }))
    setLoading(0)
  }

  useEffect(() => {
    if (loading === null) return
    if (loading >= LOAD_STEPS.length) {
      setLoading(null)
      goStep(1)
      return
    }
    const t = window.setTimeout(() => setLoading((l) => (l === null ? null : l + 1)), 200)
    return () => window.clearTimeout(t)
  }, [loading, goStep])

  const restart = () => {
    setS(initialState)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const ws = warnings(s).filter((w) => WARN_STEP[w.id]?.includes(s.step))
  const judged = judgedCount(s)
  const verdictLocked = judged < 5

  let next: { label: string; hint?: string; onClick: () => void; disabled?: boolean } | null = null
  if (s.step === 1) next = { label: 'Continue to fit', onClick: () => goStep(2) }
  if (s.step === 2)
    next = {
      label: 'Continue',
      hint: verdictLocked ? `Score all five Rogers attributes first (${judged} of 5 done).` : undefined,
      onClick: () => goStep(3),
      disabled: verdictLocked,
    }
  if (s.step === 3) next = { label: 'See the verdict', onClick: () => goStep(4), disabled: verdictLocked }

  return (
    <div className="min-h-dvh pb-36">
      <TopBar s={s} onStep={goStep} onModels={() => setModels(true)} />

      <main className="mx-auto max-w-3xl px-5 pt-6">
        {s.step > 0 && (
          <div className="mb-4 text-[14px] text-muted">
            {s.setup.productName} · {s.setup.homeCountry || 'home'} to {s.setup.targetCountry}
          </div>
        )}
        {ws.length > 0 && (
          <div className="mb-6 space-y-2">
            {ws.map((w) => (
              <Warning key={w.id} model={w.model}>
                {w.text}
              </Warning>
            ))}
          </div>
        )}
        <div key={s.step} className="fade-in">
          {s.step === 0 && <Setup s={s} update={update} onNext={runResearch} />}
          {s.step === 1 && <Research s={s} update={update} toast={toast} />}
          {s.step === 2 && <Fit s={s} update={update} />}
          {s.step === 3 && <Reposition s={s} update={update} />}
          {s.step === 4 && <Verdict s={s} toast={toast} onRestart={restart} />}
        </div>
        <footer className="mt-12 border-t border-line pt-4 text-[13px] text-muted">
          LocalFit · MNG304 hackathon prototype. Research content is demo data prepared with Claude. Verify before use.
        </footer>
      </main>

      {s.step > 0 && (
        <div
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 px-5 pt-3 backdrop-blur"
          style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
        >
          <div className="mx-auto max-w-3xl">
            <div className="flex gap-3">
              <Btn variant="ghost" onClick={() => goStep(s.step - 1)} className="px-4">
                Back
              </Btn>
              {next && (
                <Btn className="flex-1" onClick={next.onClick} disabled={next.disabled}>
                  {next.label}
                </Btn>
              )}
            </div>
            {next?.hint && <p className="mt-2 text-center text-[13px] text-muted">{next.hint}</p>}
          </div>
        </div>
      )}

      {loading !== null && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-bg/90 px-6 backdrop-blur">
          <div className="w-full max-w-sm rounded-2xl border border-dashed border-dash bg-white p-6">
            <div className="mb-4 text-[14px] text-muted">AI draft · local research for {s.setup.targetCountry}</div>
            <ul className="space-y-2">
              {LOAD_STEPS.map((l, i) => (
                <li key={l} className={`flex items-center gap-2 text-[16px] ${i <= loading ? 'text-ink' : 'text-faint'}`}>
                  <span className="grid h-5 w-5 place-items-center">{i < loading ? <Check size={16} strokeWidth={2} className="text-accent" /> : '·'}</span>
                  {l}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {toastMsg && (
        <div role="status" className="fixed inset-x-0 bottom-32 z-50 flex justify-center px-5">
          <div className="fade-in rounded-xl bg-ink px-5 py-3 text-[15px] font-medium text-white">{toastMsg}</div>
        </div>
      )}

      <ModelsSheet
        open={models}
        onClose={() => setModels(false)}
        s={s}
        onGo={(step, anchor) => {
          setModels(false)
          goStep(step)
          window.setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350)
        }}
      />
    </div>
  )
}

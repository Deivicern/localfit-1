import { useCallback, useEffect, useRef, useState } from 'react'
import { initialState, judgedCount, withKit, type AppState, type Update } from './state'
import { kitFor } from './data/presets'
import { TopBar, STEPS } from './components/TopBar'
import { ModelsSheet } from './components/ModelsSheet'
import { Warning, Btn } from './components/ui'
import { warnings, WARN_STEP } from './lib/warnings'
import { Setup } from './screens/Setup'
import { Research } from './screens/Research'
import { Fit } from './screens/Fit'
import { Reposition } from './screens/Reposition'
import { Verdict } from './screens/Verdict'

const LOAD_STEPS = ['Scanning local habits…', 'Checking competitor prices…', 'Reading cultural values…', 'Simulating Gen Z reactions…']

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
    const t = window.setTimeout(() => setLoading((l) => (l === null ? null : l + 1)), 220)
    return () => window.clearTimeout(t)
  }, [loading, goStep])

  const restart = () => {
    setS(initialState)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const ws = warnings(s).filter((w) => WARN_STEP[w.id]?.includes(s.step))
  const verdictLocked = judgedCount(s) < 5

  let next: { label: string; onClick: () => void; disabled?: boolean } | null = null
  if (s.step === 1) next = { label: 'Next: judge the fit →', onClick: () => goStep(2) }
  if (s.step === 2)
    next = {
      label: verdictLocked ? `Judge all 5 attributes (${judgedCount(s)}/5) 🔒` : 'Next: re-position & prototype →',
      onClick: () => goStep(3),
      disabled: verdictLocked,
    }
  if (s.step === 3) next = { label: 'See the verdict →', onClick: () => goStep(4), disabled: verdictLocked }

  return (
    <div className="min-h-dvh pb-28">
      <TopBar s={s} onStep={goStep} onModels={() => setModels(true)} />

      <main className="mx-auto max-w-5xl px-4 pt-5">
        {s.step > 0 && (
          <div className="mb-3 text-[14px] text-zinc-500">
            {s.setup.productName} · {s.setup.homeCountry || 'home'} → {s.setup.targetCountry} · <span className="text-zinc-400">{STEPS[s.step].model}</span>
          </div>
        )}
        {ws.length > 0 && (
          <div className="mb-5 space-y-2">
            {ws.map((w) => (
              <Warning key={w.id}>
                <b className="mr-1">{w.model}:</b>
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
        <footer className="mt-10 border-t border-white/10 pt-4 text-[13px] text-zinc-500">
          LocalFit · MNG304 hackathon prototype · all research content is built-in demo data prepared with Claude — verify before use.
        </footer>
      </main>

      {s.step > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#0b0b0d]/95 px-4 py-3 backdrop-blur" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
          <div className="mx-auto flex max-w-5xl gap-3">
            <Btn variant="ghost" onClick={() => goStep(s.step - 1)}>
              ←<span className="hidden sm:inline"> Back</span>
            </Btn>
            {next && (
              <Btn className="flex-1" onClick={next.onClick} disabled={next.disabled}>
                {next.label}
              </Btn>
            )}
          </div>
        </div>
      )}

      {loading !== null && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 px-6 backdrop-blur">
          <div className="w-full max-w-sm rounded-2xl border-2 border-dashed border-violet-400/60 bg-zinc-950 p-6">
            <div className="mb-3 text-[12px] font-bold uppercase tracking-wider text-violet-300">🤖 AI draft · local research</div>
            <ul className="space-y-2">
              {LOAD_STEPS.map((l, i) => (
                <li key={l} className={`text-[16px] ${i < loading ? 'text-zinc-300' : i === loading ? 'text-violet-200' : 'text-zinc-600'}`}>
                  {i < loading ? '✓' : i === loading ? '◌' : '·'} {l.replace('local', s.setup.targetCountry ? `${s.setup.targetCountry}'s` : 'local')}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {toastMsg && (
        <div role="status" className="fixed inset-x-0 bottom-24 z-50 flex justify-center px-4">
          <div className="fade-in rounded-full bg-zinc-50 px-5 py-3 text-[15px] font-semibold text-zinc-950 shadow-2xl">{toastMsg}</div>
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

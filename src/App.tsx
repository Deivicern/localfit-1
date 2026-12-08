import { useCallback, useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { draftIds, initialState, judgedCount, withKit, type AppState, type Update } from './state'
import { kitFor } from './data/presets'
import { TopBar, Sidebar, LensToggle } from './components/TopBar'
import { MODEL_INFO } from './components/ModelsSheet'
import { Sheet } from './components/ui'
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
  const [lens, setLens] = useState(false)
  const [lensInfo, setLensInfo] = useState<string | null>(null)

  useEffect(() => {
    document.body.classList.toggle('lens', lens)
    if (!lens) return
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest('main [data-model]') as HTMLElement | null
      if (!el) return
      e.preventDefault()
      e.stopPropagation()
      setLensInfo(el.dataset.model ?? null)
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [lens])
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

  const pending = draftIds(s).filter((i) => !s.verified[i]).length + (5 - judged)

  return (
    <div className="min-h-dvh pb-36">
      <div className="blobs" aria-hidden>
        <span className="b1" />
        <span className="b2" />
        <span className="b3" />
      </div>
      <TopBar s={s} onStep={goStep} onModels={() => setModels(true)} lens={lens} onLens={() => setLens((l) => !l)} />
      <div className="fixed right-6 top-5 z-40 hidden lg:block">
        <LensToggle on={lens} onToggle={() => setLens((l) => !l)} className="!min-h-10 px-4" />
      </div>
      <Sidebar s={s} onStep={goStep} />

      <main className="mx-auto max-w-6xl px-4 pt-5 lg:ml-[292px] lg:px-8 lg:pt-8">
        {s.step > 0 && (
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-[22px] font-semibold leading-tight lg:text-[26px]">
                {s.setup.productName} → {s.setup.targetCountry}
              </h1>
              <p className="mt-1 text-[14px] text-muted">
                {pending > 0 ? `${pending} thing${pending > 1 ? 's' : ''} need${pending > 1 ? '' : 's'} your judgement` : 'Everything has been judged by you'}
              </p>
            </div>
            {next && !next.disabled && (
              <div className="hidden lg:block">
                <Btn variant="dark" onClick={next.onClick} className="!min-h-11">
                  {next.label}
                </Btn>
              </div>
            )}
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
        <footer className="mt-12 border-t border-ink/10 pt-4 text-[13px] text-muted">
          LocalFit · MNG304 hackathon prototype. Research content is demo data prepared with Claude. Verify before use.
        </footer>
      </main>

      {s.step > 0 && (
        <div
          className="fixed inset-x-0 bottom-0 z-30 px-3 lg:left-[292px] lg:px-8"
          style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
        >
          <div className="glass mx-auto max-w-6xl p-2.5">
            <div className="flex gap-3">
              <Btn variant="ghost" onClick={() => goStep(s.step - 1)} className="glass-pill !rounded-full !border-white/80 !bg-white/60 px-5">
                Back
              </Btn>
              {next && (
                <Btn className="flex-1 !rounded-full" onClick={next.onClick} disabled={next.disabled}>
                  {next.label}
                </Btn>
              )}
            </div>
            {next?.hint && <p className="mt-1.5 text-center text-[13px] text-ink">{next.hint}</p>}
          </div>
        </div>
      )}

      {loading !== null && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-bg/80 px-6">
          <div className="card w-full max-w-sm p-6">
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
          <div className="fade-in rounded-full bg-ink px-5 py-3 text-[15px] font-medium text-white shadow-lg">{toastMsg}</div>
        </div>
      )}

      {lens && (
        <div className="fixed inset-x-0 bottom-24 z-40 flex justify-center px-4 lg:left-[292px]">
          <p className="glass max-w-xl !rounded-full px-4 py-2 text-center text-[13px] font-medium text-ink">
            Every highlighted part is a course model at work. Tap one to see what it changes.
          </p>
        </div>
      )}
      {lensInfo && (
        <Sheet title={lensInfo} onClose={() => setLensInfo(null)}>
          {(() => {
            const k = lensInfo.startsWith('Jagged') ? 0 : lensInfo.startsWith('Rogers') ? 1 : lensInfo.startsWith('4Ps') ? 2 : lensInfo.startsWith('Houde') ? 3 : 4
            const m = MODEL_INFO[k]
            return (
              <>
                <p>{m.why}</p>
                <p className="mt-3 text-muted">What it changes in LocalFit: {m.how}</p>
              </>
            )
          })()}
        </Sheet>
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

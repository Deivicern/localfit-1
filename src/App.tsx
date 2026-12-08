import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import type { SetupData } from './types'
const Scanner = lazy(() => import('./components/Scanner'))
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { draftIds, initialState, judgedCount, withKit, type AppState, type Update } from './state'
import { kitFor, PRESETS } from './data/presets'
import { TopBar, Sidebar, LensToggle } from './components/TopBar'
import { MODEL_INFO } from './components/ModelsSheet'
import { Sheet } from './components/ui'
import { ModelsSheet } from './components/ModelsSheet'
import { Warning, Btn } from './components/ui'
import { CaseAvatar } from './components/TopBar'
import { Intro } from './components/Intro'
import { warnings, WARN_STEP } from './lib/warnings'
import { Setup } from './screens/Setup'
import { Research } from './screens/Research'
import { Fit } from './screens/Fit'
import { Reposition } from './screens/Reposition'
import { Verdict } from './screens/Verdict'


export default function App() {
  const [s, setS] = useState<AppState>(initialState)
  const update: Update = useCallback((fn) => setS((prev) => fn(prev)), [])
  const [loading, setLoading] = useState(false)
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

  const [scan, setScan] = useState(false)
  const runResearch = (setup?: SetupData) => {
    const su = setup ?? s.setup
    const { kit, presetId } = kitFor(su)
    setS((st) => ({ ...withKit({ ...st, setup: su }, kit), presetId, maxStep: 1 }))
    setLoading(true)
    goStep(1)
  }

  useEffect(() => {
    if (!loading) return
    const t = window.setTimeout(() => setLoading(false), 700)
    return () => window.clearTimeout(t)
  }, [loading])

  const [intro, setIntro] = useState(() => {
    if (new URLSearchParams(window.location.search).get('demo') === '1') return true
    try { return sessionStorage.getItem('lf-intro') !== '1' } catch { return true }
  })
  const [revealed, setRevealed] = useState(false)
  const endIntro = () => {
    try { sessionStorage.setItem('lf-intro', '1') } catch { /* private mode */ }
    setIntro(false)
    setRevealed(true)
  }

  // Desktop pointer effects: hero tilt (max 4deg) and magnetic primary buttons
  useEffect(() => {
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let mag: HTMLElement | null = null
    const onMove = (e: PointerEvent) => {
      const t = e.target as HTMLElement
      const hero = t.closest?.('main .hero') as HTMLElement | null
      document.querySelectorAll<HTMLElement>('main .hero').forEach((h) => {
        if (h !== hero) { h.style.removeProperty('--rx'); h.style.removeProperty('--ry') }
      })
      if (hero) {
        const r = hero.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
        hero.style.setProperty('--ry', `${((x - 0.5) * 6).toFixed(2)}deg`)
        hero.style.setProperty('--rx', `${((0.5 - y) * 4).toFixed(2)}deg`)
        hero.style.setProperty('--hx', `${(x * 100).toFixed(1)}%`)
        hero.style.setProperty('--hy', `${(y * 100).toFixed(1)}%`)
      }
      const btn = t.closest?.('button.bg-accent, .magnetic') as HTMLElement | null
      if (mag && mag !== btn) { mag.style.translate = ''; mag = null }
      if (btn && !(btn as HTMLButtonElement).disabled) {
        const r = btn.getBoundingClientRect()
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 8, dy = ((e.clientY - r.top) / r.height - 0.5) * 8
        btn.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`
        mag = btn
      }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  // Presentation mode: ?demo=1 loads the Starbucks case, ready to present.
  const demo = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('demo') === '1'
  useEffect(() => {
    if (!demo) return
    setS((st) => ({ ...st, setup: { ...PRESETS[0].setup }, presetId: PRESETS[0].id, step: 0 }))
  }, [demo])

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
  const keyRef = useRef({ s, next, runResearch })
  keyRef.current = { s, next, runResearch }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (document.querySelector('.intro')) return
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest('input, textarea, select, [contenteditable]')) return
      const { s: st, next: nx, runResearch: rr } = keyRef.current
      if (e.key === 'ArrowRight') {
        if (st.step === 0) { if (st.setup.productName && st.setup.targetCountry) rr() }
        else if (nx && !nx.disabled) nx.onClick()
      } else if (e.key === 'ArrowLeft' && st.step > 0) goStep(st.step - 1)
      else if (e.key.toLowerCase() === 'l') setLens((l) => !l)
      else if (e.key.toLowerCase() === 'p' && st.kit && judgedCount(st) === 5) {
        goStep(4)
        window.setTimeout(() => document.getElementById('passport')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300)
      } else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goStep])

  return (
    <>
    {intro && (
      <Intro
        onSkip={endIntro}
        onScan={() => { endIntro(); setScan(true) }}
        onCase={() => {
          endIntro()
          setS({ ...initialState, setup: { ...PRESETS[0].setup }, presetId: PRESETS[0].id })
        }}
      />
    )}
    <div className={`min-h-dvh pb-36 ${revealed ? 'app-reveal' : ''}`} aria-hidden={intro || undefined}>
      <div className="blobs" aria-hidden>
        <span className="b1" />
        <span className="b2" />
        <span className="b3" />
      </div>
      <TopBar s={s} onStep={goStep} onModels={() => setModels(true)} lens={lens} onLens={() => setLens((l) => !l)} />
      <div className={`fixed right-6 top-5 z-40 hidden ${s.step === 0 ? 'lg:block' : ''}`}>
        <LensToggle on={lens} onToggle={() => setLens((l) => !l)} className="!min-h-10 px-4" />
      </div>
      <Sidebar s={s} onStep={goStep} />

      <main className="mx-auto max-w-6xl px-4 pt-5 lg:ml-[292px] lg:px-8 lg:pt-8">
        {s.step > 0 && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 lg:mb-6">
            <div className="flex min-w-0 items-center gap-3">
              <span className="hidden sm:block"><CaseAvatar s={s} size={44} /></span>
              <div className="min-w-0">
                <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.01em] lg:text-[30px]">
                  {s.setup.productName} <span className="text-faint">→</span> {s.setup.targetCountry}
                </h1>
                <p className="mt-0.5 text-[14px] text-muted">
                  {pending > 0 ? `${pending} thing${pending > 1 ? 's' : ''} need${pending > 1 ? '' : 's'} your judgement` : 'Everything has been judged by you'} · Step {s.step + 1} of 5
                </p>
              </div>
            </div>
            <div className="hidden items-center gap-2 lg:flex">
              <LensToggle on={lens} onToggle={() => setLens((l) => !l)} className="!min-h-11 px-4" />
              {next && !next.disabled && (
                <Btn variant="dark" onClick={next.onClick} className="!min-h-11">
                  {next.label} <ArrowRight size={18} strokeWidth={1.5} />
                </Btn>
              )}
            </div>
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
        <div key={s.step} className="step-in">
          {s.step === 0 && <Setup s={s} update={update} onNext={() => runResearch()} onScan={() => setScan(true)} />}
          {s.step === 1 && (loading ? <ResearchSkeleton /> : <Research s={s} update={update} toast={toast} />)}
          {s.step === 2 && <Fit s={s} update={update} />}
          {s.step === 3 && <Reposition s={s} update={update} />}
          {s.step === 4 && <Verdict s={s} toast={toast} onRestart={restart} />}
        </div>
        <footer className="mt-12 border-t border-ink/10 pt-4 text-[13px] text-muted">
          Landfall · MNG304 hackathon prototype. Research content is demo data prepared with Claude. Verify before use.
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

      {toastMsg && (
        <div role="status" className="pointer-events-none fixed inset-x-0 bottom-32 z-50 flex justify-center px-5 lg:left-[292px]">
          <div className="glass fade-in flex items-center gap-2 !rounded-full px-5 py-3 text-[15px] font-medium text-ink">
            <CheckCircle2 size={18} strokeWidth={1.5} className="shrink-0 text-accent" />
            {toastMsg.replace(/^Copied ✓/, 'Copied ✓')}
          </div>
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
                <p className="mt-3 text-muted">What it changes in Landfall: {m.how}</p>
              </>
            )
          })()}
        </Sheet>
      )}

      {demo && (
        <div className="glass fixed bottom-6 left-6 z-40 hidden !rounded-full px-4 py-2 text-[12px] font-medium text-ink xl:block">
          ← → to navigate · L for Model lens · P for passport
        </div>
      )}

      {scan && (
        <Suspense fallback={null}>
          <Scanner
            onClose={() => setScan(false)}
            onRun={(su) => {
              setScan(false)
              runResearch(su)
            }}
            onManual={(code) => {
              setScan(false)
              setS((st) => ({ ...st, presetId: null, setup: { ...st.setup, description: `Barcode ${code}. ` } }))
              window.setTimeout(() => document.getElementById('own')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100)
            }}
          />
        </Suspense>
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
    </>
  )
}

function ResearchSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading AI research">
      <div>
        <div className="skel h-8 w-2/3" />
        <div className="skel mt-3 h-4 w-1/2" />
      </div>
      <p className="text-[14px] text-muted">AI draft · reading local habits, prices, values and Gen Z reactions</p>
      <div className="grid gap-4 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="card space-y-3 p-5">
            <div className="flex items-center gap-3">
              <div className="skel h-8 w-8" />
              <div className="skel h-4 w-1/2" />
            </div>
            <div className="skel h-3 w-full" />
            <div className="skel h-3 w-11/12" />
            <div className="skel h-3 w-3/4" />
          </div>
        ))}
      </div>
    </div>
  )
}

import { useEffect, useRef, useState, type CSSProperties } from 'react'

const WORD = 'Landfall'

/** Cinematic opening screen. Technique adapted from the author's own NODD intro. */
export function Intro({ onSkip }: { onSkip: () => void }) {
  const ref = useRef<HTMLElement>(null)
  const [leaving, setLeaving] = useState(false)
  const leave = (then: () => void) => {
    if (leaving) return
    setLeaving(true)
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.setTimeout(then, reduced ? 0 : 520)
  }
  const skipRef = useRef(() => leave(onSkip))
  skipRef.current = () => leave(onSkip)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      el.style.setProperty('--mx', `${((e.clientX / window.innerWidth) * 100).toFixed(1)}%`)
      el.style.setProperty('--my', `${((e.clientY / window.innerHeight) * 100).toFixed(1)}%`)
    }
    let y0 = 0
    const onWheel = (e: WheelEvent) => e.deltaY > 12 && skipRef.current()
    const onTouchStart = (e: TouchEvent) => (y0 = e.touches[0].clientY)
    const onTouchMove = (e: TouchEvent) => y0 - e.touches[0].clientY > 40 && skipRef.current()
    const onKey = (e: KeyboardEvent) => {
      if (['Enter', ' ', 'ArrowRight', 'ArrowDown', 'PageDown', 'Escape'].includes(e.key)) {
        e.preventDefault()
        e.stopImmediatePropagation()
        skipRef.current()
      }
    }
    // Auto-continue if the user does nothing
    const auto = window.setTimeout(() => skipRef.current(), 4500)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('keydown', onKey, true)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('keydown', onKey, true)
      window.clearTimeout(auto)
      document.body.style.overflow = ''
    }
  }, [])

  return (
    <section ref={ref} aria-label="Landfall. Tap, scroll or press Enter to continue" role="button" tabIndex={-1} onClick={() => skipRef.current()} className={`intro ${leaving ? 'is-leaving' : ''}`}>
      <div className="intro-stage">
        <span aria-hidden className="intro-spark" />
        <div aria-hidden className="intro-glow" />
        <div aria-hidden className="intro-glow intro-glow--warm" />
        <div className="intro-content">
          <h1 className="intro-word" aria-label={WORD}>
            {WORD.split('').map((ch, i) => (
              <span key={i} aria-hidden className={`intro-letter ${i >= 4 ? 'serif' : ''}`} style={{ '--i': i } as CSSProperties}>
                {ch}
              </span>
            ))}
          </h1>
          <div aria-hidden className="intro-line" />
          <p className="intro-tag">Test the market before you land.</p>
        </div>
      </div>
      <div aria-hidden className="intro-grain" />
      <div aria-hidden className="intro-vignette" />
      <div aria-hidden className="intro-scroll">
        <span className="cue-desk">Scroll</span>
        <span className="cue-touch">Tap</span>
        <i />
      </div>
    </section>
  )
}

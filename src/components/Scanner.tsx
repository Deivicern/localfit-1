import { useEffect, useRef, useState } from 'react'
import { Camera, ImageUp, Keyboard, Loader2, ScanBarcode, X } from 'lucide-react'
import type { SetupData } from '../types'
import { ALL_COUNTRIES, QUICK_TARGETS, homeOf, lookup, type Product } from '../lib/off'

const SAMPLES = [
  { label: 'Nutella', code: '3017620422003' },
  { label: 'Coca-Cola', code: '5449000000996' },
  { label: 'Pringles', code: '5053990101573' },
]

type Phase = 'scan' | 'looking' | 'found' | 'notfound'

declare global {
  interface Window {
    BarcodeDetector?: new (o: { formats: string[] }) => { detect: (s: CanvasImageSource) => Promise<{ rawValue: string }[]> }
  }
}

export default function Scanner({ onClose, onRun, onManual }: { onClose: () => void; onRun: (s: SetupData) => void; onManual: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const stopZx = useRef<(() => void) | null>(null)
  const done = useRef(false)
  const [phase, setPhase] = useState<Phase>('scan')
  const [camErr, setCamErr] = useState<string | null>(null)
  const [hint, setHint] = useState(false)
  const [typed, setTyped] = useState('')
  const [code, setCode] = useState('')
  const [prod, setProd] = useState<Product | null>(null)
  const [target, setTarget] = useState('')
  const [flash, setFlash] = useState(false)

  const stopCamera = () => {
    stopZx.current?.()
    stopZx.current = null
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
  }

  const handle = async (raw: string) => {
    const c = raw.replace(/\D/g, '')
    if (!c || done.current) return
    done.current = true
    setFlash(true)
    window.setTimeout(() => setFlash(false), 400)
    try { navigator.vibrate?.(20) } catch { /* not supported */ }
    stopCamera()
    setCode(c)
    setPhase('looking')
    const p = await lookup(c)
    setProd(p)
    setPhase(p ? 'found' : 'notfound')
  }

  // Live camera
  useEffect(() => {
    if (phase !== 'scan') return
    done.current = false
    let cancelled = false
    let raf = 0
    const hintT = window.setTimeout(() => setHint(true), 15000)
    ;(async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCamErr('This browser has no camera access here. Upload a photo or type the barcode instead.')
        return
      }
      try {
        const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
        if (cancelled) return st.getTracks().forEach((t) => t.stop())
        stream.current = st
        const v = video.current!
        v.srcObject = st
        await v.play().catch(() => {})
        if (window.BarcodeDetector) {
          const det = new window.BarcodeDetector({ formats: ['ean_13', 'upc_a', 'ean_8', 'upc_e'] })
          const loop = async () => {
            if (cancelled || done.current) return
            try {
              const r = await det.detect(v)
              if (r[0]?.rawValue) return handle(r[0].rawValue)
            } catch { /* frame not ready */ }
            raf = window.setTimeout(loop, 250) as unknown as number
          }
          loop()
        } else {
          const { BrowserMultiFormatReader } = await import('@zxing/browser')
          const reader = new BrowserMultiFormatReader()
          const ctl = await reader.decodeFromVideoElement(v, (res) => {
            if (res) handle(res.getText())
          })
          stopZx.current = () => ctl.stop()
        }
      } catch {
        setCamErr('Camera access was blocked. No problem: upload a photo of the barcode, type it, or tap a sample below.')
      }
    })()
    return () => {
      cancelled = true
      window.clearTimeout(hintT)
      window.clearTimeout(raf)
      stopCamera()
    }
  }, [phase])

  useEffect(() => () => stopCamera(), [])

  const fromPhoto = async (f: File | undefined) => {
    if (!f) return
    const url = URL.createObjectURL(f)
    try {
      const { BrowserMultiFormatReader } = await import('@zxing/browser')
      const res = await new BrowserMultiFormatReader().decodeFromImageUrl(url)
      handle(res.getText())
    } catch {
      setCamErr('No barcode found in that photo. Try a sharper photo, closer to the barcode, or type the number.')
    } finally {
      URL.revokeObjectURL(url)
    }
  }

  const close = () => {
    stopCamera()
    onClose()
  }

  const already = !!(prod && target && prod.countries.some((c) => c.toLowerCase() === target.toLowerCase()))

  const run = () => {
    if (!prod || !target) return
    stopCamera()
    onRun({
      productName: prod.name,
      description: `${prod.brand ? `${prod.brand} ` : ''}${prod.name}${prod.quantity ? `, ${prod.quantity}` : ''}. Scanned barcode ${prod.code}. Sold in ${prod.countries.length} countries according to Open Food Facts.`,
      homeCountry: homeOf(prod),
      targetCountry: target,
      homePrice: '',
      category: prod.category,
      family: prod.family,
      soldIn: prod.countries,
      barcode: prod.code,
    })
  }

  return (
    <>
    {flash && <div aria-hidden className="scan-flash pointer-events-none fixed inset-0 z-[70] bg-white" />}
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="Scan a product">
      <div
        data-model="Jagged frontier · AI side: fast local research"
        className="glass max-h-[100dvh] w-full overflow-y-auto !rounded-b-none p-4 sm:max-w-lg sm:!rounded-[24px] sm:p-5"
        style={{ background: 'rgba(250,246,243,0.92)', paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="chip"><ScanBarcode size={18} strokeWidth={1.5} /></span>
            <div>
              <h2 className="text-[17px] font-semibold leading-tight">Scan a product</h2>
              <p className="text-[12px] text-muted">Product data from Open Food Facts, free and open</p>
            </div>
          </div>
          <button type="button" onClick={close} aria-label="Close" className="glass-pill grid h-11 w-11 place-items-center">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        {phase === 'scan' && (
          <>
            {!camErr ? (
              <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-ink">
                <video ref={video} playsInline muted className="h-full w-full object-cover" />
                <div className="pointer-events-none absolute inset-0 grid place-items-center">
                  <div className="relative h-[46%] w-[78%] rounded-[20px] shadow-[0_0_0_999px_rgba(26,20,22,0.35)]">
                    <i className="vf-corner tl" /><i className="vf-corner tr" style={{ animationDelay: '60ms' }} /><i className="vf-corner bl" style={{ animationDelay: '120ms' }} /><i className="vf-corner br" style={{ animationDelay: '180ms' }} />
                    <span className="scanline absolute inset-x-3 h-0.5 rounded-full bg-white" />
                  </div>
                </div>
                <p className="absolute inset-x-0 bottom-3 text-center text-[13px] font-medium text-white">
                  {hint ? 'Hold steady, 15 to 20 cm away, good light' : 'Point the camera at the barcode'}
                </p>
              </div>
            ) : (
              <div className="rounded-[20px] border border-line bg-white p-4 text-[15px] text-ink">
                <Camera size={18} strokeWidth={1.5} className="mb-2 text-accent" />
                {camErr}
              </div>
            )}

            <div className="mt-4">
              <div className="mb-2 text-[13px] text-muted">No barcode at hand? Tap a sample scan</div>
              <div className="flex flex-wrap gap-2">
                {SAMPLES.map((x) => (
                  <button key={x.code} type="button" onClick={() => handle(x.code)} className="min-h-11 rounded-full bg-accent px-4 text-[14px] font-medium text-white hover:bg-accent-hover">
                    {x.label} <span className="font-normal text-white/70 tabular-nums">{x.code}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-line bg-white px-4 text-[15px] font-medium text-ink">
                <ImageUp size={18} strokeWidth={1.5} /> Upload a photo
                <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => fromPhoto(e.target.files?.[0])} />
              </label>
              <form
                className="flex min-h-12 items-center gap-1 rounded-full border border-line bg-white pl-4 pr-1"
                onSubmit={(e) => {
                  e.preventDefault()
                  handle(typed)
                }}
              >
                <Keyboard size={18} strokeWidth={1.5} className="shrink-0 text-muted" />
                <input
                  inputMode="numeric"
                  value={typed}
                  onChange={(e) => setTyped(e.target.value.replace(/\D/g, '').slice(0, 14))}
                  placeholder="Type the barcode"
                  aria-label="Type the barcode"
                  className="min-w-0 flex-1 bg-transparent px-1 text-[16px] outline-none placeholder:text-faint"
                />
                <button type="submit" disabled={typed.length < 8} className="min-h-10 rounded-full bg-ink px-3 text-[13px] font-medium text-white disabled:bg-line disabled:text-muted">
                  Look up
                </button>
              </form>
            </div>
          </>
        )}

        {phase === 'looking' && (
          <div className="grid place-items-center gap-3 py-12 text-[15px] text-muted">
            <Loader2 size={24} strokeWidth={1.5} className="animate-spin text-accent" />
            Looking up {code} on Open Food Facts
          </div>
        )}

        {phase === 'notfound' && (
          <div className="space-y-4 py-2">
            <p className="text-[16px] text-ink">We couldn't find barcode <span className="font-semibold tabular-nums">{code}</span>. Fill in the details yourself.</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button type="button" onClick={() => { stopCamera(); onManual(code) }} className="min-h-12 flex-1 rounded-full bg-accent px-5 text-[15px] font-medium text-white">
                Fill in the details
              </button>
              <button type="button" onClick={() => setPhase('scan')} className="min-h-12 flex-1 rounded-full border border-line bg-white px-5 text-[15px] font-medium">
                Scan again
              </button>
            </div>
          </div>
        )}

        {phase === 'found' && prod && (
          <div className="space-y-4">
            <div data-model={`Rogers · Observability: sold in ${prod.countries.length} countries`} className="card spring-up flex gap-4 p-4">
              <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-[12px] bg-tag">
                {prod.image ? <img src={prod.image} alt="" className="h-full w-full object-contain" /> : <ScanBarcode size={22} strokeWidth={1.5} className="text-muted" />}
              </div>
              <div className="min-w-0">
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">Found it</span>
                <div className="mt-1 text-[17px] font-semibold leading-tight">{prod.name}</div>
                <div className="text-[13px] text-muted">{[prod.brand, prod.quantity].filter(Boolean).join(' · ')}</div>
                <div className="mt-0.5 truncate text-[13px] text-muted">{prod.category}</div>
                <div className="mt-2 text-[13px] text-ink">
                  Sold in {prod.countries.length} countries
                  {prod.countries.length > 0 && (
                    <span className="text-muted">
                      {' '}· {prod.countries.slice(0, 3).join(' · ')}
                      {prod.countries.length > 3 ? ` +${prod.countries.length - 3}` : ''}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="target" className="text-[16px] font-semibold">Where do you want to launch?</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {QUICK_TARGETS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setTarget(c)}
                    className={`min-h-10 rounded-full border px-3.5 text-[14px] font-medium ${target === c ? 'border-accent bg-accent text-white' : 'border-line bg-white text-ink'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <input
                id="target"
                list="countries"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="Or search a country"
                className="mt-2 min-h-12 w-full rounded-[12px] border border-line bg-white px-3 text-[16px] outline-none focus:border-accent"
              />
              <datalist id="countries">
                {ALL_COUNTRIES.map((c) => <option key={c} value={c} />)}
              </datalist>
              {already && (
                <p className="mt-2 rounded-[12px] border border-warnline bg-warnbg px-3 py-2 text-[14px] text-ink">
                  Already sold in {target}. You're testing a re-launch or a new format, not market entry.
                </p>
              )}
            </div>

            <button type="button" onClick={run} disabled={!target.trim()} className="min-h-[52px] w-full rounded-full bg-accent px-5 text-[16px] font-medium text-white hover:bg-accent-hover disabled:bg-line disabled:text-muted">
              Run fit test
            </button>
            {!target.trim() && <p className="-mt-2 text-center text-[13px] text-muted">Pick a country to run the test.</p>}
          </div>
        )}
      </div>
    </div>
    </>
  )
}

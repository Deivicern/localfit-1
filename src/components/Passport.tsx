import { useRef } from 'react'
import { Copy, Download } from 'lucide-react'
import { toPng } from 'html-to-image'
import type { AppState } from '../state'
import { scores } from '../state'
import { readiness } from '../lib/scoring'
import { planTotals } from '../screens/Reposition'
import { copyText } from '../lib/clipboard'

const CODES: Record<string, string> = {
  'united states': 'US', usa: 'US', australia: 'AU', lithuania: 'LT', germany: 'DE', japan: 'JP', 'united kingdom': 'UK',
  france: 'FR', spain: 'ES', italy: 'IT', poland: 'PL', china: 'CN', india: 'IN', canada: 'CA', sweden: 'SE', latvia: 'LV', estonia: 'EE',
}
const code = (c: string) => CODES[c.trim().toLowerCase()] ?? (c.trim().slice(0, 2).toUpperCase() || '??')
const WORD = { GO: 'Go', ADAPT: 'Adapt', DONT: 'Don’t go yet' } as const

export function Passport({ s, toast }: { s: AppState; toast: (m: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  if (!s.kit) return null
  const sc = scores(s)
  const r = readiness(sc)
  const t = planTotals(s)
  const pos = s.kit.positions.find((p) => p.id === s.positionId)
  const from = code(s.setup.homeCountry || '??')
  const to = code(s.setup.targetCountry)
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

  const summary = [
    `Landfall Launch Passport · ${date}`,
    `${s.setup.productName}: ${from} → ${to}`,
    `Verdict: ${WORD[r.verdict]} · Readiness ${r.readiness}%`,
    `Compatibility ${sc.compatibility}/10 · Trialability ${sc.trialability}/10`,
    `Position: ${pos?.title ?? '-'}`,
    `Test budget €${t.cost.toLocaleString('en')} · Days to signal ${t.signal || '-'}`,
  ].join('\n')

  const download = async () => {
    if (!ref.current) return
    try {
      const url = await toPng(ref.current, { pixelRatio: 2, cacheBust: true })
      const a = document.createElement('a')
      a.href = url
      a.download = `localfit-passport-${from}-${to}.png`
      a.click()
      toast('Image saved ✓')
    } catch {
      toast('Could not create the image on this browser. Use Copy summary.')
    }
  }

  return (
    <section className="@container space-y-3" data-model="Rogers + 4Ps + Houde & Hill · Launch passport">
      <h3 className="text-[18px] font-semibold">Launch passport</h3>
      <div ref={ref} className="hero overflow-hidden !rounded-[24px] p-0 text-white">
        <div className="flex flex-col @lg:flex-row">
          <div className="flex-1 p-5 @lg:p-6">
            <div className="text-[13px] text-white/75">Landfall Launch Passport</div>
            <div className="mt-1 text-[18px] font-semibold">{s.setup.productName}</div>
            <div className="mt-4 flex items-center gap-3 text-[44px] font-semibold leading-none tabular-nums">
              <span>{from}</span>
              <span className="text-[24px] text-white/70">→</span>
              <span>{to}</span>
            </div>
            <div className="mt-1 flex justify-between text-[13px] text-white/75">
              <span>{s.setup.homeCountry || 'Home'}</span>
              <span>{s.setup.targetCountry}</span>
            </div>
            <div className="mt-4 text-[13px] text-white/75">Issued {date}</div>
          </div>
          <div className="relative border-t-2 border-dashed border-white/40 p-5 @lg:w-[46%] @lg:border-l-2 @lg:border-t-0 @lg:p-6" style={{ background: 'rgba(255,255,255,0.10)' }}>
            <div className="text-[13px] text-white/75">Verdict</div>
            <div className="mt-1 inline-block"><span className="stamp relative inline-block rounded-[12px] border-2 border-white/80 px-3 py-0.5 text-[28px] font-semibold leading-tight">{WORD[r.verdict]}</span></div>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[14px]">
              <div><dt className="text-white/70">Readiness</dt><dd className="font-semibold tabular-nums">{r.readiness}%</dd></div>
              <div><dt className="text-white/70">Compatibility</dt><dd className="font-semibold tabular-nums">{sc.compatibility}/10</dd></div>
              <div><dt className="text-white/70">Trialability</dt><dd className="font-semibold tabular-nums">{sc.trialability}/10</dd></div>
              <div><dt className="text-white/70">Test budget</dt><dd className="font-semibold tabular-nums">€{t.cost.toLocaleString('en')}</dd></div>
              <div className="col-span-2"><dt className="text-white/70">Position</dt><dd className="font-semibold">{pos?.title ?? '-'}</dd></div>
              <div className="col-span-2"><dt className="text-white/70">Days to signal</dt><dd className="font-semibold tabular-nums">{t.signal || '-'}</dd></div>
            </dl>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2 @sm:flex-row">
        <button
          type="button"
          onClick={async () => toast((await copyText(summary)) ? 'Copied ✓ Passport summary on your clipboard' : 'Copy failed on this browser')}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-5 text-[15px] font-medium text-white hover:bg-accent-hover"
        >
          <Copy size={17} strokeWidth={1.5} /> Copy summary
        </button>
        <button
          type="button"
          onClick={download}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 text-[15px] font-medium text-ink hover:bg-tag"
        >
          <Download size={17} strokeWidth={1.5} /> Download image
        </button>
      </div>
    </section>
  )
}

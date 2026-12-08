import { useState } from 'react'
import type { AppState } from '../state'
import { Card, ModelChip } from './ui'

/** Illustrative store counts (approximate, for illustration only). Last point = after the 2008 closures. */
const POINTS = [
  { label: '2000', stores: 3 },
  { label: '2001', stores: 14 },
  { label: '2002', stores: 30 },
  { label: '2003', stores: 45 },
  { label: '2004', stores: 58 },
  { label: '2005', stores: 69 },
  { label: '2006', stores: 78 },
  { label: '2007', stores: 85 },
  { label: '2008', stores: 87 },
  { label: 'Late 2008', stores: 23 },
]

const HAPPENED = [
  { at: 0, text: 'First store opens in Sydney. US menu, US prices.' },
  { at: 2, text: 'Fast roll-out, about 30 stores.' },
  { at: 5, text: 'Around 70 stores. Locals stay loyal to their café.' },
  { at: 8, text: 'Peak of about 87 stores. Still losing money.' },
  { at: 9, text: 'Over 70% of stores closed (CNBC, Jul 2018).' },
]

const WITH_LF = [
  { at: 0, text: 'Day 1 · Fake-door page with local prices' },
  { at: 1, text: 'Day 3 · Campus pop-up cart, 4 drinks' },
  { at: 2, text: 'Day 7 · Verdict: ADAPT' },
  { at: 3, text: 'Re-position as a flat-white specialist' },
  { at: 5, text: 'Open 3 pilot stores, grow only if they pass' },
]

export function HindsightReplay({ s }: { s: AppState }) {
  const [i, setI] = useState(9)
  if (s.presetId !== 'starbucks-au') return null

  const W = 360
  const H = 150
  const pad = { l: 28, r: 10, t: 12, b: 24 }
  const x = (n: number) => pad.l + (n / (POINTS.length - 1)) * (W - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - v / 100) * (H - pad.t - pad.b)
  const line = POINTS.map((p, n) => `${n ? 'L' : 'M'}${x(n)},${y(p.stores)}`).join(' ')
  const area = `${line} L${x(POINTS.length - 1)},${y(0)} L${x(0)},${y(0)} Z`
  const current = (list: { at: number }[]) => list.reduce((acc, m, n) => (m.at <= i ? n : acc), 0)
  const hNow = current(HAPPENED)
  const lNow = current(WITH_LF)

  return (
    <Card model="Rogers · Hindsight replay">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[18px] font-semibold">What if Starbucks had used LocalFit in 1999?</h3>
        <ModelChip label="Rogers · Compatibility in hindsight" why="Starbucks scaled before testing compatibility with Australian café culture. A cheap Role test in 1999 would have shown the gap before most stores opened." />
      </div>
      <p className="text-[13px] text-muted">Store count, approximate, for illustration. Source of the closure fact: CNBC, Jul 2018.</p>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 block w-full" role="img" aria-label="Starbucks Australia store count by year, illustrative">
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#E8DFDA" />
            <text x={pad.l - 6} y={y(v) + 4} textAnchor="end" fontSize={10} fill="#7A6E6A">{v}</text>
          </g>
        ))}
        <path d={area} fill="rgba(122,31,61,0.12)" />
        <path d={line} fill="none" stroke="#7A1F3D" strokeWidth={2} strokeLinejoin="round" />
        <line x1={x(i)} x2={x(i)} y1={pad.t} y2={y(0)} stroke="#1A1416" strokeDasharray="3 3" strokeOpacity={0.5} />
        <circle cx={x(i)} cy={y(POINTS[i].stores)} r={5} fill="#fff" stroke="#7A1F3D" strokeWidth={2} />
        {[0, 4, 8].map((n) => (
          <text key={n} x={x(n)} y={H - 6} textAnchor="middle" fontSize={10} fill="#7A6E6A">{POINTS[n].label}</text>
        ))}
      </svg>

      <label className="mt-2 block">
        <span className="flex justify-between text-[14px]">
          <span className="text-muted">Scrub the years</span>
          <span className="font-semibold tabular-nums">
            {POINTS[i].label} · about {POINTS[i].stores} stores
          </span>
        </span>
        <input
          type="range"
          min={0}
          max={POINTS.length - 1}
          step={1}
          value={i}
          onChange={(e) => setI(Number(e.target.value))}
          aria-label="Year"
          className="lf-range"
          style={{ ['--fill' as string]: `${(i / (POINTS.length - 1)) * 100}%` }}
        />
      </label>

      <div className="@container mt-2"><div className="grid gap-4 @md:grid-cols-2">
        <div>
          <div className="mb-2 text-[13px] font-medium text-muted">What happened</div>
          <ol className="space-y-2">
            {HAPPENED.map((m, n) => (
              <li key={n} className={`border-l-2 pl-3 text-[14px] transition-colors ${n === hNow ? 'border-red font-medium text-ink' : m.at <= i ? 'border-line text-ink' : 'border-line text-faint'}`}>
                {m.text}
              </li>
            ))}
          </ol>
        </div>
        <div>
          <div className="mb-2 text-[13px] font-medium text-muted">With LocalFit</div>
          <ol className="space-y-2">
            {WITH_LF.map((m, n) => (
              <li key={n} className={`border-l-2 pl-3 text-[14px] transition-colors ${n === lNow ? 'border-accent font-medium text-ink' : m.at <= i ? 'border-line text-ink' : 'border-line text-faint'}`}>
                {m.text}
              </li>
            ))}
          </ol>
        </div>
      </div></div>

      {i === POINTS.length - 1 && (
        <div className="hero fade-in mt-5 p-4">
          <div className="glass-dark rounded-2xl px-4 py-3 text-center text-[15px] font-medium">
            LocalFit verdict in 1999: ADAPT · cost of test ≈ €4k · stores avoided closing: about 60
          </div>
        </div>
      )}
    </Card>
  )
}

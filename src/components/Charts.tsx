import { useEffect, useState } from 'react'

const SERIES = ['#7A1F3D', '#C98A9B', '#D8B48A', '#8A8FA3', '#A85A70']

/** Count up from 0 to the target over `ms` (once per mount). */
export function useCountUp(target: number, ms = 600) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setV(target); return }
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms)
      setV(target * (1 - Math.pow(1 - p, 3)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])
  return v
}

/** Tiny sparkline, no axes. */
export function Sparkline({ points, color = '#7A1F3D', w = 72, h = 26 }: { points: number[]; color?: string; w?: number; h?: number }) {
  const max = Math.max(...points), min = Math.min(...points)
  const sx = (i: number) => 2 + (i / (points.length - 1)) * (w - 4)
  const sy = (v: number) => h - 3 - ((v - min) / (max - min || 1)) * (h - 6)
  const d = points.map((v, i) => `${i ? 'L' : 'M'}${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join(' ')
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden className="shrink-0">
      <path d={d} pathLength={1} className="spark-draw" fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={sx(points.length - 1)} cy={sy(points[points.length - 1])} r={2.5} fill={color} />
    </svg>
  )
}

/** White progress ring for the hero card. */
export function Ring({ value, size = 132 }: { value: number; size?: number }) {
  const r = size / 2 - 9
  const c = 2 * Math.PI * r
  const shown = useCountUp(value)
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Readiness ${value} percent`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={9} />
      <circle
        className="ring-anim ring-in"
        style={{ ['--c' as string]: c }}
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="#fff"
        strokeWidth={9}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value / 100)}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="48%" textAnchor="middle" fill="#fff" fontSize={30} fontWeight={600} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {Math.round(shown)}%
      </text>
      <text x="50%" y="64%" textAnchor="middle" fill="rgba(255,255,255,0.8)" fontSize={12}>
        readiness
      </text>
    </svg>
  )
}

/** Donut of values with the total in the centre. */
export function Donut({ items, centre, sub }: { items: { label: string; value: number }[]; centre: string; sub: string }) {
  const size = 168
  const r = 62
  const c = 2 * Math.PI * r
  const total = items.reduce((a, b) => a + b.value, 0) || 1
  let acc = 0
  return (
    <div className="@container"><div className="flex flex-col items-center gap-4 @[24rem]:flex-row">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Test budget by prototype" className="shrink-0">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E8DFDA" strokeWidth={18} />
        {items.map((it, i) => {
          const len = (it.value / total) * c
          const el = (
            <circle
              key={it.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={SERIES[i % SERIES.length]}
              strokeWidth={18}
              strokeDasharray={`${Math.max(len - 2, 0)} ${c}`}
              className="donut-seg"
              style={{ animationDelay: `${i * 140}ms` }}
              strokeDashoffset={-acc}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          )
          acc += len
          return el
        })}
        <text x="50%" y="49%" textAnchor="middle" fontSize={22} fontWeight={600} fill="#1A1416">{centre}</text>
        <text x="50%" y="62%" textAnchor="middle" fontSize={12} fill="#7A6E6A">{sub}</text>
      </svg>
      <ul className="w-full min-w-0 space-y-1.5 text-[14px] @[24rem]:flex-1">
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: SERIES[i % SERIES.length] }} />
            <span className="min-w-0 flex-1 truncate">{it.label}</span>
            <span className="tabular-nums text-muted">€{it.value.toLocaleString('en')}</span>
          </li>
        ))}
      </ul>
    </div></div>
  )
}

/** Tiny horizontal mini bar for stat tiles. */
export function MiniBar({ value, max = 10, color = '#7A1F3D' }: { value: number; max?: number; color?: string }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-line">
      <div className="bar-in h-full rounded-full" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} />
    </div>
  )
}

/** Odometer: each digit column rolls into place. Non-digits render as-is. */
export function Odometer({ value }: { value: string }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const t = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true)))
    return () => cancelAnimationFrame(t)
  }, [])
  return (
    <span aria-label={value} className="inline-flex tabular-nums">
      {value.split('').map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} aria-hidden className="odo">
            <span className="odo-col" style={{ transform: `translateY(-${on ? Number(ch) : 0}em)`, transitionDelay: `${i * 60}ms` }}>
              {'0123456789'.split('').map((d) => <span key={d}>{d}</span>)}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden>{ch}</span>
        ),
      )}
    </span>
  )
}

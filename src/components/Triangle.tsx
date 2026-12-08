import type { Prototype } from '../types'

const V = { role: [200, 46], look: [46, 296], impl: [354, 296] } as const

export function place(p: Prototype): [number, number] {
  const t = p.role + p.look + p.impl || 1
  const x = (p.role * V.role[0] + p.look * V.look[0] + p.impl * V.impl[0]) / t
  const y = (p.role * V.role[1] + p.look * V.look[1] + p.impl * V.impl[1]) / t
  return [x, y]
}

/** Houde & Hill (1997) "What do prototypes prototype?" triangle, hand-made SVG. */
export function Triangle({ protos, selected, onPick }: { protos: Prototype[]; selected: string[]; onPick: (id: string) => void }) {
  return (
    <svg viewBox="0 0 400 340" className="mx-auto block w-full max-w-[440px]" role="img" aria-label="Houde and Hill triangle">
      <defs>
        <linearGradient id="tri" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ec4899" stopOpacity="0.14" />
          <stop offset="1" stopColor="#ec4899" stopOpacity="0.03" />
        </linearGradient>
      </defs>
      <polygon points={`${V.role} ${V.look} ${V.impl}`} fill="url(#tri)" stroke="#f472b6" strokeOpacity={0.6} strokeWidth={2} />
      <text x={V.role[0]} y={V.role[1] - 22} textAnchor="middle" fontSize={16} fontWeight={700} fill="#fbcfe8">ROLE</text>
      <text x={V.role[0]} y={V.role[1] - 6} textAnchor="middle" fontSize={11.5} fill="#a1a1aa">what it does in their life</text>
      <text x={V.look[0] - 6} y={V.look[1] + 24} textAnchor="start" fontSize={16} fontWeight={700} fill="#fbcfe8">LOOK &amp; FEEL</text>
      <text x={V.look[0] - 6} y={V.look[1] + 39} textAnchor="start" fontSize={11.5} fill="#a1a1aa">taste, design, experience</text>
      <text x={V.impl[0] + 6} y={V.impl[1] + 24} textAnchor="end" fontSize={16} fontWeight={700} fill="#fbcfe8">IMPLEMENTATION</text>
      <text x={V.impl[0] + 6} y={V.impl[1] + 39} textAnchor="end" fontSize={11.5} fill="#a1a1aa">can we run it?</text>
      {protos.map((p, i) => {
        const [x, y] = place(p)
        const on = selected.includes(p.id)
        return (
          <g key={p.id} onClick={() => onPick(p.id)} style={{ cursor: 'pointer' }}>
            <circle cx={x} cy={y} r={22} fill="transparent" />
            <circle
              cx={x}
              cy={y}
              r={15}
              fill={on ? '#f59e0b' : '#18181b'}
              stroke={on ? '#fde68a' : '#a78bfa'}
              strokeWidth={2.5}
              strokeDasharray={on ? undefined : '4 3'}
              style={{ transition: 'all .25s' }}
            />
            <text x={x} y={y + 5} textAnchor="middle" fontSize={14} fontWeight={800} fill={on ? '#09090b' : '#ddd6fe'}>
              {i + 1}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

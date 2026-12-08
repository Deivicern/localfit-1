export function ScoreSlider({
  label,
  value,
  ai,
  aiReason,
  touched,
  onChange,
}: {
  label: string
  value: number
  ai: number
  aiReason: string
  touched: boolean
  onChange: (v: number) => void
}) {
  const pos = (v: number) => `calc(13px + (100% - 26px) * ${v / 10})`
  const gap = Math.abs(value - ai)
  return (
    <div className="py-3">
      <div className="flex items-start justify-between gap-3">
        <span className="text-[16px] text-ink">{label}</span>
        <span className={`shrink-0 text-[16px] font-semibold tabular-nums ${touched ? 'text-ink' : 'text-faint'}`}>
          {touched ? `${value}/10` : 'Not scored'}
        </span>
      </div>
      <div className="relative">
        <span
          className="pointer-events-none absolute top-[9px] z-0 h-[26px] w-[26px] -translate-x-1/2 rounded-full border border-dashed border-muted bg-bg"
          style={{ left: pos(ai) }}
          aria-hidden
        />
        <input
          type="range"
          min={0}
          max={10}
          step={1}
          value={value}
          aria-label={label}
          onChange={(e) => onChange(Number(e.target.value))}
          className="lf-range relative z-10"
          style={{ ['--fill' as string]: `${value * 10}%` }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[14px] text-muted">
        <span>
          AI suggests {ai}. {aiReason}
        </span>
        {(!touched || value !== ai) && (
          <button type="button" onClick={() => onChange(ai)} className="min-h-9 rounded-lg border border-line bg-white px-3 text-[13px] font-medium text-ink">
            Use AI score ({ai})
          </button>
        )}
      </div>
      {touched && gap >= 4 && <p className="mt-2 text-[14px] text-amber">You are far from the AI suggestion. Note why below.</p>}
    </div>
  )
}

import { useState, type ReactNode } from 'react'

export type ModelId = 'frontier' | 'rogers' | 'fourps' | 'houde' | 'genz'

const MODEL_STYLE: Record<ModelId, string> = {
  frontier: 'bg-violet-500/15 text-violet-200 border-violet-400/40',
  rogers: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/40',
  fourps: 'bg-sky-500/15 text-sky-200 border-sky-400/40',
  houde: 'bg-pink-500/15 text-pink-200 border-pink-400/40',
  genz: 'bg-lime-500/15 text-lime-200 border-lime-400/40',
}

/** Visible label naming the course model + tap-to-expand "Why this matters". */
export function ModelChip({ model, label, why }: { model: ModelId; label: string; why?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="inline-flex flex-col items-start gap-1 max-w-full">
      <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] font-semibold tracking-wide ${MODEL_STYLE[model]}`}>
        <span className="truncate">{label}</span>
        {why && (
          <button
            type="button"
            aria-label={`Why ${label} matters`}
            onClick={() => setOpen((o) => !o)}
            className="ml-0.5 grid h-6 w-6 place-items-center rounded-full border border-current/40 text-[12px] font-bold hover:bg-white/10"
          >
            i
          </button>
        )}
      </span>
      {open && why && (
        <span className="rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-[14px] leading-snug text-zinc-300">
          <b className="text-zinc-100">Why this matters: </b>
          {why}
        </span>
      )}
    </span>
  )
}

export function AiDraft({
  children,
  verified,
  onVerify,
  title,
  icon,
  id,
}: {
  children: ReactNode
  verified?: boolean
  onVerify?: (v: boolean) => void
  title?: string
  icon?: string
  id?: string
}) {
  return (
    <div
      id={id}
      className={`rounded-2xl border-2 border-dashed p-4 sm:p-5 transition-colors ${
        verified ? 'border-violet-400/70 bg-violet-500/[0.07]' : 'border-violet-400/45 bg-violet-500/[0.04]'
      }`}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-violet-300">
          <span aria-hidden>🤖</span> AI draft · {verified ? 'verified by a human ✓' : 'prepared with Claude, unverified'}
        </span>
      </div>
      {title && (
        <h3 className="mb-2 flex items-center gap-2 text-lg font-semibold text-zinc-50">
          {icon && <span aria-hidden>{icon}</span>}
          {title}
        </h3>
      )}
      {children}
      {onVerify && (
        <label className="mt-3 flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-violet-400/30 bg-black/30 px-3 py-2 text-[15px] select-none">
          <input
            type="checkbox"
            checked={!!verified}
            onChange={(e) => onVerify(e.target.checked)}
            className="h-6 w-6 accent-violet-400"
          />
          <span className={verified ? 'text-violet-200 font-semibold' : 'text-zinc-300'}>
            {verified ? 'Verified — I checked this' : 'Verify: I checked this is true locally'}
          </span>
        </label>
      )}
    </div>
  )
}

export function HumanCall({ children, title, id, right }: { children: ReactNode; title?: string; id?: string; right?: ReactNode }) {
  return (
    <div id={id} className="rounded-2xl border-2 border-solid border-amber-500/70 bg-amber-500/[0.04] p-4 sm:p-5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-amber-300">
          <span aria-hidden>👤</span> Human call
        </span>
        {right}
      </div>
      {title && <h3 className="mb-2 text-lg font-semibold text-zinc-50">{title}</h3>}
      {children}
    </div>
  )
}

export function Warning({ children, tone = 'warn' }: { children: ReactNode; tone?: 'warn' | 'ok' }) {
  return (
    <div
      role="status"
      className={`flex gap-3 rounded-xl border px-4 py-3 text-[15px] leading-snug ${
        tone === 'ok'
          ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100'
          : 'border-amber-400/50 bg-amber-500/10 text-amber-100'
      }`}
    >
      <span aria-hidden className="text-lg leading-none">{tone === 'ok' ? '✓' : '⚠'}</span>
      <div>{children}</div>
    </div>
  )
}

export function SectionTitle({ kicker, title, sub }: { kicker?: string; title: string; sub?: string }) {
  return (
    <div className="mb-4">
      {kicker && <div className="mb-1 text-[13px] font-semibold uppercase tracking-widest text-amber-400">{kicker}</div>}
      <h2 className="text-2xl font-bold leading-tight text-zinc-50 sm:text-3xl">{title}</h2>
      {sub && <p className="mt-2 text-zinc-400">{sub}</p>}
    </div>
  )
}

export function Btn({
  children,
  onClick,
  variant = 'primary',
  disabled,
  className = '',
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'ghost' | 'ai'
  disabled?: boolean
  className?: string
}) {
  const base = 'min-h-12 rounded-xl px-5 py-3 text-[16px] font-semibold transition active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100'
  const styles = {
    primary: 'bg-gradient-to-r from-amber-500 to-rose-400 text-zinc-950 shadow-lg shadow-amber-500/20',
    ghost: 'border border-white/15 bg-white/5 text-zinc-100 hover:bg-white/10',
    ai: 'border-2 border-dashed border-violet-400/60 bg-violet-500/10 text-violet-100 hover:bg-violet-500/20',
  }
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`${base} ${styles[variant]} ${className}`}>
      {children}
    </button>
  )
}

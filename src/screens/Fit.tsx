import type { ReactNode } from 'react'
import { Eye, FlaskConical, Puzzle, Sparkles, TrendingUp, Wand2 } from 'lucide-react'
import type { AppState, Update } from '../state'
import { judgedCount, scores } from '../state'
import type { AttrKey } from '../types'
import { Card, ModelChip, SectionTitle, Serif } from '../components/ui'
import { ScoreSlider } from '../components/ScoreSlider'
import { Radar } from '../components/Radar'
import { FitBars } from '../components/FitBars'
import { ATTR_LABEL, WEIGHTS, aiCompat, readiness } from '../lib/scoring'

const SECONDARY: { k: Exclude<AttrKey, 'compatibility' | 'trialability'>; q: string; why: string; Icon: typeof Puzzle }[] = [
  { k: 'advantage', q: 'Is it clearly better than what locals use now?', why: 'Rogers: people adopt faster when the new option is clearly better than what they already use.', Icon: TrendingUp },
  { k: 'complexity', q: 'Is it simple to understand and use? (10 is very simple)', why: 'Rogers: complex products spread slowly. Here a high score means low complexity.', Icon: Sparkles },
  { k: 'observability', q: 'Can others easily see people using it?', why: 'Rogers: when others can see a product in use, word of mouth spreads faster, good or bad.', Icon: Eye },
]

export function Fit({ s, update }: { s: AppState; update: Update }) {
  if (!s.kit) return null
  const kit = s.kit
  const sc = scores(s)
  const ai: Record<AttrKey, number> = {
    compatibility: aiCompat(kit),
    trialability: kit.suggestions.trialability.score,
    advantage: kit.suggestions.advantage.score,
    complexity: kit.suggestions.complexity.score,
    observability: kit.suggestions.observability.score,
  }
  const setAttr = (k: Exclude<AttrKey, 'compatibility'>, v: number) =>
    update((st) => ({ ...st, attrs: { ...st.attrs, [k]: v }, touched: { ...st.touched, [k]: true } }))
  const setSub = (id: string, v: number) =>
    update((st) => ({ ...st, subs: { ...st.subs, [id]: v }, touched: { ...st.touched, compatibility: true } }))
  const note = (k: AttrKey) => (
    <label className="mt-2 block">
      <span className="mb-1.5 block text-[14px] text-muted">Why I scored this</span>
      <input
        value={s.notes[k]}
        placeholder="For example: checked 3 local cafés, flat white A$2.80"
        onChange={(e) => update((st) => ({ ...st, notes: { ...st.notes, [k]: e.target.value } }))}
        className="min-h-12 w-full rounded-xl border border-line bg-white px-3 py-2 text-[16px] outline-none placeholder:text-faint focus:border-accent"
      />
    </label>
  )
  const r = readiness(sc)
  const judged = judgedCount(s)
  const fastTrack = () =>
    update((st) => ({
      ...st,
      aiStart: true,
      subs: Object.fromEntries(kit.compatSubs.map((c) => [c.id, c.ai.score])),
      attrs: { trialability: ai.trialability, advantage: ai.advantage, complexity: ai.complexity, observability: ai.observability },
      touched: { ...st.touched, advantage: true, complexity: true, observability: true },
    }))

  const status = (k: AttrKey) =>
    !s.touched[k] ? { t: 'Not scored', c: 'bg-tag text-muted' } : Math.abs(sc[k] - ai[k]) >= 4 ? { t: 'Far from AI', c: 'bg-warnbg text-amber' } : { t: 'Scored', c: 'bg-accent-soft text-accent' }
  const attrCard = (k: AttrKey, Icon: typeof Puzzle, chip: ReactNode, body: ReactNode, opts: { id?: string; model: string; className?: string }) => {
    const st = status(k)
    return (
      <div id={opts.id} data-model={opts.model} className={`card flex flex-col !border-accent/25 p-5 ${opts.className ?? ''}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="chip"><Icon size={18} strokeWidth={1.5} /></span>
            <div className="min-w-0">
              <h3 className="text-[16px] font-semibold leading-tight">{ATTR_LABEL[k]}</h3>
              <span className="text-[12px] font-medium text-accent">Your call</span>
            </div>
          </div>
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${st.c}`}>{st.t}</span>
        </div>
        <div className="mt-2">{chip}</div>
        <div className="flex-1">{body}</div>
        <dl className="mt-4 grid grid-cols-3 gap-2 rounded-[12px] bg-tag/70 p-3 text-center">
          {[
            ['You', s.touched[k] ? `${sc[k]}` : '-'],
            ['AI', `${ai[k]}`],
            ['Weight', `${Math.round(WEIGHTS[k] * 100)}%`],
          ].map(([a, b]) => (
            <div key={a}>
              <dd className="text-[18px] font-semibold leading-tight tabular-nums">{b}</dd>
              <dt className="text-[11px] text-muted">{a}</dt>
            </div>
          ))}
        </dl>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <SectionTitle
        title={<>Will locals <Serif>adopt</Serif> it? You decide.</>}
        sub="The dashed circle on each slider is the AI suggestion. You set the real score. Score all five Rogers attributes to unlock the verdict."
      />

      {judged < 5 && !s.aiStart && (
        <div data-model="Jagged frontier · fast track, human still decides" className="glass flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14px] text-ink">In a hurry? Start from the AI values. You still set Compatibility and Trialability yourself.</p>
          <button type="button" onClick={fastTrack} className="glass-pill inline-flex min-h-11 shrink-0 items-center justify-center gap-2 px-4 text-[14px] font-medium text-ink">
            <Wand2 size={18} strokeWidth={1.5} className="text-accent" /> Use AI suggestions as a starting point
          </button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
        <Card id="fitbars" className="lg:col-span-8" model="Rogers · 5 attributes">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-[18px] font-semibold">Fit by attribute</h3>
              <p className="text-[13px] text-muted">Your scores out of 10 · {judged} of 5 scored · readiness {r.readiness}/100</p>
            </div>
            <span className="flex items-center gap-1.5 text-[12px] text-muted"><span className="h-3 w-0.5 bg-ink" /> AI suggestion</span>
          </div>
          <FitBars human={sc} ai={ai} touched={s.touched} />
        </Card>
        <Card id="radar" className="lg:col-span-4" model="Rogers · Radar">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[18px] font-semibold">Adoption radar</h3>
            <ModelChip label="Rogers" why="Rogers’ diffusion of innovations: five attributes predict how fast a new product spreads. The larger the filled shape, the faster locals are likely to adopt." />
          </div>
          <Radar human={sc} ai={ai} />
          <div className="mt-1 flex flex-wrap justify-center gap-5 text-[13px] text-muted">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-5 rounded-sm border-2 border-accent bg-accent/15" /> Your scores</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-5 rounded-sm border border-dashed border-faint" /> AI suggestion</span>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
            <div>
              <div className="text-[13px] text-muted">Readiness so far</div>
              <div className="text-[28px] font-semibold leading-tight tabular-nums">{r.readiness}<span className="text-[15px] text-muted">/100</span></div>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${judged < 5 ? 'bg-tag text-muted' : 'bg-accent text-white'}`}>{judged < 5 ? `Verdict locked · ${judged}/5` : 'Verdict unlocked'}</span>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
        {attrCard(
          'compatibility',
          Puzzle,
          <ModelChip label="Rogers · Compatibility · 35%" why="Compatibility is the fit with local habits, values and price expectations. Starbucks failed here in Australia. It has the biggest weight in the readiness score." />,
          <>
            <p className="mt-2 text-[14px] text-muted">The average of four questions: {sc.compatibility}/10.</p>
            <div className="divide-y divide-line">
              {kit.compatSubs.map((c) => (
                <ScoreSlider key={c.id} label={c.question} value={s.subs[c.id] ?? 5} ai={c.ai.score} aiReason={c.ai.reason} touched={s.touched.compatibility} onChange={(v) => setSub(c.id, v)} />
              ))}
            </div>
            {note('compatibility')}
          </>,
          { id: 'compat', model: 'Rogers · Compatibility (human call)', className: 'lg:col-span-7' },
        )}
        {attrCard(
          'trialability',
          FlaskConical,
          <ModelChip label="Rogers · Trialability · 25%" why="If locals can try it cheaply (a sample, a pop-up, one cup), they adopt faster, and the company learns faster." />,
          <>
            <ScoreSlider label="How cheaply can locals try it before committing?" value={s.attrs.trialability} ai={kit.suggestions.trialability.score} aiReason={kit.suggestions.trialability.reason} touched={s.touched.trialability} onChange={(v) => setAttr('trialability', v)} />
            {note('trialability')}
          </>,
          { id: 'trial', model: 'Rogers · Trialability (human call)', className: 'lg:col-span-5' },
        )}
        {SECONDARY.map(({ k, q, why, Icon }) =>
          <div key={k} className="lg:col-span-4">
            {attrCard(
              k,
              Icon,
              <ModelChip label={`Rogers · ${ATTR_LABEL[k]} · 13%`} why={why} />,
              <ScoreSlider label={q} value={s.attrs[k]} ai={kit.suggestions[k].score} aiReason={kit.suggestions[k].reason} touched={s.touched[k]} onChange={(v) => setAttr(k, v)} />,
              { model: `Rogers · ${ATTR_LABEL[k]} (human call)`, className: 'h-full' },
            )}
          </div>
        )}
      </div>
    </div>
  )
}

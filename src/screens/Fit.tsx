import type { AppState, Update } from '../state'
import { judgedCount, scores } from '../state'
import type { AttrKey } from '../types'
import { HumanCall, ModelChip, SectionTitle } from '../components/ui'
import { ScoreSlider } from '../components/ScoreSlider'
import { Radar } from '../components/Radar'
import { ATTR_LABEL, aiCompat, readiness } from '../lib/scoring'

const SECONDARY: { k: Exclude<AttrKey, 'compatibility' | 'trialability'>; q: string }[] = [
  { k: 'advantage', q: 'Is it clearly better than what locals use now?' },
  { k: 'complexity', q: 'Is it simple to understand and use? (10 = very simple)' },
  { k: 'observability', q: 'Can others easily see people using it?' },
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
      <span className="mb-1 block text-[14px] font-medium text-amber-200/90">Why I scored this</span>
      <input
        value={s.notes[k]}
        placeholder="e.g. Checked 3 local cafés: flat white A$2.80"
        onChange={(e) => update((st) => ({ ...st, notes: { ...st.notes, [k]: e.target.value } }))}
        className="min-h-12 w-full rounded-xl border border-white/15 bg-zinc-950 px-3 py-2 text-[16px] outline-none placeholder:text-zinc-600 focus:border-amber-400"
      />
    </label>
  )
  const r = readiness(sc)
  const judged = judgedCount(s)

  return (
    <div className="space-y-5">
      <SectionTitle
        kicker="Step 3 · Humans judge the fit"
        title="Will locals adopt it? You decide."
        sub="AI suggests a score (violet ghost ring). You set the real score. Judge all 5 Rogers attributes to unlock the verdict."
      />
      <div className="flex flex-wrap gap-2">
        <ModelChip model="rogers" label="Rogers · Diffusion of innovations" why="Rogers: products spread faster when they fit local habits (compatibility) and are cheap to try (trialability)." />
        <ModelChip model="frontier" label="Jagged frontier · Human side" why="Judging fit needs local context and values — the part of the frontier where humans beat AI." />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_400px]">
        <div className="space-y-5">
          <HumanCall
            id="compat"
            title={`Compatibility · ${sc.compatibility}/10`}
            right={<ModelChip model="rogers" label="Rogers · Compatibility · 35%" why="Fit with local habits, values and price expectations — the attribute Starbucks failed in Australia." />}
          >
            <p className="mb-2 text-[15px] text-zinc-400">Average of 4 sub-questions:</p>
            <div className="divide-y divide-white/10">
              {kit.compatSubs.map((c) => (
                <ScoreSlider
                  key={c.id}
                  label={c.question}
                  value={s.subs[c.id] ?? 5}
                  ai={c.ai.score}
                  aiReason={c.ai.reason}
                  touched={s.touched.compatibility}
                  onChange={(v) => setSub(c.id, v)}
                />
              ))}
            </div>
            {note('compatibility')}
          </HumanCall>

          <HumanCall
            id="trial"
            title="Trialability"
            right={<ModelChip model="rogers" label="Rogers · Trialability · 25%" why="If locals can try it cheaply (sample, pop-up, one cup), they adopt faster — and you learn faster." />}
          >
            <ScoreSlider
              label="How cheaply can locals try it before committing?"
              value={s.attrs.trialability}
              ai={kit.suggestions.trialability.score}
              aiReason={kit.suggestions.trialability.reason}
              touched={s.touched.trialability}
              onChange={(v) => setAttr('trialability', v)}
            />
            {note('trialability')}
          </HumanCall>

          <HumanCall title="Other Rogers attributes" right={<ModelChip model="rogers" label="Rogers · secondary · 40%" why="Relative advantage, complexity and observability complete Rogers' five attributes." />}>
            <div className="divide-y divide-white/10">
              {SECONDARY.map(({ k, q }) => (
                <div key={k}>
                  <div className="pt-2 text-[13px] font-semibold uppercase tracking-wide text-emerald-300/90">Rogers · {ATTR_LABEL[k]}</div>
                  <ScoreSlider
                    small
                    label={q}
                    value={s.attrs[k]}
                    ai={kit.suggestions[k].score}
                    aiReason={kit.suggestions[k].reason}
                    touched={s.touched[k]}
                    onChange={(v) => setAttr(k, v)}
                  />
                </div>
              ))}
            </div>
          </HumanCall>
        </div>

        <div className="lg:sticky lg:top-36 lg:self-start">
          <div id="radar" className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold">Adoption radar</h3>
              <ModelChip model="rogers" label="Rogers · 5 attributes" why="The bigger the orange shape, the faster locals are likely to adopt." />
            </div>
            <Radar human={sc} ai={ai} />
            <div className="mt-1 flex flex-wrap justify-center gap-4 text-[13px]">
              <span className="flex items-center gap-1.5 text-amber-300"><span className="h-3 w-5 rounded-sm bg-amber-500/60" /> Your call</span>
              <span className="flex items-center gap-1.5 text-violet-300"><span className="h-3 w-5 rounded-sm border-2 border-dashed border-violet-400" /> AI suggestion</span>
            </div>
            <div className="mt-3 rounded-xl bg-black/40 p-3 text-center">
              <div className="text-[13px] uppercase tracking-wider text-zinc-400">Live readiness</div>
              <div className="text-3xl font-extrabold tabular-nums">{r.readiness}<span className="text-lg text-zinc-500">/100</span></div>
              <div className="text-[14px] text-zinc-400">{judged}/5 attributes judged {judged < 5 ? '· verdict locked 🔒' : '· verdict unlocked ✓'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

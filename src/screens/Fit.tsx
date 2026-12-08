import type { AppState, Update } from '../state'
import { judgedCount, scores } from '../state'
import type { AttrKey } from '../types'
import { Card, HumanCall, ModelChip, SectionTitle, Serif } from '../components/ui'
import { ScoreSlider } from '../components/ScoreSlider'
import { Radar } from '../components/Radar'
import { FitBars } from '../components/FitBars'
import { ATTR_LABEL, aiCompat, readiness } from '../lib/scoring'

const SECONDARY: { k: Exclude<AttrKey, 'compatibility' | 'trialability'>; q: string; why: string }[] = [
  { k: 'advantage', q: 'Is it clearly better than what locals use now?', why: 'Rogers: people adopt faster when the new option is clearly better than what they already use.' },
  { k: 'complexity', q: 'Is it simple to understand and use? (10 is very simple)', why: 'Rogers: complex products spread slowly. Here a high score means low complexity.' },
  { k: 'observability', q: 'Can others easily see people using it?', why: 'Rogers: when others can see a product in use, word of mouth spreads faster, good or bad.' },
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

  return (
    <div className="space-y-6">
      <SectionTitle
        title={<>Will locals <Serif>adopt</Serif> it? You decide.</>}
        sub="The dashed circle on each slider is the AI suggestion. You set the real score. Score all five Rogers attributes to unlock the verdict."
      />

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
      <div className="space-y-4 lg:col-span-7 lg:space-y-6">
      <Card id="fitbars" model="Rogers · 5 attributes">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[18px] font-semibold">Fit by attribute</h3>
          <span className="flex items-center gap-1.5 text-[12px] text-muted"><span className="h-3 w-0.5 bg-ink" /> AI suggestion</span>
        </div>
        <FitBars human={sc} ai={ai} touched={s.touched} />
      </Card>
      <HumanCall id="compat" model="Rogers · Compatibility (human call)" title={`Compatibility: ${sc.compatibility}/10`} right={<ModelChip label="Rogers · Compatibility · 35%" why="Compatibility is the fit with local habits, values and price expectations. Starbucks failed here in Australia. It has the biggest weight in the readiness score." />}>
        <p className="text-[15px] text-muted">The average of four questions.</p>
        <div className="divide-y divide-line">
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

      <HumanCall id="trial" model="Rogers · Trialability (human call)" title="Trialability" right={<ModelChip label="Rogers · Trialability · 25%" why="If locals can try it cheaply (a sample, a pop-up, one cup), they adopt faster, and the company learns faster." />}>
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

      <HumanCall model="Rogers · Secondary attributes" title="Other Rogers attributes" right={<span className="text-[13px] text-muted">40% together</span>}>
        <div className="divide-y divide-line">
          {SECONDARY.map(({ k, q, why }) => (
            <div key={k} className="pt-3">
              <ModelChip label={`Rogers · ${ATTR_LABEL[k]}`} why={why} />
              <ScoreSlider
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
      <div className="lg:col-span-5">
        <div className="space-y-4 lg:sticky lg:top-20">
      <Card id="radar" model="Rogers · Radar">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[18px] font-semibold">Adoption radar</h3>
          <ModelChip label="Rogers · 5 attributes" why="Rogers’ diffusion of innovations: five attributes predict how fast a new product spreads. The larger the green shape, the faster locals are likely to adopt." />
        </div>
        <Radar human={sc} ai={ai} />
        <div className="mt-1 flex flex-wrap justify-center gap-5 text-[13px] text-muted">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-5 rounded-sm border-2 border-accent bg-accent/15" /> Your scores</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-5 rounded-sm border border-dashed border-faint" /> AI suggestion</span>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
          <div>
            <div className="text-[14px] text-muted">Readiness so far</div>
            <div className="text-[24px] font-semibold tabular-nums">{r.readiness}/100</div>
          </div>
          <div className="text-right text-[14px] text-muted">
            {judged} of 5 scored
            <br />
            {judged < 5 ? 'Verdict locked' : 'Verdict unlocked'}
          </div>
        </div>
      </Card>

        </div>
      </div>
      </div>
    </div>
  )
}

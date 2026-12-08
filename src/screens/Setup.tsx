import type { AppState, Update } from '../state'
import { PRESETS } from '../data/presets'
import type { SetupData } from '../types'
import { Btn, Card, ModelChip } from '../components/ui'

const FIELDS: { key: keyof SetupData; label: string; placeholder: string; long?: boolean }[] = [
  { key: 'productName', label: 'Product or brand', placeholder: 'Starbucks' },
  { key: 'description', label: 'Short description', placeholder: 'What it is and how it sells at home', long: true },
  { key: 'homeCountry', label: 'Home country', placeholder: 'United States' },
  { key: 'targetCountry', label: 'Target country', placeholder: 'Australia' },
  { key: 'homePrice', label: 'Home price', placeholder: '$3.50' },
  { key: 'category', label: 'Category', placeholder: 'Coffee and café' },
]

const inputCls =
  'w-full rounded-xl border border-line bg-white px-4 py-3 text-[16px] text-ink outline-none placeholder:text-faint focus:border-accent'

export function Setup({ s, update, onNext }: { s: AppState; update: Update; onNext: () => void }) {
  const ready = !!(s.setup.productName.trim() && s.setup.targetCountry.trim())
  const load = (id: string) => {
    const p = PRESETS.find((x) => x.id === id)!
    update((st) => ({ ...st, setup: { ...p.setup }, presetId: p.id }))
  }
  const [main, ...others] = PRESETS
  return (
    <div className="space-y-8">
      <section className="pt-2">
        <h1 className="text-[32px] font-semibold leading-[1.1] text-ink sm:text-[40px]">Test the market before you open the stores.</h1>
        <p className="mt-4 text-[17px] text-muted">
          For expansion managers entering a new country. Check whether your product fits local habits, cheaply, before a full launch.
        </p>
      </section>

      <Card>
        <div className="text-[56px] font-semibold leading-none text-accent">70%</div>
        <p className="mt-3 text-[17px] text-ink">of Starbucks’ Australian stores closed in 2008, eight years after entry.</p>
        <p className="mt-2 text-[15px] text-muted">
          Australians already had a strong café culture and found the coffee too sweet and too expensive. Nobody tested the fit before the full launch.
        </p>
        <p className="mt-3 text-[13px] text-faint">CNBC, July 2018</p>
      </Card>

      <section className="space-y-3">
        <h2 className="text-[18px] font-semibold">How LocalFit works</h2>
        <ol className="space-y-2 text-[16px] text-ink">
          <li><span className="text-muted">1.</span> AI drafts the local research. You verify it.</li>
          <li><span className="text-muted">2.</span> You score the fit on Rogers’ five adoption attributes.</li>
          <li><span className="text-muted">3.</span> You pick a new local position and cheap prototypes to test it.</li>
          <li><span className="text-muted">4.</span> You get a Go, Adapt or Don’t go yet verdict and a test plan.</li>
        </ol>
        <div className="flex flex-wrap gap-2 pt-1">
          <ModelChip label="Jagged frontier" why="AI is fast at desk research but uneven at judging local fit. LocalFit lets AI draft and makes the human decide." />
          <ModelChip label="Rogers · Diffusion" why="Rogers: products spread when they fit local habits (compatibility) and are cheap to try (trialability)." />
          <ModelChip label="4Ps · Position" why="Tidd and Bessant: innovation can change the product, process, position or paradigm. Entering a new country is often a position problem." />
          <ModelChip label="Houde & Hill · Prototypes" why="A prototype tests the role in the customer’s life, the look and feel, or the implementation. Test the role first." />
          <ModelChip label="Gen Z signal" why="Young customers try a new brand first and post a verdict within days, long before company reports notice." />
        </div>
      </section>

      <section className="space-y-3">
        <Btn onClick={() => load(main.id)} className="w-full" variant={s.presetId === main.id ? 'ghost' : 'primary'}>
          {s.presetId === main.id ? 'Starbucks Australia case loaded' : 'Try the Starbucks Australia case'}
        </Btn>
        {others.length > 0 && (
          <div className="grid gap-2 sm:grid-cols-2">
            {others.map((p) => (
              <Btn key={p.id} variant="ghost" onClick={() => load(p.id)} className={s.presetId === p.id ? 'border-accent text-accent' : ''}>
                {p.label}
              </Btn>
            ))}
          </div>
        )}
        <p className="text-[14px] text-muted">Or describe your own product below.</p>
      </section>

      <section className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map((f) => (
            <label key={f.key} className={`block ${f.long ? 'sm:col-span-2' : ''}`}>
              <span className="mb-1.5 block text-[15px] font-medium text-ink">{f.label}</span>
              {f.long ? (
                <textarea
                  rows={3}
                  value={s.setup[f.key]}
                  placeholder={f.placeholder}
                  onChange={(e) => update((st) => ({ ...st, setup: { ...st.setup, [f.key]: e.target.value } }))}
                  className={inputCls}
                />
              ) : (
                <input
                  value={s.setup[f.key]}
                  placeholder={f.placeholder}
                  onChange={(e) => update((st) => ({ ...st, setup: { ...st.setup, [f.key]: e.target.value } }))}
                  className={`min-h-12 ${inputCls}`}
                />
              )}
            </label>
          ))}
        </div>
        <div>
          <Btn onClick={onNext} disabled={!ready} className="w-full">
            Continue
          </Btn>
          {!ready && <p className="mt-2 text-[14px] text-muted">Add a product and target country.</p>}
        </div>
      </section>
    </div>
  )
}

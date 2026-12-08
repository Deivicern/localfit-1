import type { AppState } from '../state'
import { scores } from '../state'
import { dominant } from './scoring'

export interface Warn {
  id: string
  model: string
  text: string
}

/** Pattern 3: the model as a warning. Each model notices what typically goes wrong. */
export function warnings(s: AppState): Warn[] {
  const out: Warn[] = []
  if (!s.kit) return out
  const compatIds = s.kit.research.filter((r) => r.informs === 'compatibility').map((r) => r.id)
  const verifiedCompat = compatIds.filter((i) => s.verified[i]).length
  if (verifiedCompat === 0) {
    out.push({
      id: 'frontier',
      model: 'Jagged frontier',
      text: "Compatibility is unchecked. You have not verified any local-habit research yet. AI drafts need a human check before you score the fit.",
    })
  }
  if (s.aiStart && (!s.touched.compatibility || !s.touched.trialability)) {
    out.push({
      id: 'aistart',
      model: 'Jagged frontier',
      text: 'These are AI starting values. Adjust at least Compatibility and Trialability yourself before trusting the verdict.',
    })
  }
  const sc = scores(s)
  if (s.touched.trialability && sc.trialability < 4) {
    out.push({
      id: 'trial',
      model: 'Rogers · Trialability',
      text: "Trialability is low. Locals can't try this cheaply, so adoption will be slow. Run a pop-up or sample test first.",
    })
  }
  if (s.touched.compatibility && sc.compatibility < 4) {
    out.push({
      id: 'compat',
      model: 'Rogers · Compatibility',
      text: `Compatibility is ${sc.compatibility}/10. The product clashes with local habits, so the verdict is capped at Adapt until you re-position it.`,
    })
  }
  const pos = s.kit.positions.find((p) => p.id === s.positionId)
  if (!pos || pos.home) {
    out.push({
      id: 'position',
      model: '4Ps · Position',
      text: "You're re-using the home-country position. Position innovation is missing. Pick a local position below.",
    })
  }
  const sel = s.kit.prototypes.filter((p) => s.selected.includes(p.id))
  if (sel.length === 0) {
    out.push({ id: 'noproto', model: 'Houde & Hill', text: 'No prototype is selected, so the full launch would be the first test. Pick at least one cheap test.' })
  } else if (sel.every((p) => dominant(p) === 'impl')) {
    out.push({
      id: 'implonly',
      model: 'Houde & Hill · Role',
      text: 'All your prototypes test Implementation only. Test Role first: does it fit the customer\'s life at all?',
    })
  } else if (!sel.some((p) => dominant(p) === 'role')) {
    out.push({
      id: 'norole',
      model: 'Houde & Hill · Role',
      text: 'None of your prototypes mainly tests Role. Add one that checks whether locals want it in their routine.',
    })
  }
  return out
}

export const WARN_STEP: Record<string, number[]> = {
  frontier: [1, 2],
  aistart: [2],
  trial: [2, 4],
  compat: [2, 3, 4],
  position: [3, 4],
  noproto: [3, 4],
  implonly: [3, 4],
  norole: [3, 4],
}

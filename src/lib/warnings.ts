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
      text: "Compatibility unchecked: you haven't verified any local-habit research. AI drafts need human judgement before you score fit.",
    })
  }
  const sc = scores(s)
  if (s.touched.trialability && sc.trialability < 4) {
    out.push({
      id: 'trial',
      model: 'Rogers · Trialability',
      text: "Low trialability: locals can't try this cheaply. Rogers says adoption will be slow, so run a pop-up or sample test first.",
    })
  }
  if (s.touched.compatibility && sc.compatibility < 4) {
    out.push({
      id: 'compat',
      model: 'Rogers · Compatibility',
      text: `Compatibility is ${sc.compatibility}/10: the product clashes with local habits. The verdict is capped at ADAPT until you re-position it.`,
    })
  }
  const pos = s.kit.positions.find((p) => p.id === s.positionId)
  if (!pos || pos.home) {
    out.push({
      id: 'position',
      model: '4Ps · Position innovation',
      text: "You're re-using the home-country position. Position innovation (4Ps) is missing — pick a local position.",
    })
  }
  const sel = s.kit.prototypes.filter((p) => s.selected.includes(p.id))
  if (sel.length === 0) {
    out.push({ id: 'noproto', model: 'Houde & Hill', text: 'No prototype selected: you would test at full scale. Pick at least one cheap test.' })
  } else if (sel.every((p) => dominant(p) === 'impl')) {
    out.push({
      id: 'implonly',
      model: 'Houde & Hill · Role',
      text: 'All your prototypes test Implementation only. Houde & Hill: test Role first — does it fit the customer\'s life at all?',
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
  trial: [2, 4],
  compat: [2, 3, 4],
  position: [3, 4],
  noproto: [3, 4],
  implonly: [3, 4],
  norole: [3, 4],
}

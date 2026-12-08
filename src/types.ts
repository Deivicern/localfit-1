export type AttrKey = 'compatibility' | 'trialability' | 'advantage' | 'complexity' | 'observability'

export const ATTRS: AttrKey[] = ['compatibility', 'trialability', 'advantage', 'complexity', 'observability']

export interface SetupData {
  productName: string
  description: string
  homeCountry: string
  targetCountry: string
  homePrice: string
  category: string
  /** Set when the product came from a barcode scan (Open Food Facts) */
  family?: import('./lib/off').Family
  soldIn?: string[]
  barcode?: string
}

export interface ResearchCard {
  id: string
  title: string
  icon: string
  text: string
  /** Which Rogers attribute this research informs */
  informs: AttrKey
}

export interface Suggestion {
  score: number
  reason: string
}

export interface CompatSub {
  id: string
  question: string
  ai: Suggestion
}

export interface Position {
  id: string
  title: string
  pitch: string
  fixesGap: string
  /** true = the position copied from the home country (no position innovation) */
  home?: boolean
}

export interface Prototype {
  id: string
  name: string
  description: string
  /** Houde & Hill weights (sum ≈ 1) */
  role: number
  look: number
  impl: number
  costEur: number
  days: number
  testWith: string
  metric: string
  kill: string
  genZDays: number
}

export interface Persona {
  name: string
  age: number
  city: string
  platform: 'TikTok' | 'Instagram' | 'X' | 'BeReal'
  post: string
  emoji: string
  sentiment: number // -2..2
}

export interface Kit {
  research: ResearchCard[]
  compatSubs: CompatSub[]
  suggestions: Record<Exclude<AttrKey, 'compatibility'>, Suggestion>
  positions: Position[]
  prototypes: Prototype[]
  personas: Persona[]
  risks: Record<AttrKey, string>
  hindsight?: string
}

export interface Preset {
  id: string
  label: string
  setup: SetupData
  kit: Kit
}

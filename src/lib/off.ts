/** Open Food Facts lookup: free, keyless, CORS-enabled. https://world.openfoodfacts.org */
export type Family = 'snacks' | 'drinks' | 'dairy' | 'care' | 'coffee' | 'other'

export interface Product {
  code: string
  name: string
  brand: string
  quantity: string
  image: string
  categoryTags: string[]
  countries: string[]
  family: Family
  category: string
}

const cache = new Map<string, Product | null>()

const titleCase = (x: string) => x.replace(/[-_]/g, ' ').replace(/\b\p{L}/gu, (c) => c.toUpperCase())

/** Countries from tags like "en:united-kingdom"; drops non-English tags that are not slugs. */
export function countryNames(tags: string[]): string[] {
  const out = new Set<string>()
  for (const t of tags) {
    const [lang, slug] = t.includes(':') ? t.split(':') : ['en', t]
    if (lang !== 'en' || !/^[a-z-]+$/.test(slug)) continue
    out.add(slug === 'united-states' ? 'USA' : slug === 'united-kingdom' ? 'UK' : titleCase(slug))
  }
  return [...out]
}

export function familyOf(tags: string[]): Family {
  const t = tags.join(' ')
  if (/coffee|espresso/.test(t)) return 'coffee'
  if (/beverage|drink|soda|juice|water|tea/.test(t)) return 'drinks'
  if (/dair|milk|yogurt|yoghurt|cheese|butter|cream/.test(t)) return 'dairy'
  if (/snack|chip|crisp|sweet|chocolate|candy|confection|biscuit|cookie|spread|dessert|cake/.test(t)) return 'snacks'
  if (/cosmetic|shampoo|soap|hygiene|toothpaste|beauty|care/.test(t)) return 'care'
  return 'other'
}

const FAMILY_LABEL: Record<Family, string> = {
  snacks: 'Snacks and sweets',
  drinks: 'Drinks',
  dairy: 'Dairy',
  care: 'Personal care',
  coffee: 'Coffee and café',
  other: 'Packaged goods',
}

export function readableCategory(tags: string[], family: Family): string {
  const en = tags.filter((t) => t.startsWith('en:')).map((t) => titleCase(t.slice(3)))
  const last = en[en.length - 1]
  return last ? `${FAMILY_LABEL[family]} · ${last}` : FAMILY_LABEL[family]
}

export async function lookup(code: string): Promise<Product | null> {
  const c = code.replace(/\D/g, '')
  if (cache.has(c)) return cache.get(c)!
  const ctrl = new AbortController()
  const timer = window.setTimeout(() => ctrl.abort(), 6000)
  try {
    const r = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=product_name,brands,categories_tags,countries_tags,image_front_small_url,quantity,origins,manufacturing_places`,
      { signal: ctrl.signal },
    )
    const j = await r.json()
    if (j.status !== 1 || !j.product?.product_name) {
      cache.set(c, null)
      return null
    }
    const p = j.product
    const tags: string[] = p.categories_tags ?? []
    const family = familyOf(tags)
    const prod: Product = {
      code: c,
      name: p.product_name,
      brand: (p.brands ?? '').split(',').map((x: string) => x.trim()).filter(Boolean).pop() ?? '',
      quantity: p.quantity ?? '',
      image: p.image_front_small_url ?? '',
      categoryTags: tags,
      countries: countryNames(p.countries_tags ?? []),
      family,
      category: readableCategory(tags, family),
    }
    cache.set(c, prod)
    return prod
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

/** Known brand homes, so the home country is right for the demo samples. */
const BRAND_HOME: Record<string, string> = {
  nutella: 'Italy', ferrero: 'Italy', 'coca-cola': 'USA', pringles: 'USA', kinder: 'Italy', nestlé: 'Switzerland', nestle: 'Switzerland',
  danone: 'France', milka: 'Germany', haribo: 'Germany', lindt: 'Switzerland', heinz: 'USA', kellogg: 'USA', 'red bull': 'Austria', oreo: 'USA',
}
export function homeOf(p: Product): string {
  const b = `${p.brand} ${p.name}`.toLowerCase()
  for (const [k, v] of Object.entries(BRAND_HOME)) if (b.includes(k)) return v
  return p.countries[0] ?? ''
}

export const QUICK_TARGETS = ['Lithuania', 'Germany', 'Japan', 'USA', 'UK', 'Australia', 'Brazil', 'India']
export const ALL_COUNTRIES = [
  ...QUICK_TARGETS, 'Austria', 'Belgium', 'Canada', 'China', 'Czechia', 'Denmark', 'Estonia', 'Finland', 'France', 'Greece', 'Indonesia', 'Ireland', 'Italy',
  'Latvia', 'Mexico', 'Netherlands', 'Nigeria', 'Norway', 'Poland', 'Portugal', 'Saudi Arabia', 'South Africa', 'South Korea', 'Spain', 'Sweden',
  'Switzerland', 'Thailand', 'Turkey', 'UAE', 'Vietnam',
]

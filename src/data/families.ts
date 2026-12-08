import type { Family } from '../lib/off'

export type Culture = 'baltic' | 'central' | 'east-asia' | 'anglo' | 'latam' | 'south-asia' | 'south-eu' | 'other'

export function cultureOf(country: string): Culture {
  const c = country.trim().toLowerCase()
  if (/lithuania|latvia|estonia|finland|poland/.test(c)) return 'baltic'
  if (/germany|austria|switzerland|czech|netherlands|denmark|sweden|norway|belgium/.test(c)) return 'central'
  if (/japan|korea|china|taiwan|vietnam|thailand/.test(c)) return 'east-asia'
  if (/usa|united states|uk|united kingdom|australia|canada|ireland|new zealand/.test(c)) return 'anglo'
  if (/brazil|mexico|argentina|chile|colombia/.test(c)) return 'latam'
  if (/india|pakistan|bangladesh|sri lanka/.test(c)) return 'south-asia'
  if (/italy|spain|portugal|greece|france/.test(c)) return 'south-eu'
  return 'other'
}

/** Rule-based habit snippets per category family. Shown as AI draft · unverified. */
export const HABIT: Record<Family, string> = {
  snacks: 'Snacks are bought on impulse at the checkout, petrol stations and kiosks, and shared at home or at work.',
  drinks: 'Drinks are bought chilled, single-serve, close to where they are drunk: kiosks, vending machines, cafés.',
  dairy: 'Dairy is a daily staple bought in the weekly shop; shoppers trust local farms and familiar brands.',
  care: 'Personal care is bought in pharmacies and drugstores; people stick to a brand once it works for their skin or hair.',
  coffee: 'Coffee habits are strongly local: where, when and how people drink it is part of daily routine and identity.',
  other: 'Packaged goods are bought in supermarkets in the weekly shop; shelf position and price decide most choices.',
}

export const CULTURE_NOTE: Record<Culture, string> = {
  baltic: 'Shoppers are price-aware, value local producers and natural ingredients, and are sceptical of heavy marketing. Lidl, Maxima and Rimi set price expectations.',
  central: 'Shoppers compare price per kilo, care about ingredients and sustainability labels, and discounters (Aldi, Lidl) are strong.',
  'east-asia': 'Shoppers expect smaller portions, less sweetness, seasonal and limited editions, and very high packaging quality. Convenience stores are a key channel.',
  anglo: 'Shoppers are used to big brands and promotions; multipacks and value sizes are common, and health claims draw attention.',
  latam: 'Shoppers buy small packs often in neighbourhood stores; price per unit matters and family sharing is common.',
  'south-asia': 'Low price points and small single-use packs (sachets) dominate; taste is adapted to local spices and vegetarian rules matter.',
  'south-eu': 'Food culture is strong and local; shoppers prefer tradition and quality and are wary of products that feel industrial.',
  other: 'Check local channels, pack sizes and price points before assuming the home format works.',
}

export const TASTE: Record<Family, string> = {
  snacks: 'Sweetness, portion size and pack format often need to change. Single-serve packs make trial cheap.',
  drinks: 'Sugar level, can or bottle size and temperature of serving differ by market. Sugar taxes may change the price.',
  dairy: 'Fat level, texture and shelf life expectations differ. Local labelling rules on origin apply.',
  care: 'Scent, skin-type claims and pack size must match local needs. Travel sizes are a cheap way to try.',
  coffee: 'Roast, strength, cup size and milk style vary a lot. Locals judge coffee quickly and loudly.',
  other: 'Pack size, language on the label and format may need small local changes.',
}

export const FAMILY_AI: Record<Family, { trial: number; adv: number; simple: number; obs: number }> = {
  snacks: { trial: 8, adv: 4, simple: 9, obs: 6 },
  drinks: { trial: 8, adv: 4, simple: 9, obs: 8 },
  dairy: { trial: 6, adv: 4, simple: 8, obs: 4 },
  care: { trial: 5, adv: 5, simple: 7, obs: 3 },
  coffee: { trial: 7, adv: 3, simple: 7, obs: 8 },
  other: { trial: 5, adv: 5, simple: 6, obs: 5 },
}

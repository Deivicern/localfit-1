import type { Kit, SetupData } from '../types'
import { CULTURE_NOTE, FAMILY_AI, HABIT, TASTE, cultureOf } from './families'

/** Generic content generator for custom input (no API, all built in). */
export function templateKit(s: SetupData): Kit {
  const p = s.productName.trim() || 'Your product'
  const home = s.homeCountry.trim() || 'the home country'
  const to = s.targetCountry.trim() || 'the target country'
  const cat = s.category.trim() || 'this category'
  const price = s.homePrice.trim() || 'the home price'
  const fam = s.family
  const ai = fam ? FAMILY_AI[fam] : null
  const already = !!s.soldIn?.some((c) => c.toLowerCase() === to.toLowerCase())

  return {
    research: [
      { id: 'habits', title: 'Local habits', icon: '🏠', informs: 'compatibility',
        text: fam
          ? `${HABIT[fam]} In ${to}: ${CULTURE_NOTE[cultureOf(to)]}${already ? ` ${p} is already sold in ${to}, so this is a re-launch or a new format, not market entry.` : ''}`
          : `How do people in ${to} already buy and use ${cat}? Check where they buy it (supermarket, online, specialist shop), how often, and with whom. If ${p} needs a new routine that people in ${to} don't have yet, adoption will be slower than in ${home}.` },
      { id: 'competitors', title: 'Competitors & their price', icon: '🏪', informs: 'advantage',
        text: `List the 3 most popular local ${cat} brands in ${to} and their shelf price. ${p} launches at ≈ ${price} converted. Check whether that is above or below the local leader and what locals think the local leader does better.` },
      { id: 'values', title: 'Cultural values', icon: '🧭', informs: 'compatibility',
        text: `Which values shape ${cat} choices in ${to}: local pride, health, tradition, status, sustainability? Brands from ${home} may be seen as exciting or as "foreign". Check how earlier foreign entrants in ${cat} were received.` },
      { id: 'price', title: 'Typical price for this category', icon: '💲', informs: 'compatibility',
        text: `Typical local price band for ${cat} in ${to}, adjusted for local income. A premium is accepted only if locals see a clear benefit. Compare ${price} with that band before deciding the launch price.` },
      { id: 'taste', title: 'Taste & format preference', icon: '👅', informs: 'trialability',
        text: fam
          ? `${TASTE[fam]} For ${to}, check this against local favourites before the first shipment of ${p}.`
          : `Pack size, taste, language on the package and format may need to change for ${to}. Small trial sizes and single-unit purchase make it cheap for locals to try ${p} before committing.` },
    ],
    compatSubs: [
      { id: 'consume', question: `Does it match how people in ${to} already use ${cat}?`, ai: { score: 5, reason: 'Unknown, generic estimate. Verify with local research.' } },
      { id: 'price', question: 'Is the price in line with local norms?', ai: { score: 5, reason: `Depends on how ${price} compares with local brands.` } },
      { id: 'taste', question: 'Does taste / format match local preference?', ai: { score: 5, reason: 'Format usually needs small local changes.' } },
      { id: 'values', question: 'Does the brand fit local values?', ai: { score: 5, reason: `Check how ${home} brands are perceived in ${to}.` } },
    ],
    suggestions: {
      trialability: { score: ai?.trial ?? 5, reason: 'Can locals try it in a small, cheap way (sample, single unit, pop-up)?' },
      advantage: { score: ai?.adv ?? 5, reason: `What does ${p} do better than local options?` },
      complexity: { score: ai?.simple ?? 6, reason: 'Is it easy to understand and use without explanation?' },
      observability: { score: already ? 8 : ai?.obs ?? 6, reason: 'Can others see people using it (social media, public use)?' },
    },
    positions: [
      { id: 'home', home: true, title: `Same as ${home}`, pitch: `Copy the ${home} product, price and message 1:1.`, fixesGap: 'Fixes nothing. Keeps every compatibility gap.' },
      { id: 'local', title: `Localised ${cat} for ${to}`, pitch: `Adapt taste, pack size and price to the local norm; keep the ${p} brand.`, fixesGap: 'Taste/format + price gap' },
      { id: 'niche', title: `Premium niche: "the ${home} original"`, pitch: `Small range sold in specialist / expat shops in big cities at a premium.`, fixesGap: 'Values gap (authentic import, not a copy)' },
      { id: 'occasion', title: 'New occasion for young locals', pitch: `Position ${p} for a moment locals don't serve yet (on-the-go, study, sport, gifting).`, fixesGap: 'Consumption habit gap' },
    ],
    prototypes: [
      { id: 'fakedoor', name: 'Fake-door landing page with local prices', description: `"Coming soon to ${to}" page + small social ads at 2 price points. Count sign-ups per price.`, role: 0.8, look: 0.15, impl: 0.05, costEur: 500, days: 7, testWith: `18–30 year-olds in the biggest city of ${to}`, metric: 'Sign-up rate at the higher price ≥ 60% of the lower price', kill: 'Sign-ups collapse at the planned price', genZDays: 3 },
      { id: 'popup', name: '1-week pop-up stand at a university', description: `Stand with free samples and 2 variants (home vs localised).`, role: 0.5, look: 0.4, impl: 0.1, costEur: 2500, days: 7, testWith: 'Students and staff on campus', metric: 'Repeat purchase within 7 days ≥ 25%', kill: 'Repeat < 15% for both variants', genZDays: 2 },
      { id: 'tastepoll', name: 'TikTok / Instagram poll, 2 variants', description: `Local creators compare the ${home} version and a localised version; followers vote.`, role: 0.1, look: 0.85, impl: 0.05, costEur: 1000, days: 5, testWith: 'Local Gen Z creators + their followers', metric: '≥ 55% prefer one variant with positive comments', kill: 'Mostly negative comments on taste/format', genZDays: 1 },
      { id: 'pilot', name: '2-week pilot with one local retailer', description: 'Small batch on the shelf of one local shop/chain. Test logistics, shelf placement, staff.', role: 0.15, look: 0.2, impl: 0.65, costEur: 6000, days: 14, testWith: 'Shoppers of one local retailer', metric: 'Sell-through ≥ 50% of stock in 2 weeks', kill: 'Sell-through < 20%', genZDays: 10 },
      { id: 'vouchers', name: 'Price-test vouchers', description: 'Hand out vouchers at 3 different first-purchase prices; track redemptions and repeat.', role: 0.45, look: 0.05, impl: 0.5, costEur: 1200, days: 14, testWith: 'Commuters / shoppers in 2 locations', metric: 'Repeat at full price ≥ 20%', kill: 'Repeat < 10% at the planned price', genZDays: 10 },
    ],
    personas: [
      { name: 'Alex', age: 19, city: to, platform: 'TikTok', post: `ok ${p} just landed here. tried it once, curious but the price is a lot for a student`, emoji: '😐', sentiment: 0 },
      { name: 'Sam', age: 22, city: to, platform: 'Instagram', post: `Love that ${p} is finally here, been seeing it on ${home} TikTok for ages 🔥`, emoji: '😍', sentiment: 2 },
      { name: 'Noa', age: 20, city: to, platform: 'X', post: `why does it taste different from what I expected? feels made for ${home}, not for us`, emoji: '😕', sentiment: -1 },
      { name: 'Kai', age: 24, city: to, platform: 'Instagram', post: `honestly our local brand does this better and cheaper. pass.`, emoji: '😬', sentiment: -2 },
      { name: 'Lea', age: 18, city: to, platform: 'TikTok', post: `the packaging is cute, would try a small size first`, emoji: '🙂', sentiment: 1 },
    ],
    risks: {
      compatibility: `${p} doesn't fit how people in ${to} already use ${cat} or what they expect to pay.`,
      trialability: 'Locals can\'t try it cheaply, so the full launch becomes the first real test.',
      advantage: 'No clear reason to switch from the local brand.',
      complexity: 'Product or message is hard to understand without explanation.',
      observability: 'Few people see others using it, so word of mouth stays weak.',
    },
  }
}

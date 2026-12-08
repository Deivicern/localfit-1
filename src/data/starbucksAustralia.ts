import type { Preset } from '../types'

/**
 * Main demo: Starbucks entering Australia (2000).
 * Fact: Starbucks entered Australia in 2000, grew fast, and in 2008 closed
 * over 70% of its stores (CNBC, Jul 2018). Content below is hand-written
 * (prepared with Claude, checked by the team) and framed as "what a 1999
 * pre-launch test would have found".
 */
export const starbucksAustralia: Preset = {
  id: 'starbucks-au',
  label: 'Starbucks → Australia (2000)',
  setup: {
    productName: 'Starbucks',
    description:
      'US coffeehouse chain: large, sweet, milk-based espresso drinks (Frappuccino, flavoured lattes), takeaway-friendly, standardised stores.',
    homeCountry: 'United States',
    targetCountry: 'Australia',
    homePrice: '$3.50 (tall latte)',
    category: 'Coffee / café',
  },
  kit: {
    research: [
      {
        id: 'habits',
        title: 'Local habits',
        icon: '☕',
        informs: 'compatibility',
        text:
          'Australians (esp. Melbourne & Sydney) already drink espresso daily at independent cafés, a culture built by Italian and Greek migrants since the 1950s. The default order is a flat white, long black or small latte — not a large flavoured drink. People go to "their" local café and know the barista by name.',
      },
      {
        id: 'competitors',
        title: 'Competitors & their price',
        icon: '🏪',
        informs: 'advantage',
        text:
          'Thousands of independent cafés (≈ A$2.50–3.00 for a flat white), Gloria Jean\'s (Australian-owned chain, ≈ A$3.00), McCafé (since 1993, cheaper). Starbucks would launch at ≈ A$3.80–4.50 for a comparable drink — the most expensive option on the street, without being seen as better coffee.',
      },
      {
        id: 'values',
        title: 'Cultural values',
        icon: '🧭',
        informs: 'compatibility',
        text:
          'Strong preference for local, independent and "authentic". Coffee quality is a point of pride; big American chains are viewed with suspicion. Word of mouth between friends and neighbourhood loyalty matter more than brand advertising.',
      },
      {
        id: 'price',
        title: 'Typical price for this category',
        icon: '💲',
        informs: 'compatibility',
        text:
          'Expected price for a standard espresso-milk coffee: A$2.50–3.00 (2000). Paying a premium is accepted only for clearly better coffee or a special setting. A sweet, syrup-flavoured drink at A$4+ sits outside the normal price band.',
      },
      {
        id: 'taste',
        title: 'Taste & format preference',
        icon: '👅',
        informs: 'trialability',
        text:
          'Locals prefer strong, less sweet espresso, smaller cup sizes and ceramic cups to drink in. Very sweet, large drinks are seen as "milkshakes". Single-cup purchase makes trying it cheap — the risk is that the first try confirms "too sweet, too pricey".',
      },
    ],
    compatSubs: [
      {
        id: 'consume',
        question: 'Does it match how locals already consume coffee?',
        ai: { score: 3, reason: 'Locals sit at a known neighbourhood café with a flat white; Starbucks sells large takeaway drinks.' },
      },
      {
        id: 'price',
        question: 'Is the price in line with local norms?',
        ai: { score: 2, reason: '≈ 40–60% above the local café price for coffee that locals don\'t rate as better.' },
      },
      {
        id: 'taste',
        question: 'Does taste / format match local preference?',
        ai: { score: 2, reason: 'Sweet, syrup-heavy, large drinks vs. strong, small espresso drinks.' },
      },
      {
        id: 'values',
        question: 'Does the brand fit local values?',
        ai: { score: 4, reason: 'Brand is known and liked by students/tourists, but "big US chain" clashes with pride in independent cafés.' },
      },
    ],
    suggestions: {
      trialability: { score: 7, reason: 'One cup is cheap to try and stores are visible — locals can test it easily (and reject it just as fast).' },
      advantage: { score: 3, reason: 'Hardly better than the local café on taste or price; only advantages are consistency, wifi and long opening hours.' },
      complexity: { score: 8, reason: 'Ordering coffee is simple, but the long US-style menu and cup sizes confuse at first.' },
      observability: { score: 8, reason: 'Branded cups and CBD locations are highly visible — good and bad reviews spread fast.' },
    },
    positions: [
      {
        id: 'home',
        home: true,
        title: 'Same as USA: "the third place" with big sweet drinks',
        pitch: 'Copy the US store, menu and prices 1:1.',
        fixesGap: 'Fixes nothing — keeps every compatibility gap.',
      },
      {
        id: 'flatwhite',
        title: 'Premium flat-white specialist',
        pitch: 'Short local menu, stronger roast, local barista, ceramic cups, priced at the café norm.',
        fixesGap: 'Taste/format + price gap',
      },
      {
        id: 'study',
        title: "Students' study space",
        pitch: 'Near universities: wifi, plugs, long hours, big tables, student price card. Coffee is secondary.',
        fixesGap: 'Consumption habit gap (a new occasion locals don\'t have yet)',
      },
      {
        id: 'drive',
        title: 'Drive-through convenience',
        pitch: 'Suburban highways and petrol routes where no independent café exists. Fast, consistent, iced drinks.',
        fixesGap: 'Values gap (doesn\'t compete with beloved local cafés)',
      },
    ],
    prototypes: [
      {
        id: 'fakedoor',
        name: 'Fake-door landing page with local prices',
        description: 'A "coming soon" page + Instagram ads showing the menu at A$3.00 vs A$4.20. Count pre-order sign-ups per price.',
        role: 0.8, look: 0.15, impl: 0.05,
        costEur: 600, days: 7,
        testWith: '18–30 year-olds in Sydney CBD (targeted ads)',
        metric: 'Sign-up rate at A$4.20 ≥ 60% of the rate at A$3.00',
        kill: 'Sign-ups collapse above A$3.20 → premium price will not hold',
        genZDays: 3,
      },
      {
        id: 'popup',
        name: '1-week pop-up cart at a university',
        description: 'Branded cart at University of Sydney with 4 drinks: 2 US classics + 2 local-style (flat white, long black).',
        role: 0.5, look: 0.4, impl: 0.1,
        costEur: 3000, days: 7,
        testWith: 'Students and staff on campus',
        metric: 'Repeat purchase within 7 days ≥ 25%',
        kill: 'Local-style drinks outsell US classics 3:1 AND repeat < 15%',
        genZDays: 2,
      },
      {
        id: 'tastepoll',
        name: 'TikTok / Instagram taste-poll, 2 menu variants',
        description: 'Local creators blind-taste "US sweet latte" vs "Aussie flat white by Starbucks" and ask followers to vote.',
        role: 0.1, look: 0.85, impl: 0.05,
        costEur: 1200, days: 5,
        testWith: 'Local Gen Z coffee creators + their followers',
        metric: '≥ 55% of votes prefer one variant, with positive comments',
        kill: '"Too sweet" or "milkshake" in > 30% of comments',
        genZDays: 1,
      },
      {
        id: 'pilot',
        name: '3-day pilot store, local barista, reduced menu',
        description: 'Rent a café for 3 days, staff it with a local barista, sell a 6-item menu. Test speed, quality and kitchen process.',
        role: 0.15, look: 0.25, impl: 0.6,
        costEur: 8000, days: 3,
        testWith: 'Walk-in office workers in Melbourne CBD',
        metric: '≥ 300 cups/day with ≤ 4 min wait and ≥ 4/5 rating',
        kill: 'Rating < 3.5/5 on coffee quality',
        genZDays: 5,
      },
      {
        id: 'vouchers',
        name: 'Price-test vouchers',
        description: 'Hand out 1,000 vouchers with 3 different "first-cup" prices; track redemptions and second visits.',
        role: 0.45, look: 0.05, impl: 0.5,
        costEur: 1500, days: 14,
        testWith: 'Commuters at 3 train stations',
        metric: 'Second visit at full price ≥ 20%',
        kill: 'Second visit < 10% at any price above A$3.20',
        genZDays: 10,
      },
    ],
    personas: [
      { name: 'Mia', age: 19, city: 'Melbourne', platform: 'TikTok', post: 'tried the new US coffee place. it\'s literally a milkshake w caramel. $4.50?? my uni café does a better flat white for $2.80', emoji: '😬', sentiment: -2 },
      { name: 'Jack', age: 22, city: 'Sydney', platform: 'Instagram', post: 'Big comfy chairs + wifi + open till late = new study spot. Coffee is mid tho.', emoji: '🙂', sentiment: 1 },
      { name: 'Priya', age: 20, city: 'Brisbane', platform: 'X', post: 'Frappuccino on a 35° day actually slaps. wouldn\'t buy a hot one here.', emoji: '😍', sentiment: 1 },
      { name: 'Tom', age: 24, city: 'Melbourne', platform: 'Instagram', post: 'Why would I leave my local where Sam knows my order for a chain that spells my name wrong 😂', emoji: '😕', sentiment: -1 },
      { name: 'Chloe', age: 18, city: 'Perth', platform: 'TikTok', post: 'cups are cute for the gram but I\'m not paying that every day. once was enough', emoji: '😐', sentiment: 0 },
    ],
    risks: {
      compatibility: 'Taste and price clash with local café culture: first-time buyers try once and go back to their local.',
      trialability: 'Locals can\'t try it cheaply before stores open, so the first real test is the full-scale launch.',
      advantage: 'No clear reason to switch: local cafés are cheaper and rated better on coffee.',
      complexity: 'US-style menu and cup sizes confuse customers used to a short café menu.',
      observability: 'Negative word of mouth spreads as fast as the branded cups — bad verdicts go viral in days.',
    },
    hindsight:
      'If Starbucks had run LocalFit in 1999: Compatibility ≈ 2/10 → verdict ADAPT, not GO. A €3k university pop-up test would have shown within a week that sweet drinks + premium price fail — before 80+ stores opened. In 2008 Starbucks closed over 70% of its Australian stores (CNBC, Jul 2018).',
  },
}

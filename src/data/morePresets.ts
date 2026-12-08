import type { Preset } from '../types'

/** Two extra hand-written presets (prepared with Claude, checked by the team). Not real market data. */

export const soupGermany: Preset = {
  id: 'soup-de',
  label: 'Šaltibarščiai soup bar → Germany',
  setup: {
    productName: 'Šaltibarščiai soup bar',
    description: 'Lithuanian cold pink beetroot soup with kefir, cucumber and dill, served with hot potatoes. Summer street-food bar in Vilnius.',
    homeCountry: 'Lithuania',
    targetCountry: 'Germany',
    homePrice: '€6.50 (bowl + potatoes)',
    category: 'Street food / lunch',
  },
  kit: {
    research: [
      { id: 'habits', title: 'Local habits', icon: '', informs: 'compatibility', text: 'Germans eat a warm lunch (Mittagessen) and buy fast lunch at bakeries, Imbiss stands and Asian takeaways. Cold soup is known (gazpacho) but rare. Beetroot is familiar as a side (Rote Bete), not as a bright pink main dish.' },
      { id: 'competitors', title: 'Competitors and their price', icon: '', informs: 'advantage', text: 'Döner and falafel (€6–8), bakery sandwiches (€3–5), bowl and salad chains (€9–13) in Berlin, Hamburg and Munich. No direct cold-soup competitor, so there is no reference point for price or taste.' },
      { id: 'values', title: 'Cultural values', icon: '', informs: 'compatibility', text: 'Interest in healthy, regional and vegetarian food is high in big cities. Eastern European food is often seen as heavy or "grandma food". A clear story (fermented kefir, gut-friendly, vegetarian) helps.' },
      { id: 'price', title: 'Typical price for this category', icon: '', informs: 'compatibility', text: 'Quick lunch in a German city centre: €7–11. A €6.50 bowl fits the band. A soup without bread or meat may feel like a starter, not a full meal, at that price.' },
      { id: 'taste', title: 'Taste and format preference', icon: '', informs: 'trialability', text: 'The pink colour is very photogenic but surprising. Kefir sourness is unfamiliar. Small tasting cups at markets make it cheap to try, and summer weather matters: demand may drop sharply from October.' },
    ],
    compatSubs: [
      { id: 'consume', question: 'Does it match how Germans already eat lunch?', ai: { score: 4, reason: 'Germans expect a warm lunch; cold soup is a summer niche.' } },
      { id: 'price', question: 'Is the price in line with local norms?', ai: { score: 7, reason: '€6.50 sits inside the normal city lunch band.' } },
      { id: 'taste', question: 'Does taste / format match local preference?', ai: { score: 4, reason: 'Sour kefir and the pink colour are unfamiliar for most Germans.' } },
      { id: 'values', question: 'Does the brand fit local values?', ai: { score: 7, reason: 'Fits vegetarian, healthy and fermented-food trends in big cities.' } },
    ],
    suggestions: {
      trialability: { score: 8, reason: 'A tasting cup at a street-food market costs almost nothing.' },
      advantage: { score: 5, reason: 'New and healthy, but not clearly better than a salad bowl.' },
      complexity: { score: 6, reason: 'People need to be told what it is and how to eat it.' },
      observability: { score: 9, reason: 'The bright pink bowl is made for Instagram and TikTok.' },
    },
    positions: [
      { id: 'home', home: true, title: 'Same as Vilnius: summer soup bar', pitch: 'Copy the Vilnius menu and seasonal street bar.', fixesGap: 'Fixes nothing. Keeps every compatibility gap.' },
      { id: 'pinkbowl', title: 'The pink gut-health bowl', pitch: 'Sell it as a vegetarian, fermented, high-protein lunch bowl in office districts.', fixesGap: 'Values gap (healthy, not "grandma food")' },
      { id: 'market', title: 'Street-food market stall', pitch: 'Weekend markets only (Markthalle Neun, Street Food Thursday). Tasting cups and a story.', fixesGap: 'Taste gap (cheap first try with explanation)' },
      { id: 'retail', title: 'Ready-to-drink bottle in organic shops', pitch: '330 ml bottle in Bio-Supermärkte (denn\'s, Alnatura) as a summer drink.', fixesGap: 'Consumption habit gap (fits "on the go")' },
    ],
    prototypes: [
      { id: 'fakedoor', name: 'Fake-door pre-order page in Berlin', description: 'Instagram ads for a "pink soup lunch box" at €6.50 vs €8.90. Count pre-orders.', role: 0.8, look: 0.15, impl: 0.05, costEur: 400, days: 7, testWith: 'Office workers 22–35 in Berlin Mitte', metric: 'Pre-order rate ≥ 2% of ad clicks', kill: 'Below 0.5% at both prices', genZDays: 3 },
      { id: 'popup', name: 'Weekend street-food market stall', description: 'Two weekends at a Berlin food market with tasting cups and full bowls.', role: 0.5, look: 0.4, impl: 0.1, costEur: 1800, days: 4, testWith: 'Market visitors, many 20–35', metric: '≥ 30% of tasters buy a full bowl', kill: 'Below 10% conversion', genZDays: 2 },
      { id: 'tastepoll', name: 'TikTok "first taste" reaction videos', description: 'Three Berlin food creators try it on camera; followers vote "would you eat it for lunch?"', role: 0.1, look: 0.85, impl: 0.05, costEur: 900, days: 5, testWith: 'German Gen Z food creators and followers', metric: '≥ 55% vote yes', kill: 'Mostly "too sour" or "weird colour" comments', genZDays: 1 },
      { id: 'pilot', name: '2-week delivery-only kitchen', description: 'Rent a dark-kitchen slot and sell via Wolt and Lieferando to test cold-chain, packaging and speed.', role: 0.15, look: 0.2, impl: 0.65, costEur: 5500, days: 14, testWith: 'Delivery app users in two districts', metric: '≥ 40 orders a day with rating ≥ 4.3', kill: 'Below 15 orders a day', genZDays: 10 },
      { id: 'vouchers', name: 'Office lunch vouchers', description: 'Free first bowl for 5 offices; track paid second orders.', role: 0.45, look: 0.05, impl: 0.5, costEur: 1200, days: 10, testWith: 'Employees of 5 Berlin offices', metric: 'Paid second order ≥ 25%', kill: 'Below 10%', genZDays: 7 },
    ],
    personas: [
      { name: 'Lena', age: 21, city: 'Berlin', platform: 'TikTok', post: 'pink soup?? ok it actually slaps on a 30 degree day. the potatoes are the move', emoji: '', sentiment: 2 },
      { name: 'Jonas', age: 23, city: 'Hamburg', platform: 'Instagram', post: 'Looks amazing, tastes sour. Not sure I would call it lunch though.', emoji: '', sentiment: 0 },
      { name: 'Mehmet', age: 19, city: 'Köln', platform: 'X', post: 'nah I want something warm at lunch. maybe as a summer snack', emoji: '', sentiment: -1 },
      { name: 'Sophie', age: 24, city: 'München', platform: 'Instagram', post: 'Vegetarian, fermented and gorgeous. Would 100% buy the bottled version at Alnatura.', emoji: '', sentiment: 2 },
      { name: 'Tim', age: 20, city: 'Leipzig', platform: 'TikTok', post: '€6.50 for cold soup is a lot when döner is right there', emoji: '', sentiment: -1 },
    ],
    risks: {
      compatibility: 'Germans expect a warm lunch; a cold sour soup stays a summer curiosity.',
      trialability: 'Without tasting cups, few people will risk a full bowl of something unfamiliar.',
      advantage: 'Not clearly better than a salad bowl or döner at the same price.',
      complexity: 'People need an explanation of what it is, which slows a lunch queue.',
      observability: 'Viral pink photos can bring one-time visitors, not regulars.',
    },
  },
}

export const peanutJapan: Preset = {
  id: 'pb-jp',
  label: 'US peanut-butter snack → Japan',
  setup: {
    productName: 'PB Crunch Bites',
    description: 'US peanut-butter-filled pretzel bites in a 450 g family bag. Sweet and salty, sold in big-box stores.',
    homeCountry: 'United States',
    targetCountry: 'Japan',
    homePrice: '$5.99 (450 g bag)',
    category: 'Packaged snack',
  },
  kit: {
    research: [
      { id: 'habits', title: 'Local habits', icon: '', informs: 'compatibility', text: 'Japanese shoppers buy snacks mostly at konbini (7-Eleven, FamilyMart, Lawson) in small single-serve packs, often individually wrapped for sharing at work (omiyage culture). Family-size bags are rare.' },
      { id: 'competitors', title: 'Competitors and their price', icon: '', informs: 'advantage', text: 'Calbee, Meiji and Glico dominate, with ¥130–250 konbini packs and constant seasonal limited editions. Peanut snacks exist (kaki no tane with peanuts) but are savoury, not sweet.' },
      { id: 'values', title: 'Cultural values', icon: '', informs: 'compatibility', text: 'Quality, freshness, neat packaging and portion control matter. American snacks are seen as fun but very sweet and large. Novelty and limited editions drive trial.' },
      { id: 'price', title: 'Typical price for this category', icon: '', informs: 'compatibility', text: 'A konbini snack sells for ¥130–250. An imported 450 g bag at ¥1,200+ sits in import shops (Kaldi, Don Quijote), not in daily shopping.' },
      { id: 'taste', title: 'Taste and format preference', icon: '', informs: 'trialability', text: 'Lower sweetness, smaller pieces, and individual wrapping are preferred. Peanut butter is liked but used more lightly. A 40 g pack at ¥200 makes trial easy.' },
    ],
    compatSubs: [
      { id: 'consume', question: 'Does it match how Japanese shoppers buy snacks?', ai: { score: 3, reason: 'Big family bags clash with single-serve konbini buying.' } },
      { id: 'price', question: 'Is the price in line with local norms?', ai: { score: 4, reason: 'The bag price is fine per gram but far above a normal konbini purchase.' } },
      { id: 'taste', question: 'Does taste / format match local preference?', ai: { score: 4, reason: 'Likely too sweet and too heavy; pieces may be too big.' } },
      { id: 'values', question: 'Does the brand fit local values?', ai: { score: 6, reason: 'US snacks are seen as fun; novelty helps, but quality cues matter.' } },
    ],
    suggestions: {
      trialability: { score: 4, reason: 'Only big bags in import shops: hard to try once cheaply.' },
      advantage: { score: 5, reason: 'Sweet-salty peanut butter is different, but local brands innovate fast.' },
      complexity: { score: 9, reason: 'A snack needs no explanation.' },
      observability: { score: 6, reason: 'Visible on konbini shelves and social media if packaging stands out.' },
    },
    positions: [
      { id: 'home', home: true, title: 'Same as US: family-size value bag', pitch: 'Sell the 450 g bag at import shops.', fixesGap: 'Fixes nothing. Keeps every compatibility gap.' },
      { id: 'konbini', title: 'Konbini single-serve limited edition', pitch: '40 g pack, less sweet, "American Diner" limited edition at ¥200.', fixesGap: 'Format + price gap' },
      { id: 'omiyage', title: 'Individually wrapped office gift box', pitch: '12 wrapped bites in a neat box for sharing at work.', fixesGap: 'Habit gap (fits omiyage sharing)' },
      { id: 'protein', title: 'Protein snack for gym-goers', pitch: 'High-protein peanut bites sold at gyms and sports shops.', fixesGap: 'Values gap (functional, not junk food)' },
    ],
    prototypes: [
      { id: 'fakedoor', name: 'Fake-door page with three pack sizes', description: 'Ads showing 40 g, 12-piece box and 450 g bag with yen prices. Count clicks per size.', role: 0.8, look: 0.15, impl: 0.05, costEur: 500, days: 7, testWith: '18–34 year-olds in Tokyo and Osaka', metric: '40 g or box gets ≥ 3× the clicks of the big bag', kill: 'No size gets above 0.5% click-through', genZDays: 3 },
      { id: 'popup', name: 'Sampling at a Tokyo university festival', description: 'Two-day stall at a gakuensai with less-sweet and original recipe samples.', role: 0.5, look: 0.4, impl: 0.1, costEur: 2200, days: 2, testWith: 'Students at a Tokyo university festival', metric: '≥ 60% prefer one recipe and ≥ 20% buy a pack', kill: 'Below 8% buy', genZDays: 2 },
      { id: 'tastepoll', name: 'TikTok taste-test, two sweetness levels', description: 'Japanese snack reviewers compare original vs less-sweet recipe.', role: 0.1, look: 0.85, impl: 0.05, costEur: 1000, days: 5, testWith: 'Japanese Gen Z snack creators and followers', metric: '≥ 55% prefer one variant with positive comments', kill: 'Mostly "too sweet" or "too heavy" comments', genZDays: 1 },
      { id: 'pilot', name: '4-week test in 30 konbini stores', description: 'Limited test listing to check shelf space, supply chain and sell-through.', role: 0.15, look: 0.2, impl: 0.65, costEur: 9000, days: 28, testWith: 'Shoppers of 30 konbini in Tokyo', metric: 'Sell-through ≥ 60% in 4 weeks', kill: 'Below 25%', genZDays: 14 },
      { id: 'vouchers', name: 'Konbini app coupon test', description: 'Coupons at three discount levels; track redemption and repeat buys.', role: 0.45, look: 0.05, impl: 0.5, costEur: 1500, days: 14, testWith: 'Konbini app users in Tokyo', metric: 'Repeat at full price ≥ 15%', kill: 'Below 5%', genZDays: 10 },
    ],
    personas: [
      { name: 'Yui', age: 20, city: 'Tokyo', platform: 'TikTok', post: 'the american peanut butter snack is SO sweet lol. half a bag and I am done for the week', emoji: '', sentiment: -1 },
      { name: 'Haruto', age: 22, city: 'Osaka', platform: 'X', post: 'tastes like an American movie. would buy a small pack at Lawson, not this huge bag', emoji: '', sentiment: 1 },
      { name: 'Sakura', age: 19, city: 'Tokyo', platform: 'Instagram', post: 'cute packaging. if they made individually wrapped ones I would bring them to my part-time job', emoji: '', sentiment: 1 },
      { name: 'Ren', age: 24, city: 'Fukuoka', platform: 'X', post: '¥1,280 for snacks is too much. Calbee has a new limited flavour every month anyway', emoji: '', sentiment: -2 },
      { name: 'Mio', age: 18, city: 'Nagoya', platform: 'TikTok', post: 'peanut butter + pretzel is actually a good combo. less sugar pls', emoji: '', sentiment: 0 },
    ],
    risks: {
      compatibility: 'Big sweet bags clash with single-serve konbini habits and lighter taste.',
      trialability: 'Sold only in large bags, so few shoppers try it once.',
      advantage: 'Local brands launch new flavours every month, so novelty fades fast.',
      complexity: 'Low risk: a snack needs no explanation.',
      observability: 'Hidden in import shops, it is rarely seen on konbini shelves or feeds.',
    },
  },
}

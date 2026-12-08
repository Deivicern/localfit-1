# Landfall: test the market before you land

Landfall (repo name `localfit`) is the moment a ship first reaches new land. The app helps a brand test whether a product fits a new country before a full launch.

**Live app:** https://localfit-two.vercel.app
**Repo:** https://github.com/augustaskertenis/localfit
**Demo path (2 min):** open https://localfit-two.vercel.app/?demo=1 → tap **Try the Starbucks Australia case** → Continue through Research, Fit, Re-position → Verdict (Hindsight replay + Launch passport). Or tap **Scan a product** → **Nutella** sample.
**Opening screen:** a cinematic intro (wordmark, glow, film grain) shows once per session; scroll, tap or press Enter to enter (auto-continues after 4.5s).
**Presentation mode:** https://localfit-two.vercel.app/?demo=1 (loads the Starbucks case; → / ← move between steps, L toggles Model lens, P jumps to the Launch passport)

MNG304 Principles of Management and Entrepreneurship · Topic 10 hackathon · Challenge I4 "A product the new country doesn't want".

## The problem
Companies launch a product that worked at home in a new country, at full scale, before testing whether it fits local habits.

**The user:** an expansion manager at a brand about to enter a new country.

**The fact:** Starbucks entered Australia in 2000 and grew fast, but Australians had a strong café culture and found its coffee too sweet and too expensive. In 2008 it closed over 70% of its Australian stores. *Source: CNBC, July 2018.*

## Scan a product
Tap **Scan a product** on the first screen and point the phone at any food or drink barcode (EAN-13 / UPC-A). Landfall looks the product up on [Open Food Facts](https://world.openfoodfacts.org) (free, open data, no key), fills in the product, brand, category and home country, and asks one question: where do you want to launch? Then it runs the whole fit test with category-aware research drafts.
No barcode at hand? Upload a photo, type the number, or tap a sample (Nutella, Coca-Cola, Pringles).
**Demo path:** open https://localfit-two.vercel.app/?demo=1, tap Scan a product, tap the Nutella sample, pick Lithuania, Run fit test.

## The main task
Enter a product and a target country → judge the fit → get a cheap test plan and a **Go / Adapt / Don't go yet** verdict.

1. **Setup**: load the Starbucks → Australia (2000) case, one of two other cases (Lithuanian šaltibarščiai soup bar → Germany, US peanut-butter snack → Japan), or type your own product.
2. **Research**: AI-drafted local research cards (habits, competitors and prices, values, price norms, taste and format) plus a simulated Gen Z panel. The human verifies or edits each one. "Copy AI research prompt" gives a ready-made prompt for any AI chat.
3. **Fit**: the human scores Rogers' five attributes with sliders. The AI suggestion shows as a ghost marker. Bars and a radar update live.
4. **Re-position and prototype**: choose a local position (4Ps), then pick cheap prototypes placed on the Houde & Hill triangle.
5. **Verdict**: readiness score, verdict, top risks, test plan, Hindsight replay (Starbucks), and a shareable Launch passport.

## How the course models appear in the app
| Model | Where | What it changes |
|---|---|---|
| **Jagged frontier** (AI for research, people for judgement) | Step 2 cards (dashed = AI draft, solid = verified), "Your call" cards, Frontier meter in the sidebar | Verdict uses only human scores; a warning shows while no compatibility research is verified |
| **Rogers' diffusion attributes** (Compatibility and Trialability first) | Step 3 sliders, "Fit by attribute" bars, radar; Step 5 readiness | Readiness = 35% Compatibility + 25% Trialability + 40% the other three. Compatibility < 4 caps the verdict at Adapt. Low trialability triggers a warning |
| **4Ps of innovation** (Tidd & Bessant), Position | Step 4 tiles and position options | Keeping the home-country position triggers a warning; the chosen position flows into every prototype, the verdict and the passport |
| **Houde & Hill (1997)** "What do prototypes prototype?" | Step 4 triangle and prototype cards | Each prototype is placed by Role / Look & feel / Implementation. Implementation-only plans trigger a "test Role first" warning |
| **Gen Z early signal** | Step 2 panel, Gen Z days on each prototype, "days to signal" on the verdict | Points to the test that gives a verdict in days, not months |

**Model lens:** tap "Model lens" (top right) and every theory-driven part of the screen is outlined and tagged with its model name. Tap any tagged part to see what it changes.

## Run locally
```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # production build in dist/
```
Vite + React + TypeScript + Tailwind CSS. No backend, no API keys, no login. Case content is built in; scanned products are looked up on Open Food Facts (keyless public API). Barcode decoding: native BarcodeDetector where available, otherwise @zxing/browser.

See [BUILD_LOG.md](BUILD_LOG.md) and [AI_USE.md](AI_USE.md).

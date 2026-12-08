# AI use declaration

## Tools used
| Tool | Used for |
|---|---|
| **Claude Code** (Claude Opus 5.5, in the terminal) | Scaffolding the Vite + React + TypeScript app, writing all components, the scoring logic, the SVG charts (radar, Houde & Hill triangle, ring, donut, timeline), the three hand-written case datasets, git commits and Vercel deploys, and automated phone-width click-through tests (Playwright at 375px and 1280px). |
| **Claude Code** (effects pass) | Opening screen, step transitions, number roll, chart draw-in, verdict stamp, scan effects; each checked at 375px and 1440px. |
| **Claude** (chat) | Drafting the briefs we gave Claude Code (PROMPT.md, RULES_UPDATE.md, UNSLOP.md, DESIGN_V2.md, STANDOUT.md) and wording the pitch. |

## Data source
- **Open Food Facts** (https://world.openfoodfacts.org, open data, ODbL, no key): product name, brand, category, image and countries for scanned barcodes. We checked by hand that the three samples (Nutella, Coca-Cola, Pringles) return correct products.

The app itself calls no AI at runtime. All research content is built in and labelled "AI draft · unverified" until a person verifies it. The "Copy AI research prompt" button lets a user run fresh research in any AI chat themselves.

## What we checked by hand
- **The core fact and source:** Starbucks entered Australia in 2000 and closed over 70% of its stores in 2008 (CNBC, July 2018). We kept the wording to what the source supports.
- **Store counts in the Hindsight replay** are approximate and labelled "for illustration". They are not presented as exact data.
- **Prices, competitors and Gen Z posts** in the three cases are plausible illustrations prepared with Claude, not market research. The app labels them as AI drafts and the Gen Z panel as a simulation.
- **Scoring:** we checked the readiness formula by hand for the Starbucks case (AI suggestions give 53/100 → Adapt, and Compatibility 2.8 < 4 caps the verdict at Adapt).
- **Every button on a phone:** an automated click-through at 375px width runs Setup → Research → Fit → Re-position → Verdict, clicks both copy buttons (toast "Copied ✓"), the image download, the Model lens and the Models sheet, and checks for console errors and horizontal overflow.
- **No secrets:** we searched the repo for API keys and passwords before the final commit.

## What we changed from the AI's output
- Removed the live Anthropic API integration and settings modal that the first prompt asked for (the official rules forbid API keys).
- Replaced the first dark neon look with a calm light design, then with the cream and burgundy "studio" design with liquid-glass navigation.
- Removed emoji, em-dashes and hype words from the interface copy.
- Fixed bugs the AI introduced (see BUILD_LOG.md, "What the AI got wrong").
- Rewrote the warnings so each one starts with the model's name and says what to do next.

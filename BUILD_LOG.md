# Build log: Landfall (repo `localfit`)

MNG304 · Topic 10 hackathon · Challenge I4 "A product the new country doesn't want".
Live: https://localfit-two.vercel.app · Repo: https://github.com/augustaskertenis/localfit

## 1. The first prompt (verbatim, from PROMPT.md)

````text
You are building a working web app in this EMPTY project folder during a 3-hour class hackathon. I have ~2h40m left, then I pitch live. Speed and a flawless demo matter more than completeness. Build in the phases below; after each phase the app must run without errors.

## THE CHALLENGE (I4 · Topic 09 · AI-supported innovation and prototyping)
"A product the new country doesn't want." Companies launch a product that worked at home in a new country, at full scale, before testing whether it fits local habits.
Question: How might we help a company test cheaply whether its product fits a new country's habits, before it opens at full scale?
Evidence: Starbucks entered Australia in 2000 and grew fast, but Australians had a strong café culture and found its coffee too sweet and too expensive. In 2008 it closed over 70% of its stores (CNBC, Jul 2018).
Gen Z angle: Young customers try a new brand first and share their verdict online within days, long before the company's reports notice.

## THE APP: "LocalFit" — a pre-launch market-fit test kit
A company enters its product + home country + target country. LocalFit runs AI local research, lets a human judge the fit using Rogers' attributes, suggests how to re-position the product, and generates cheap rapid prototypes to test BEFORE a full-scale launch. It ends with a Go / Adapt / Don't-go-yet verdict.

## COURSE THEORY — MUST BE VISIBLE IN THE UI (this is graded)
Every theory gets a labelled badge/chip in the screen where it is used, plus a 1-line "Why this matters" tooltip. A user must SEE each model working, not just read about it.

1. The jagged frontier (AI for quick local research, people for judgement)
   - Every AI-generated block is styled as "AI DRAFT" (dashed border, robot icon) with a "Verify" checkbox.
   - Every judgement (scores, final verdict) is styled as "HUMAN CALL" (solid border, person icon). AI may SUGGEST a score, but the human slider sets it. Show the AI's suggestion as a ghost marker on the slider.
   - A small "Frontier meter" in the header: % of AI drafts the human has verified. The verdict button stays locked until at least 1 judgement per attribute is made.

2. Rogers' diffusion attributes: Compatibility + Trialability (main focus; show the other 3 — relative advantage, complexity, observability — as smaller secondary sliders)
   - Compatibility = fit with local habits, values, price expectations. Broken into 3–4 sub-questions (e.g. "Does it match how locals already consume this?", "Is the price in line with local norms?", "Does taste/format match local preference?").
   - Trialability = how cheaply locals can try it before committing (samples, pop-ups, single-unit purchase).
   - Visualise as a radar chart (5 axes, Compatibility and Trialability highlighted) that updates live as sliders move.

3. Types of innovation — 4Ps (Tidd & Bessant), focus on POSITION innovation
   - A "Re-position" panel: show the 4Ps (Product, Process, Position, Paradigm) as 4 tiles, Position highlighted.
   - Generate 3 re-positioning options for the target country (e.g. Starbucks AU: "premium flat-white specialist", "students' study space", "drive-through convenience"). Each option shows which compatibility gap it fixes. User picks one → it feeds into the prototypes.

4. Rapid prototyping (Houde & Hill, 1997 — "What do prototypes prototype?")
   - Show the Houde & Hill triangle: ROLE (what it does in the customer's life) / LOOK & FEEL / IMPLEMENTATION.
   - Generate 4–5 cheap test prototypes, each placed as a dot on the triangle according to what it tests. Examples: fake-door landing page with local pricing (role), 1-week pop-up cart at a university (role + look & feel), Instagram/TikTok taste-poll with 2 menu variants (look & feel), 3-day pilot store with a local barista and a reduced menu (implementation), price-test vouchers.
   - Each prototype card: cost (€), days, who to test with, the ONE metric that means pass/fail, kill criterion. Checkbox "Selected for test plan."

5. Gen Z angle — built in as a feature
   - "Gen Z early-signal panel": 5 simulated young local personas (AI DRAFT) reacting to the product in 1–2 sentences each, as social-media-style posts, with a sentiment emoji. Clearly labelled as a simulation to guide WHICH prototype to run, not as real data.
   - Each prototype gets a "Gen Z signal" tag: how fast it gives a verdict (days vs months).

## SCREENS / FLOW (one-page app with a 5-step stepper at top)
1. Setup — product name, short description, home country, target country, home price, category. Button "Load demo: Starbucks → Australia (2000)" that pre-fills everything instantly.
2. Local research (AI) — AI DRAFT cards: local habits, existing competitors and their price, cultural values, typical price for this category, Gen Z panel. Each card has a Verify checkbox and editable text.
3. Fit judgement (Human) — Rogers sliders + radar chart, AI ghost suggestions, a note field "Why I scored this".
4. Re-position + Prototype — 4Ps tiles → choose position → Houde & Hill triangle with prototype cards → build a test plan (total cost, total days).
5. Verdict — big Go / Adapt / Don't-go-yet card, readiness score (0–100), the chosen position, the test plan, the top 3 risks. Plus a "Hindsight" box for the Starbucks demo: "If Starbucks had run this in 1999: Compatibility 2/10 → verdict ADAPT; a €3k pop-up test would have shown sweet drinks + high price fail before 80+ stores opened." Button: "Copy test plan" (to clipboard as text).

Scoring logic (simple, transparent, shown in a "How is this calculated?" expandable): readiness = weighted average (Compatibility 35%, Trialability 25%, the other three 40% total) × 10. ≥70 Go, 45–69 Adapt, <45 Don't go yet. Compatibility < 4 forces at most "Adapt".

## AI INTEGRATION (must never break the demo)
- Settings modal: optional Anthropic API key (stored only in memory/localStorage, wrapped in try/catch). If present, call the Anthropic Messages API from the browser (fetch to https://api.anthropic.com/v1/messages, headers: x-api-key, anthropic-version: 2023-06-01, anthropic-dangerous-direct-browser-access: true, model "claude-sonnet-5-5") asking for STRICT JSON matching our TypeScript types (research cards, AI suggested scores with reasons, 3 positions, 5 prototypes, 5 Gen Z personas).
- If there is no key OR the call fails OR the JSON is invalid → fall back to built-in data. The Starbucks→Australia demo is fully hard-coded with realistic, high-quality content. For any other input, use a template generator that fills product/country names into sensible generic content.
- Show a loading state of ~1.5s with steps ("Scanning local café culture…", "Checking price norms…") even in fallback mode, so the demo feels alive.
- A small label shows "Live AI" or "Demo data".

## TECH
- Vite + React + TypeScript + Tailwind. No backend, no database, no auth. Charts: recharts (radar) or a hand-made SVG; the Houde & Hill triangle as a hand-made SVG.
- If installs fail, fall back to ONE self-contained index.html with React via CDN.
- Must run with `npm run dev` and build with `npm run build` with zero errors.
- Create the app in a new subfolder ./localfit inside this folder. Do not touch anything outside this folder.

## DESIGN
- Dark, premium, presentation-ready (it will be projected): near-black background, one warm accent (orange #F59E0B → coral gradient), big readable type (min 16px body), generous spacing.
- Colour language: AI DRAFT = violet dashed border; HUMAN CALL = orange solid border. Keep this consistent everywhere — it IS the jagged frontier, shown visually.
- Smooth step transitions, but no animation-library bloat.
- Top bar: "LocalFit" logo, stepper, Frontier meter, Live AI/Demo data label, "Theory" button that opens a side panel listing the 4 theories and where each appears in the app (click → scrolls to it).

## BUILD ORDER (stop and make sure it runs after each)
Phase 1 (≈35 min): scaffold, types, hard-coded Starbucks demo data, stepper, Setup + Verdict screens working end-to-end with demo data.
Phase 2 (≈40 min): Research screen (AI DRAFT cards + verify), Fit screen (sliders, radar, ghost AI markers), scoring logic.
Phase 3 (≈35 min): 4Ps re-position panel, Houde & Hill triangle + prototype cards + test plan totals, Gen Z panel.
Phase 4 (≈25 min): live Claude API integration with fallback, Theory side panel, Frontier meter, polish, copy-to-clipboard.
Phase 5 (rest): bug fixing on the full demo click-through only. NO new features.

## RULES
- Do not ask me questions; make sensible decisions and keep going through all phases without stopping.
- Never leave the app broken between phases.
- Keep components small; all demo content in src/data/starbucksAustralia.ts.
- When Phase 1 works, start the dev server and tell me the localhost URL.
- At the end, give me: how to run it, and a 6-step click-path for a 2-minute live demo.


## IMPORTANT
Before you start, read RULES_UPDATE.md in this folder. It holds the official hackathon rules and OVERRIDES this prompt wherever they conflict (no API keys, mobile-first, deploy by 10:10, own git repo in ./localfit, BUILD_LOG.md, AI_USE.md, final commit "Final version").
````

The official rules (RULES_UPDATE.md) overrode this prompt where they conflicted: no API keys, mobile-first, own git repo, deploy to a public URL, BUILD_LOG.md and AI_USE.md, final commit "Final version".

## 2. The three biggest changes

| # | Change | Why |
|---|---|---|
| 1 | **Generic dark "AI" look → warm cream and burgundy liquid-glass design** (commits `386dc29`, `7db8105`, `037b461`). Near-black neon screens replaced by a light cream canvas, one burgundy accent, a serif accent word, glass sidebar and pill navigation, bento cards. | The first version looked like every AI demo and was hard to read on a projector and a phone. A calm, warm look makes the content (the models and the verdict) the focus and feels like a real product. |
| 2 | **Model lens + Hindsight replay + Launch passport** (`b19799d`, `8f00ca2`, `1f97bb6`). Lens outlines every part of the screen driven by a course model; Hindsight replays Starbucks Australia 2000→2008 against what the test would have shown; the passport is a shareable one-card summary (copy text / download PNG). | The grade depends on the course models being *visible and working*. The lens shows them on demand, Hindsight proves the method on the real case, and the passport gives the user something to take away. |
| 3 | **Scan a product via Open Food Facts** (`61f959d`). Camera, photo or typed barcode → product, brand, category and home country from the free Open Food Facts API → one question ("where do you want to launch?") → full fit test. | Typing a whole setup form is slow. Scanning a real product makes the demo live and shows the tool works for any product, not just three prepared cases. |

Later: rename to **Landfall** with a new mark and a cinematic opening screen (`3923b1b`), then motion effects (see section 5).

## 3. What the AI got wrong and how we fixed it

| Problem | How we found it | Fix |
|---|---|---|
| The first build followed the prompt and added a live Anthropic API key field. The official rules forbid API keys. | Reading RULES_UPDATE.md against the build | Removed the API integration and settings modal; all research is built in and labelled "AI draft". |
| The desktop "glass pill" step indicator leaked onto the mobile layout and sat over the content at 375px. | Headless click-through at 375px | Pill limited to the desktop sidebar; mobile uses its own stepper. |
| Simulated Gen Z persona posts were full of emoji, which clashed with the calm design and looked fake. | Reviewing the Research screen by hand | Removed emoji from the post copy (`d67cb4d`). |
| The step to create the GitHub repo was blocked by a permission check in Claude Code. | The tool refused the command | Approved the repo creation by hand, then pushed. |
| Interface copy had hype words and em-dashes ("revolutionary", "unlock"). | Reading every screen | Rewrote copy in plain words; each warning starts with the model's name and says what to do next. |
| Glass sidebar scrolled away and lagged because an animation left filter/transform on its parent; moved fixed layers out and replaced filter-blur blobs with gradients. | Measured on the live site at 1440x900 (sidebar top -509px after scrolling 600px) | Animated only `<main>`, animations no longer leave filter/transform behind, blobs are radial gradients, sidebar is capped to the viewport; also fixed the mobile sticky bar (body `overflow-x: hidden` → `clip`). |

## 4. Where the user sees each course model

| Model | Screen | What the user sees / does | How it changes the output |
|---|---|---|---|
| **Jagged frontier** (AI researches, people judge) | Step 2 Research, sidebar Frontier meter, Scan | Dashed "AI draft" cards with a Verify toggle; solid "Your call" cards; meter shows % verified | Verdict uses only human scores; a warning shows until compatibility research is verified |
| **Rogers: Compatibility** | Step 3 Fit | Three sub-sliders (habits, price, taste/format) with the AI's ghost marker; radar updates live | 35% of readiness; below 4/10 caps the verdict at Adapt |
| **Rogers: Trialability** | Step 3 Fit, Step 5 Verdict | Slider + bar; low score triggers a warning | 25% of readiness; drives the test plan advice |
| **Rogers: other three** (advantage, complexity, observability) | Step 3 Fit | Smaller sliders, radar axes | 40% of readiness together |
| **4Ps (Tidd & Bessant), Position** | Step 4 Re-position | 4 tiles with Position highlighted; pick one of three local positions, each showing the gap it fixes | Chosen position flows into prototypes, verdict and passport; keeping the home position triggers a warning |
| **Houde & Hill (1997)** | Step 4 Prototype | Triangle (Role / Look & feel / Implementation) with each prototype as a dot; cost, days, pass metric, kill criterion | Selected prototypes build the test plan (total € and days); Implementation-only plans trigger "test Role first" |
| **Gen Z early signal** | Step 2 panel, Step 4 cards, Step 5 | Simulated local personas; "signal in N days" tag per prototype | Verdict shows days to first signal |
| **All models** | Model lens (top right) | Outlines and tags every model-driven part; tap a tag to see what it changes | Makes the theory visible on any screen |

## 5. Effects shipped after the core
- Radar draw-in (polygon grows from the centre), step blur transitions with staggered cards, odometer number roll, sparkline and donut draw-in.
- Desktop pointer effects (hero tilt, magnetic primary buttons), springy sidebar pill, verdict stamp on the passport, scan flash + viewfinder corners + haptic tick.
- Opening screen simplified: no buttons or extra lines, only light point, glow, wordmark with sheen, hairline, tagline, grain and a Scroll/Tap cue. Enter by scroll, tap/click, Enter/Space/→, or automatically after 4.5s; the choices (Scan a product, case picker) live on the Setup screen.
- Intro → app: one continuous shared-element transition (900ms: the big wordmark flies onto the sidebar/top-bar logo while the intro background fades and the already-mounted app rises out of the blur; reduced motion gets a 200ms crossfade).

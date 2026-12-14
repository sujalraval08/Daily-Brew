# Daily Brew — Tech Intern Take-Home Assignment

An engineering assignment for **Daily Brew**, a fictional D2C coffee brand. This repository implements **Part B (Brew Buddy AI Assistant — mandatory)** and **Part A (React Product Storefront & Offer Banner)**; optional Part C (CSV order tracker) was skipped per the assignment's *"Part B + either Part A or Part C"* scope.

## Tech Stack

| Area | Stack | Purpose |
| --- | --- | --- |
| Part B (`part-b-brew-buddy/`) | Python 3.11, `google-genai`, `python-dotenv`, BM25 | Knowledge-base retrieval, cost/quality benchmark, and CLI chat |
| Part A (`part-a-product-page/`) | React 19, JavaScript, Vite, CSS, JSON | JSON-driven storefront, product detail template, and scheduled offers |
| Part C | Skipped | Optional order-tracking CLI omitted after completing Part B and Part A |

## Project Structure

```text
coffeBrew/
├── AGENTS.md                  # Instructions and conventions for the AI coding tool
├── AI_NOTES.md                # Real AI mistakes caught and manual design decisions
├── README.md                  # Setup, run instructions, benchmarks, and next steps
├── requirements.txt           # Python dependencies for Part B
├── .env.example               # Environment variable template
├── .gitignore                 # Excludes .env, venv/, node_modules/, and dist/
├── ai-logs/                   # Exported AI coding session transcript and log guide
├── part-b-brew-buddy/         # Brew Buddy AI assistant, KB, and 15-question evaluation
└── part-a-product-page/       # React storefront, product JSONs, and offer config
```

---

## Setup

Run these commands once from the repository root (`coffeBrew/`) before using Part B or Part A.

### Python Environment (Part B)

Activate the virtual environment, install dependencies, and add your Gemini API key to `.env`.

```powershell
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Open `.env` and set `GEMINI_API_KEY` (never commit `.env` to version control).

### Node Environment (Part A)

Install the frontend packages for the React storefront.

```powershell
npm --prefix part-a-product-page install
```

---

## Running Part B — Brew Buddy AI Assistant

Run each step from the repository root using the virtual environment Python interpreter.

### 1. Test BM25 Retrieval

Checks which top 3 knowledge base entries BM25 selects for all 15 questions locally without calling the Gemini API.

```powershell
.\venv\Scripts\python.exe part-b-brew-buddy\retriever.py
```

### 2. Run Baseline Evaluation

Sends the complete 18-entry knowledge base with every question, calls Gemini, and saves the results to [`part-b-brew-buddy/results_baseline.json`](part-b-brew-buddy/results_baseline.json).

```powershell
.\venv\Scripts\python.exe part-b-brew-buddy\baseline.py
```

### 3. Run Improved Evaluation

Retrieves only the top 3 relevant knowledge base entries per question using BM25, calls Gemini, and saves the results to [`part-b-brew-buddy/results_improved.json`](part-b-brew-buddy/results_improved.json).

```powershell
.\venv\Scripts\python.exe part-b-brew-buddy\improved.py
```

### 4. Start Interactive Chat

Launches a terminal chat loop using the improved BM25 assistant without modifying saved benchmark JSON files. Type `exit` or `quit` to stop.

```powershell
.\venv\Scripts\python.exe part-b-brew-buddy\improved.py --chat
```

### 5. Compare Evaluation Results

Reads both saved result JSON files offline and prints the comparison table, token reduction, and cost savings.

```powershell
.\venv\Scripts\python.exe part-b-brew-buddy\evaluate.py
```

---

## Part B Results & Cost Analysis

Both assistants were evaluated on the same 15 questions in [`part-b-brew-buddy/eval/questions.txt`](part-b-brew-buddy/eval/questions.txt) against [`part-b-brew-buddy/eval/expected.md`](part-b-brew-buddy/eval/expected.md) using `gemini-2.5-flash`.

### Comparison Table

| Version | Avg input tokens (actual) | Avg output tokens (actual) | Est. cost per 1,000 questions (₹) | Avg latency (s) (actual) | Good answers (manual, out of 15) |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Baseline (`baseline.py`) | 1285.20 | 52.07 | ₹43.84 | 0.84 | 13/15 |
| Improved (`improved.py`, BM25 Top-3) | 330.07 | 55.93 | ₹20.30 | 0.90 | 15/15 |

### Pricing Assumptions & Cost Formula

- Model: `gemini-2.5-flash` (Google AI Studio standard paid-tier rates)
- Input rate: `$0.30` per 1,000,000 tokens
- Output rate: `$2.50` per 1,000,000 tokens (includes response and any thinking tokens)
- Exchange rate: `1 USD = ₹85`

```text
Est. cost per 1,000 questions (₹) = ((Avg Input * 1,000 / 1,000,000) * 0.30 + (Avg Output * 1,000 / 1,000,000) * 2.50) * 85
```

### Key Findings

- **Actual measurements vs. manual grading**: Token counts and latencies come directly from the Gemini API usage metadata in [`results_baseline.json`](part-b-brew-buddy/results_baseline.json) and [`results_improved.json`](part-b-brew-buddy/results_improved.json). Answer quality (`13/15` vs. `15/15`) was manually audited against [`eval/expected.md`](part-b-brew-buddy/eval/expected.md).
- **74.32% input token reduction**: Average input tokens fell from `1,285.20` to `330.07` because `BM25Retriever` sends only the top 3 matching knowledge base entries (and `0` entries for off-topic queries such as IPL).
- **53.69% cost reduction**: Estimated cost per 1,000 queries dropped from `₹43.84` to `₹20.30` (computed from unrounded averages). Total cost dropped less than input tokens (`53.69%` vs. `74.32%`) because output tokens cost 8.33× more per token than input tokens (`$2.50` vs. `$0.30`), and responses remained ~52–56 tokens.
- **Prompt improvement (`Q10` fix)**: Even though BM25 retrieved `kb-004.txt` at rank #1 for `Q10` (angry delayed-order customer), the original `SYSTEM_PROMPT` did not instruct the model to state shipping timelines. Adding `IMPROVED_SYSTEM_PROMPT` in `improved.py` raised quality from `14/15` to `15/15` (including both `1–2 business days` dispatch and `3–7 business days` delivery), while `baseline.py` remained untouched at `13/15` (`Q05` and `Q10` failed).
- **Rubric note on `Q04`**: `eval/expected.md` notes `(1:16 ratio)` under `Q04` (French Press), whereas `kb-011.txt` specifies `1:16` for Pour-Over (`15 g / 250 ml` for French Press is `1:16.67`). Neither version was penalized for omitting `1:16`.
- **Latency**: Both runs averaged under 1 second (`0.84 s` Baseline vs. `0.90 s` Improved). End-to-end latency is driven mainly by Gemini API network round-trips unless paired with caching or fixed-intent routing.

### Bonus: Expanding to Dubai (Multi-Country Support)

To support Dubai (`AED` pricing, local delivery SLAs, and English/Arabic customers) without duplicating code:

1. Split `kb/` into `kb/global/` (shared brewing, storage, caffeine, and safety rules) and `kb/regions/{in,ae}/` (country-specific pricing, couriers, delivery SLAs, and support contacts).
2. Store region metadata (`currency`, `support_email`, `whatsapp`, `shipping_days`, `supported_languages`) in a `regions.json` config and scope retrieval to `kb/global/*` plus `kb/regions/{region}/*`.
3. Update the system prompt to respond in the customer's language (English or Arabic) and extend `SYNONYM_MAP` or add lightweight multilingual embeddings so Arabic queries retrieve the right English/Arabic entries.

---

## Running Part A — Product Storefront & Offer Banner

The frontend lives in [`part-a-product-page/`](part-a-product-page/) and is built with React 19, plain JavaScript, Vite, CSS, and JSON.

### 1. Run Automated Tests

Executes unit tests for offer date filtering and Vite SSR render checks across all 4 product JSON files, the hero slider, and the Bag drawer.

```powershell
npm --prefix part-a-product-page test
```

### 2. Start Development Server

Launches the local Vite storefront (typically at `http://localhost:5173/`).

```powershell
npm --prefix part-a-product-page run dev
```

### 3. Build for Production

Bundles the static production assets into `part-a-product-page/dist/`.

```powershell
npm --prefix part-a-product-page run build
```

### Storefront Architecture

```text
part-a-product-page/
├── index.html
├── package.json
├── vite.config.js
├── public/images/                           # Studio product and hero slider images
├── src/
│   ├── App.jsx                              # Home/Product hash routing and Bag state
│   ├── data/
│   │   ├── home.json                        # Hero slider slides and brand craft pillars
│   │   ├── offers.json                      # Offer rules (BREW15 & Buy 2 Get 1 Free)
│   │   └── products/
│   │       ├── index.js                     # Exports all 4 product JSON configurations
│   │       ├── classic-cold-brew.json       # ₹540 / MRP ₹600 (200 ml × 6 pack)
│   │       ├── hazelnut-cold-brew.json      # ₹590 / MRP ₹650 (200 ml × 6 pack)
│   │       ├── coffee-beans.json            # ₹399 / MRP ₹450 (250 g pack)
│   │       └── instant-coffee.json          # ₹249 / MRP ₹299 (100 g jar)
│   ├── utils/offerUtils.js                  # Timezone-safe YYYY-MM-DD offer filtering
│   ├── components/                          # HeroSlider, HomePage, ProductCard, ProductPage, OfferBanner, BagDrawer, FaqAccordion, ReviewsSection
│   └── styles/main.css                      # Mobile-first CSS (375px + tablet + desktop)
└── tests/
    ├── offerUtils.test.mjs
    └── renderCheck.test.mjs
```

- **Reusable product template**: All copy, pricing, nutrition stats, benefits, ingredients, serving steps, 4 FAQs, and reviews live in `src/data/products/*.json`. Clicking any card on `HomePage` opens `#product/<id>` in `ProductPage` with zero hardcoded product details in JSX.
- **Date-controlled offer banner**: `src/data/offers.json` defines each offer's `startDate`, `endDate`, `couponCode`, and `active` flag. `offerUtils.js` formats dates as local `YYYY-MM-DD` strings to avoid UTC midnight drift and hides `OfferBanner` automatically outside active dates. Append `?date=YYYY-MM-DD` in the browser to preview states (`?date=2026-12-13` for `BREW15`, `?date=2027-01-05` for `Buy 2 Get 1 Free`, and `?date=2027-01-20` or `?date=2026-11-20` to verify the banner hides).

### Bonus: Safe Live Release & Rollback

1. **Preview**: Deploy `vite build` output to a staging/preview URL and check both mobile (`375px`) and desktop layouts, product switching, and active/expired offer dates.
2. **Test**: Run `npm --prefix part-a-product-page test` and verify zero browser console errors before merging.
3. **Rollback**: Disable any broken promotion immediately by toggling `"active": false` in `offers.json`, or revert the static deployment/Git commit in one step if a UI regression occurs.

---

## What I Would Improve With Another Week

- **Automated SLA guardrails (Part B)**: Add lightweight post-generation assertions to confirm critical timelines and policies (such as shipping SLAs or refund windows) are never omitted on new edge-case queries.
- **Hybrid Hinglish retrieval (Part B)**: Pair `BM25Retriever` with lightweight multilingual embeddings as a fallback when lexical overlap is low so new Hinglish phrasing works without manual `SYNONYM_MAP` updates.
- **FAQ caching & rate-limit resilience (Part B)**: Cache frequent normalized queries and add `429` exponential backoff for the Gemini 15-RPM free tier.
- **Python unit tests (Part B)**: Add `unittest` coverage for `retriever.py` and `evaluate.py`.
- **Browser E2E & persistence (Part A)**: Add Playwright tests for `375px` layout (`scrollWidth <= innerWidth`), slider navigation, and `?date=` states; persist `bagItems` in `localStorage`; and convert product photos to WebP.

# AI Notes

Genuine issues caught and engineering decisions made while building the Daily Brew assignment with AI assistance. All entries reflect actual events observed during development.

## AI Mistakes Caught and Fixed

### 1. Pure-English BM25 failed on Hinglish and synonym queries (`Q11` and `Q12`)

- **What happened**: The initial BM25 implementation in `part-b-brew-buddy/retriever.py` returned `kb-002.txt` and `kb-012.txt` instead of `kb-001.txt` for `Q11` (*"Cold brew kholne ke baad fridge mein kitne din chalega?"*), because `kb-001.txt` uses `"refrigerated"` and `"opened"` rather than `"fridge"` and `"kholne"`. Similarly, `Q12` (*"Bhai ghar pe cold brew kaise banate hain..."*) missed `kb-002.txt` (`"home"` / `"make"`).
- **How it was caught and fixed**: Ran `retriever.py` locally across all 15 questions before calling Gemini, inspected the retrieved entry IDs per question, and added `SYNONYM_MAP` plus Hinglish stopwords in `part-b-brew-buddy/retriever.py`. Re-running confirmed `kb-001` ranked #1 for `Q11` and `kb-002` ranked #2 for `Q12`.

### 2. Inconsistent manual grading on `Q10` and a rubric mismatch on `Q04`

- **What happened**: Initially `part-b-brew-buddy/evaluate.py` hardcoded `15/15` for both versions, and in the next pass marked Baseline `Q10` as `Pass` while marking Improved `Q10` as `Fail`—even though Baseline `Q10` also omitted the required `1–2 business days` shipping timeline. Additionally, `part-b-brew-buddy/eval/expected.md` listed `(1:16 ratio)` under `Q04` (French Press), whereas `part-b-brew-buddy/kb/kb-011.txt` specifies `1:16` only for Pour-Over (`15 g / 250 ml` for French Press).
- **How it was caught and fixed**: Caught during manual review against `eval/expected.md` and `kb-011.txt`. Updated `evaluate.py` and `README.md` so both `Q10` answers were marked `Fail` consistently (`13/15` Baseline vs. `14/15` Improved prior to later fixing Improved `Q10` via `IMPROVED_SYSTEM_PROMPT`), and flagged the `Q04` rubric note without penalizing French Press answers.

### 3. Hardcoded shipping copy inside reusable `ProductPage.jsx`

- **What happened**: The first draft of `part-a-product-page/src/components/ProductPage.jsx` included a hardcoded `<p className="shipping-note">Free standard shipping on prepaid orders above ₹499...</p>` string in JSX instead of reading all product and store copy from JSON.
- **How it was caught and fixed**: Caught while reviewing `ProductPage.jsx` against the rule prohibiting hardcoded product content in React components. Moved `shippingNote` into the product JSON files (`classic-cold-brew.json`, `hazelnut-cold-brew.json`, `coffee-beans.json`, `instant-coffee.json`) and rendered it from the `product` prop.

## Decision Made Against an AI Suggestion

### Enforced strict parity on `Q10` (`13/15` vs. `14/15`) instead of a lenient `Pass (borderline)`

- **Context**: During the Part B manual audit, the AI suggested marking Baseline `Q10` as `Pass (borderline)` because it mentioned the `3–7 business days` delivery window and offered support handoff, even though it omitted the `1–2 business days` shipping timeline.
- **Decision and reason**: Rejected the lenient grade and marked Baseline `Q10` as `Fail` so both versions are judged against the exact same criteria in `part-b-brew-buddy/eval/expected.md`, which requires both shipping and delivery timelines.

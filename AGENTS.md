# AGENTS.md — AI Coding Instructions

Project instructions and guardrails for the **Daily Brew** Tech Intern take-home assignment.

## Project Scope

1. **Part B (`part-b-brew-buddy/`) — Mandatory**: Brew Buddy AI customer assistant with a 18-entry knowledge base (`kb/`), baseline script (`baseline.py`), 15-question evaluation suite (`eval/`), BM25 retrieval optimization (`retriever.py`, `improved.py`), interactive `--chat` mode, and comparison metrics (`evaluate.py`).
2. **Part A (`part-a-product-page/`)**: JSON-driven React storefront (`HomePage`, `HeroSlider`, `ProductPage`, `BagDrawer`) and date-controlled `OfferBanner` (`offers.json`, `offerUtils.js`).
3. **Part C (`part-c-order-tracker/`) — Skipped**: Optional CSV/Python CLI order tracker omitted per the assignment's *"Part B + either Part A or Part C"* scope.

## Development Order

Work strictly phase by phase:

1. **Phase 1**: Read the assignment PDF, verify environment, and set up project structure.
2. **Phase 2**: Implement, test, and benchmark Part B before starting Part A.
3. **Phase 3**: Implement and test Part A.
4. **Phase 4**: Optional Part C *(skipped)*.
5. **Phase 5**: Final review, documentation check, session log export, and interview prep.

## Coding Conventions

- Keep code modular, readable, and beginner-friendly.
- Use minimal dependencies: `google-genai` and `python-dotenv` for Python; React, Vite, plain CSS, and JSON for Part A.
- Preserve the starter code structure in `part-b-brew-buddy/baseline.py` (`load_kb()`, `SYSTEM_PROMPT`, `call_llm(system, user)`, `answer(question)`, `results_baseline.json`).
- Handle errors explicitly (missing `.env` variables, API errors, missing/malformed files).
- Write concise docstrings and comments explaining *why* non-obvious logic exists.

## Guardrails

- Never commit `.env`, API keys, `venv/`, `node_modules/`, or `dist/`.
- Never invent or fabricate evaluation metrics, token counts, latencies, or AI mistakes in `AI_NOTES.md`.
- Never hardcode product details inside React components; load all product and offer data from JSON.
- Never use Flask, Express, Node backends, or databases for Part C initially.
- Never generate the whole project at once; implement and test each stage incrementally.

## Run Commands

### Part B

- Test BM25 retrieval (offline): `.\venv\Scripts\python.exe part-b-brew-buddy\retriever.py`
- Run baseline evaluation: `.\venv\Scripts\python.exe part-b-brew-buddy\baseline.py`
- Run improved evaluation: `.\venv\Scripts\python.exe part-b-brew-buddy\improved.py`
- Start interactive chat: `.\venv\Scripts\python.exe part-b-brew-buddy\improved.py --chat`
- Print comparison summary (offline): `.\venv\Scripts\python.exe part-b-brew-buddy\evaluate.py`

### Part A

- Run automated tests: `npm --prefix part-a-product-page test`
- Start dev server: `npm --prefix part-a-product-page run dev`
- Build production bundle: `npm --prefix part-a-product-page run build`

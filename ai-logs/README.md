# AI Session Logs

This directory contains exported session transcripts from the AI coding tools used to build the Daily Brew assignment.

## Included Transcripts

- [`session-antigravity-part-b-and-part-a.jsonl`](session-antigravity-part-b-and-part-a.jsonl) — Exported Antigravity session log covering project setup, **Part B** (Brew Buddy KB, baseline, BM25 retrieval, `Q10` prompt fix, `--chat`), and **Part A** (React storefront, hero slider, product JSONs, Bag drawer, and date-based offer banner).

## How to Add or Update Logs

- **Antigravity / Gemini**: Copy or export the session transcript into a `.jsonl`, `.md`, or `.txt` file in this directory.
- **Claude Code**: Run `/export` in a session and save the exported file inside `ai-logs/`.
- **Codex / Cursor**: Export or paste the session history into a markdown or text file inside `ai-logs/`.

Before committing, verify that no API keys, passwords, or `.env` values appear in any log file.

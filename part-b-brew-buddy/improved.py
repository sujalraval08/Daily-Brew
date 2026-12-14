"""Retrieval-optimized Brew Buddy assistant.

Instead of sending all 18 KB entries on every request (like baseline.py),
this script uses BM25 retrieval (retriever.py) to select only the top 3
most relevant KB entries and sends only those to the same Gemini model.
"""

from pathlib import Path
import json
import sys
import time

from baseline import call_llm
from retriever import BM25Retriever, load_kb_entries

BASE_DIR = Path(__file__).resolve().parent
TOP_K = 3

IMPROVED_SYSTEM_PROMPT = """You are Brew Buddy, the friendly assistant for Daily Brew coffee.
Answer ONLY using the knowledge base below, including all relevant numbers, rules, and timelines from the retrieved entries.
For order status or delayed-delivery questions, empathize calmly, state the standard shipping/delivery timelines from the knowledge base, ask for the order number, and offer to hand over to support—never guess a specific order status.
If the answer is not in the knowledge base, say you are not sure and offer to connect the customer to the support team.
Never give medical advice.

KNOWLEDGE BASE:
{kb}
"""

# Build the BM25 index once at startup so per-question retrieval stays fast.
_RETRIEVER = BM25Retriever(load_kb_entries())


def format_retrieved_kb(hits) -> str:
    """Format only the retrieved KB entries for inclusion in the system prompt."""
    if not hits:
        return "(No relevant knowledge base entries found.)"
    return "\n\n".join(entry.raw_text for entry, _ in hits)


def answer(question: str, top_k: int = TOP_K) -> dict:
    """Answer one question using only the top-k retrieved KB entries."""
    start = time.time()
    hits = _RETRIEVER.retrieve(question, top_k=top_k)
    kb_context = format_retrieved_kb(hits)

    text, tok_in, tok_out = call_llm(
        IMPROVED_SYSTEM_PROMPT.format(kb=kb_context), question
    )
    return {
        "question": question,
        "answer": text,
        "retrieved_ids": [entry.entry_id for entry, _ in hits],
        "input_tokens": tok_in,
        "output_tokens": tok_out,
        "latency_s": round(time.time() - start, 2),
    }


def run_batch_eval() -> None:
    """Run all 15 evaluation questions and write results_improved.json."""
    questions_path = BASE_DIR / "eval" / "questions.txt"
    results_path = BASE_DIR / "results_improved.json"

    with open(questions_path, encoding="utf-8") as f:
        questions = [q.strip() for q in f if q.strip()]

    results = []
    for idx, q in enumerate(questions, start=1):
        print(f"[{idx}/{len(questions)}] Running improved: {q[:60]}...")
        results.append(answer(q))

    with open(results_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    print("done:", len(results), "questions")


def chat_cli() -> None:
    """Run an interactive terminal chat loop without touching saved benchmark files."""
    print("Brew Buddy interactive CLI (BM25 Top-3). Type 'exit' or 'quit' to stop.")
    while True:
        try:
            question = input("\nYou: ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\nGoodbye!")
            break

        if not question:
            continue
        if question.lower() in {"exit", "quit", "q"}:
            print("Goodbye!")
            break

        try:
            result = answer(question)
        except Exception as exc:
            print(f"Error calling Brew Buddy: {exc}")
            continue

        kb_ids = ", ".join(result["retrieved_ids"]) or "none"
        print(f"\nBrew Buddy: {result['answer']}")
        print(
            f"[KB: {kb_ids} | tokens: {result['input_tokens']} in / "
            f"{result['output_tokens']} out | {result['latency_s']}s]"
        )


if __name__ == "__main__":
    if "--chat" in sys.argv[1:]:
        chat_cli()
    else:
        run_batch_eval()

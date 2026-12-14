"""Baseline Brew Buddy assistant (naive full-KB prompt).

Preserves the starter code structure from the assignment PDF:
- load_kb()
- SYSTEM_PROMPT
- call_llm(system, user) -> (answer_text, input_tokens, output_tokens)
- answer(question)
- Saves results to results_baseline.json
"""

from pathlib import Path
import glob
import json
import os
import time

from dotenv import load_dotenv
from google import genai
from google.genai import types

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent

# Load environment variables from root .env if present.
load_dotenv(ROOT_DIR / ".env")

_CLIENT = None


def _get_client() -> genai.Client:
    """Create and cache a Gemini API client using GEMINI_API_KEY."""
    global _CLIENT
    if _CLIENT is not None:
        return _CLIENT

    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "your_gemini_api_key_here":
        raise RuntimeError(
            "GEMINI_API_KEY is missing or still set to the placeholder in .env."
        )

    _CLIENT = genai.Client(api_key=api_key)
    return _CLIENT


def load_kb():
    """Load all knowledge base files from kb/ in sorted order."""
    text = ""
    kb_pattern = str(BASE_DIR / "kb" / "*")
    for path in sorted(glob.glob(kb_pattern)):
        if Path(path).is_file():
            with open(path, encoding="utf-8") as f:
                text += f.read().strip() + "\n\n"
    return text


SYSTEM_PROMPT = """You are Brew Buddy, the friendly assistant for Daily Brew coffee.
Answer ONLY using the knowledge base below. If the answer is not in it, say you are not sure and offer to connect the customer to the support team.
Never give medical advice.

KNOWLEDGE BASE:
{kb}
"""


def call_llm(system, user):
    """Call Gemini with system prompt + user question.

    Returns:
        tuple[str, int, int]: (answer_text, input_tokens, output_tokens)
    """
    model_name = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash"
    client = _get_client()

    response = client.models.generate_content(
        model=model_name,
        contents=user,
        config=types.GenerateContentConfig(
            system_instruction=system,
            temperature=0.2,
        ),
    )

    answer_text = (response.text or "").strip()
    usage = response.usage_metadata
    input_tokens = int(getattr(usage, "prompt_token_count", 0) or 0)
    # Include thinking tokens if reported by Gemini 2.5 models, since output pricing covers both.
    candidates_tokens = int(getattr(usage, "candidates_token_count", 0) or 0)
    thoughts_tokens = int(getattr(usage, "thoughts_token_count", 0) or 0)
    output_tokens = candidates_tokens + thoughts_tokens

    return answer_text, input_tokens, output_tokens


def answer(question):
    """Answer one customer question using the entire knowledge base."""
    kb = load_kb()
    start = time.time()
    text, tok_in, tok_out = call_llm(SYSTEM_PROMPT.format(kb=kb), question)
    return {
        "question": question,
        "answer": text,
        "input_tokens": tok_in,
        "output_tokens": tok_out,
        "latency_s": round(time.time() - start, 2),
    }


if __name__ == "__main__":
    questions_path = BASE_DIR / "eval" / "questions.txt"
    results_path = BASE_DIR / "results_baseline.json"

    with open(questions_path, encoding="utf-8") as f:
        questions = [q.strip() for q in f if q.strip()]

    results = []
    for idx, q in enumerate(questions, start=1):
        print(f"[{idx}/{len(questions)}] Running baseline: {q[:60]}...")
        results.append(answer(q))

    with open(results_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    print("done:", len(results), "questions")

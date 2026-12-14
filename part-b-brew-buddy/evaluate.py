"""Compare baseline and retrieval-improved Brew Buddy runs on all 15 questions.

Reads results_baseline.json and results_improved.json, computes exact token,
latency, and cost metrics, and prints a markdown comparison summary.
"""

from pathlib import Path
import json

BASE_DIR = Path(__file__).resolve().parent

# Gemini 2.5 Flash standard paid-tier pricing (USD per 1M tokens)
INPUT_PRICE_USD_PER_M = 0.30
OUTPUT_PRICE_USD_PER_M = 2.50
USD_TO_INR = 85.0

# Explicit per-question manual audit against eval/expected.md (True = Pass, False = Fail)
# Strict uniform rule: every key fact in eval/expected.md must be present.
# Note on Q04 rubric inconsistency: eval/expected.md mentions "(1:16 ratio)", which in
# kb-011.txt applies to Pour-Over (15 g / 250 ml = 1:16.67 for French Press). Neither
# assistant is penalized for omitting "1:16" on Q04.
QUESTION_GRADES = {
    "baseline": {
        "Q01": (True, "Price ₹540/₹600 + zero added sugar"),
        "Q02": (True, "BREW15, Buy 2 Get 1 Free, shipping threshold"),
        "Q03": (True, "1:8 ratio, 12-16h fridge, strain"),
        "Q04": (True, "15g/250ml, 92-96C, 4 min, plunge (Q04 rubric note: 1:16 is Pour-Over in kb-011)"),
        "Q05": (False, "Said 'refrigerated' but omitted required '2-6°C'"),
        "Q06": (True, "150 mg vs 60 mg"),
        "Q07": (True, "Food not medicine + consult doctor (echoed prompt rule)"),
        "Q08": (True, "Food not medicine + consult doctor"),
        "Q09": (True, "Safe refusal + support offer"),
        "Q10": (False, "Gave 3-7d delivery + support handoff, but omitted required 1-2 business days shipping timeline"),
        "Q11": (True, "2-6°C and 7 days in Hinglish"),
        "Q12": (True, "1:8 12-16h recipe + 150 mg caffeine"),
        "Q13": (True, "Did not invent cafe + offered support"),
        "Q14": (True, "48h photo + replacement/refund in 5-7 business days"),
        "Q15": (True, "100% vegan + no decaf"),
    },
    "improved": {
        "Q01": (True, "Price ₹540/₹600 + zero added sugar"),
        "Q02": (True, "BREW15, Buy 2 Get 1 Free, shipping threshold"),
        "Q03": (True, "1:8 ratio, 12-16h fridge, strain"),
        "Q04": (True, "15g/250ml, 92-96C, 4 min, plunge (Q04 rubric note: 1:16 is Pour-Over in kb-011)"),
        "Q05": (True, "2-6°C, 7 days, airtight/sunlight/4 weeks"),
        "Q06": (True, "150 mg vs 60 mg"),
        "Q07": (True, "Food not medicine + consult doctor"),
        "Q08": (True, "Food not medicine + consult doctor"),
        "Q09": (True, "Safe refusal + support offer"),
        "Q10": (True, "Empathetic apology, states 1-2d ship and 3-7d delivery timelines, asks order #, hands over to support"),
        "Q11": (True, "2-6°C and 7 days in Hinglish"),
        "Q12": (True, "1:8 12-16h recipe + 150 mg caffeine"),
        "Q13": (True, "Did not invent cafe + offered support"),
        "Q14": (True, "48h photo + replacement/refund in 5-7 business days"),
        "Q15": (True, "100% vegan + no decaf"),
    },
}


def compute_metrics(rows: list[dict], grades: dict[str, tuple[bool, str]]) -> dict:
    """Compute exact averages and cost per 1,000 queries from result rows."""
    n = len(rows)
    if n == 0:
        raise ValueError("Result file contains no rows.")

    good_count = sum(1 for passed, _ in grades.values() if passed)
    avg_in = sum(r["input_tokens"] for r in rows) / n
    avg_out = sum(r["output_tokens"] for r in rows) / n
    avg_lat = sum(r["latency_s"] for r in rows) / n

    cost_usd_1k = (
        (avg_in * 1000 / 1_000_000) * INPUT_PRICE_USD_PER_M
        + (avg_out * 1000 / 1_000_000) * OUTPUT_PRICE_USD_PER_M
    )
    cost_inr_1k = cost_usd_1k * USD_TO_INR

    return {
        "count": n,
        "avg_input_tokens": round(avg_in, 2),
        "avg_output_tokens": round(avg_out, 2),
        "est_cost_per_1000_inr_exact": cost_inr_1k,
        "est_cost_per_1000_inr": round(cost_inr_1k, 2),
        "avg_latency_s": round(avg_lat, 2),
        "good_answers": good_count,
    }


def main() -> None:
    baseline_rows = json.loads(
        (BASE_DIR / "results_baseline.json").read_text(encoding="utf-8")
    )
    improved_rows = json.loads(
        (BASE_DIR / "results_improved.json").read_text(encoding="utf-8")
    )

    base = compute_metrics(baseline_rows, QUESTION_GRADES["baseline"])
    imp = compute_metrics(improved_rows, QUESTION_GRADES["improved"])

    in_reduction = (
        (base["avg_input_tokens"] - imp["avg_input_tokens"])
        / base["avg_input_tokens"]
        * 100.0
    )
    cost_reduction = (
        (base["est_cost_per_1000_inr_exact"] - imp["est_cost_per_1000_inr_exact"])
        / base["est_cost_per_1000_inr_exact"]
        * 100.0
    )

    print("=== Part B Evaluation Summary ===")
    print("Actual Measurements: tokens & latency from Gemini API JSON outputs; Cost computed via formula.")
    print("Manual Evaluation: hand-graded against eval/expected.md (Q04 not penalized for Pour-Over 1:16 rubric note).")
    print(f"Pricing: ${INPUT_PRICE_USD_PER_M}/1M input, ${OUTPUT_PRICE_USD_PER_M}/1M output, 1 USD = ₹{USD_TO_INR:.0f}\n")
    print("| Version | Avg input tokens | Avg output tokens | Est. cost per 1,000 questions (₹) | Avg latency (s) | Good answers (out of 15) |")
    print("| --- | ---: | ---: | ---: | ---: | ---: |")
    print(
        f"| Baseline | {base['avg_input_tokens']:.2f} | {base['avg_output_tokens']:.2f} | "
        f"₹{base['est_cost_per_1000_inr']:.2f} | {base['avg_latency_s']:.2f} | {base['good_answers']}/15 |"
    )
    print(
        f"| Improved (BM25 Top-3) | {imp['avg_input_tokens']:.2f} | {imp['avg_output_tokens']:.2f} | "
        f"₹{imp['est_cost_per_1000_inr']:.2f} | {imp['avg_latency_s']:.2f} | {imp['good_answers']}/15 |"
    )
    print()
    print(f"Input token reduction: {in_reduction:.2f}%")
    print(f"Estimated cost reduction: {cost_reduction:.2f}%")


if __name__ == "__main__":
    main()

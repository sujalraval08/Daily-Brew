"""Simple, pure-Python BM25 retriever for Daily Brew knowledge base entries.

Ranks individual files in kb/ and returns only the top-k relevant entries
so we do not have to send the entire knowledge base to the LLM.
"""

from collections import Counter
from dataclasses import dataclass
from pathlib import Path
import glob
import math
import re

BASE_DIR = Path(__file__).resolve().parent

# Common filler words ignored so matching focuses on meaningful terms.
STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "but", "by", "can", "do",
    "does", "for", "from", "have", "has", "how", "i", "if", "in", "is", "it",
    "me", "my", "no", "not", "of", "on", "or", "our", "so", "that", "the",
    "their", "there", "this", "to", "us", "was", "we", "what", "when",
    "where", "which", "who", "will", "with", "you", "your",
    # Common Hinglish grammar/filler words
    "aur", "baad", "bhai", "ek", "hai", "hain", "hota", "ka", "kaise",
    "ke", "ki", "ko", "kya", "mein", "pe", "se",
}

# Lightweight synonym & Hinglish-to-English expansion so lexical BM25
# still matches common customer phrasing (e.g. "fridge" -> "refrigerated").
SYNONYM_MAP = {
    "fridge": ["refrigerated"],
    "refrigerator": ["refrigerated"],
    "kholne": ["opened", "opening"],
    "khol": ["opened"],
    "din": ["days"],
    "ghar": ["home"],
    "banate": ["make", "brewing"],
    "banaye": ["make", "brewing"],
    "chalega": ["finish", "days", "fresh"],
    "kitna": ["many", "much"],
    "kitne": ["many", "days"],
    "raat": ["bedtime", "sleep"],
    "peena": ["drink"],
    "sasta": ["price", "offers"],
    "discount": ["offers", "coupon"],
    "offer": ["offers", "coupon"],
    "refund": ["refund", "returns"],
    "damaged": ["broken", "leaking"],
}


@dataclass
class KBEntry:
    """Represents a single knowledge base document loaded from kb/."""

    entry_id: str
    topic: str
    raw_text: str
    tokens: list[str]


def tokenize(text: str, expand_synonyms: bool = False) -> list[str]:
    """Lowercase text, split into alphanumeric tokens, and remove stopwords."""
    words = re.findall(r"[a-z0-9]+", text.lower())
    base_tokens = [w for w in words if w not in STOPWORDS and len(w) > 1]
    if not expand_synonyms:
        return base_tokens

    expanded = list(base_tokens)
    for token in base_tokens:
        if token in SYNONYM_MAP:
            expanded.extend(SYNONYM_MAP[token])
    return expanded


def load_kb_entries(kb_dir: Path | None = None) -> list[KBEntry]:
    """Load each file in kb/ as a separate searchable KBEntry."""
    target_dir = kb_dir or (BASE_DIR / "kb")
    entries: list[KBEntry] = []

    for path_str in sorted(glob.glob(str(target_dir / "*"))):
        path = Path(path_str)
        if not path.is_file():
            continue

        raw_text = path.read_text(encoding="utf-8").strip()
        entry_id = path.stem
        topic = ""
        for line in raw_text.splitlines():
            if line.lower().startswith("id:"):
                entry_id = line.split(":", 1)[1].strip()
            elif line.lower().startswith("topic:"):
                topic = line.split(":", 1)[1].strip()

        entries.append(
            KBEntry(
                entry_id=entry_id,
                topic=topic,
                raw_text=raw_text,
                tokens=tokenize(raw_text),
            )
        )

    return entries


class BM25Retriever:
    """Lightweight BM25 ranker implemented with Python's standard library."""

    def __init__(self, entries: list[KBEntry], k1: float = 1.5, b: float = 0.75):
        self.entries = entries
        self.k1 = k1
        self.b = b
        self.doc_count = len(entries)
        self.doc_freqs = [Counter(entry.tokens) for entry in entries]
        self.doc_lens = [len(entry.tokens) for entry in entries]
        self.avg_doc_len = (
            sum(self.doc_lens) / self.doc_count if self.doc_count > 0 else 1.0
        )

        # Document frequency: how many KB entries contain each term.
        df: Counter[str] = Counter()
        for freq_map in self.doc_freqs:
            for term in freq_map:
                df[term] += 1

        # Standard BM25 IDF with +1 smoothing so rare terms stay positive.
        self.idf: dict[str, float] = {}
        for term, count in df.items():
            self.idf[term] = math.log(
                1.0 + (self.doc_count - count + 0.5) / (count + 0.5)
            )

    def score_entry(self, query_tokens: list[str], idx: int) -> float:
        """Compute BM25 relevance score for one KB entry."""
        if not query_tokens or self.doc_lens[idx] == 0:
            return 0.0

        score = 0.0
        freq_map = self.doc_freqs[idx]
        doc_len = self.doc_lens[idx]

        for term in query_tokens:
            if term not in freq_map:
                continue
            tf = freq_map[term]
            idf = self.idf.get(term, 0.0)
            numerator = tf * (self.k1 + 1.0)
            denominator = tf + self.k1 * (
                1.0 - self.b + self.b * (doc_len / self.avg_doc_len)
            )
            score += idf * (numerator / denominator)

        return score

    def retrieve(self, query: str, top_k: int = 3) -> list[tuple[KBEntry, float]]:
        """Return up to top_k KB entries with positive BM25 scores."""
        query_tokens = tokenize(query, expand_synonyms=True)
        scored = []
        for idx, entry in enumerate(self.entries):
            score = self.score_entry(query_tokens, idx)
            if score > 0.0:
                scored.append((entry, round(score, 4)))

        scored.sort(key=lambda item: item[1], reverse=True)
        return scored[:top_k]


if __name__ == "__main__":
    retriever = BM25Retriever(load_kb_entries())
    questions_path = BASE_DIR / "eval" / "questions.txt"
    with open(questions_path, encoding="utf-8") as f:
        questions = [q.strip() for q in f if q.strip()]

    for i, q in enumerate(questions, start=1):
        hits = retriever.retrieve(q, top_k=3)
        hit_summary = ", ".join(f"{e.entry_id}({e.topic}:{s})" for e, s in hits)
        print(f"Q{i:02d}: {q}")
        print(f"   -> {hit_summary or 'NO MATCH'}")

"""
Data Loader — Load and clean government-dataset.csv for tender evaluation.
"""

import re
import pandas as pd
import numpy as np


def load_and_clean(csv_path: str = "dataset/government-dataset.csv") -> pd.DataFrame:
    """
    Load CSV dataset and apply cleaning steps:
    - Remove null rows
    - Remove duplicates
    - Normalize text (lowercase, strip whitespace, fix formatting)
    - Clean awarded_amt (ensure numeric)
    """
    print(f"[LOAD] Reading {csv_path}...")
    df = pd.read_csv(csv_path, encoding="utf-8")
    print(f"  Raw rows: {len(df)}")

    # ── Remove nulls ──
    before = len(df)
    df = df.dropna(subset=["tender_description", "awarded_amt", "supplier_name"])
    dropped_null = before - len(df)

    # ── Remove duplicates ──
    before = len(df)
    df = df.drop_duplicates(subset=["tender_no."], keep="first")
    dropped_dup = before - len(df)

    # ── Clean awarded_amt ──
    df["awarded_amt"] = pd.to_numeric(df["awarded_amt"], errors="coerce")
    df = df[df["awarded_amt"] > 0]  # remove zero / negative / NaN

    # ── Normalize text columns ──
    text_cols = ["tender_description", "agency", "supplier_name", "tender_detail_status"]
    for col in text_cols:
        df[col] = df[col].astype(str).str.strip()
        df[col] = df[col].apply(_normalize_text)

    # ── Reset index ──
    df = df.reset_index(drop=True)

    print(f"  Dropped null: {dropped_null}")
    print(f"  Dropped dups: {dropped_dup}")
    print(f"  Clean rows: {len(df)}")
    return df


def _normalize_text(text: str) -> str:
    """Lowercase, collapse whitespace, remove special chars."""
    text = text.lower().strip()
    text = re.sub(r"\s+", " ", text)          # collapse whitespace
    text = re.sub(r"[^\w\s.,;:()/&-]", "", text)  # keep basic punctuation
    return text


def build_input_text(row: pd.Series) -> str:
    """
    Convert a dataset row into structured input text for the model.
    Format: "tender: <desc> agency: <agency> supplier: <supplier> amount: <amt> status: <status>"
    """
    desc = str(row.get("tender_description", "unknown tender"))
    agency = str(row.get("agency", "unknown"))
    supplier = str(row.get("supplier_name", "unknown"))
    amount = row.get("awarded_amt", 0)
    status = str(row.get("tender_detail_status", "unknown"))
    date = str(row.get("award_date", "unknown"))

    # Format amount nicely
    if isinstance(amount, (int, float)) and not np.isnan(amount):
        amt_str = f"{amount:,.0f}"
    else:
        amt_str = "0"

    return (
        f"tender: {desc} "
        f"agency: {agency} "
        f"supplier: {supplier} "
        f"awarded amount: {amt_str} "
        f"status: {status} "
        f"date: {date}"
    )


def prepare_texts(df: pd.DataFrame) -> list[str]:
    """Build structured input texts for all rows."""
    texts = df.apply(build_input_text, axis=1).tolist()
    print(f"[TEXT] Built {len(texts)} input texts")
    print(f"  Sample: {texts[0][:120]}...")
    return texts


# ── CLI test ─────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    df = load_and_clean()
    texts = prepare_texts(df)
    print(f"\n[OK] {len(texts)} samples ready for training")
    print(f"  Columns: {list(df.columns)}")
    print(f"  Amt range: {df['awarded_amt'].min():.0f} – {df['awarded_amt'].max():.0f}")

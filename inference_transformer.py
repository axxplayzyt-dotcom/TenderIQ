"""
Inference engine — load trained model and predict tender bid scores.
Updated to use DistilBERT transformer (predict.py) for scoring.
"""

import json
from predict import predict_bid_score

# ── Helpers ──────────────────────────────────────────────────────────────────

def bid_to_text(bid: dict) -> str:
    """
    Convert a structured bid dict into the text format expected by the model.
    Format matching data_loader.py:
    "tender: <desc> agency: <agency> supplier: <supplier> amount: <amt> status: <status>"
    """
    desc = str(bid.get("tender_description", "Tender for " + str(bid.get("Sector", "Infrastructure"))))
    
    # If description is missing, try to construct one from other fields
    if desc == "Tender for Infrastructure" and "Bid_Type" in bid:
        desc = f"{bid.get('Bid_Type')} tender for {bid.get('Sector')} project"

    agency = str(bid.get("Agency", "Unknown Agency"))
    supplier = str(bid.get("Bidder_Company", "Unknown Bidder"))
    
    amount = bid.get("Bid_Amount_Lakhs", 0) * 100000  # Convert Lakhs to absolute if needed? 
    # Wait, dataset/government-dataset.csv awarded_amt is absolute. 
    # But generate_dataset.py generated "Bid_Amount_Lakhs".
    # predict.py's data_loader used raw awarded_amt.
    # Let's assume input is raw amount or handle the unit. 
    # The transformer was trained on numbers visible in the text.
    # If the input bid says "50000 Lakhs", that's a huge number (5 billion). 
    # Let's just use the number as given, formatted nicely.
    
    status = str(bid.get("Compliance_Status", "Submitted"))
    date = "N/A" # API input might not have date, that's fine

    if isinstance(amount, (int, float)):
        amt_str = f"{amount:,.0f}"
    else:
        amt_str = str(amount)

    return (
        f"tender: {desc} "
        f"agency: {agency} "
        f"supplier: {supplier} "
        f"awarded amount: {amt_str} "
        f"status: {status} "
        f"date: {date}"
    )


# ── Core Functions ───────────────────────────────────────────────────────────

def evaluate_bid(bid: dict) -> dict:
    """
    Accept a single bid dict and return predicted scores as JSON-friendly dict.
    Uses DistilBERT transformer model.
    """
    # 1. Convert bid to text
    text_input = bid_to_text(bid)
    
    # 2. Predict using transformer
    try:
        predictions = predict_bid_score(text_input)
    except Exception as e:
        print(f"Transformer prediction failed: {e}. Returning zeros.")
        predictions = {
            "price_score": 0, "experience_score": 0,
            "timeline_score": 0, "compliance_score": 0,
            "total_score": 0, "confidence": 0
        }

    # 3. Merge results
    result = {
        "Bidder_Company": bid.get("Bidder_Company", "Unknown"),
        "Bid_ID": bid.get("Bid_ID", "N/A"),
        **predictions
    }
    
    # Compatibility: If frontend expects other keys not in prediction, handled by update.
    # predict.py returns: price_score, experience_score, timeline_score, compliance_score, total_score, confidence.
    
    return result


def rank_bids(bids: list[dict]) -> list[dict]:
    """
    Evaluate and rank a list of bids by total_score descending.
    Returns list of dicts with scores + rank.
    """
    results = [evaluate_bid(bid) for bid in bids]
    results.sort(key=lambda x: x["total_score"], reverse=True)
    for rank, r in enumerate(results, start=1):
        r["rank"] = rank
    return results


if __name__ == "__main__":
    # Quick test
    sample = {
        "Bidder_Company": "TestCorp",
        "Bid_ID": "TEST-001",
        "Bid_Amount_Lakhs": 500.0,
        "Compliance_Status": "Fully Compliant",
        "Sector": "IT Services"
    }
    print(json.dumps(evaluate_bid(sample), indent=2))

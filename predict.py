"""
Inference Function — predict tender bid scores from text using the trained
DistilBERT model.

Usage:
    from predict import predict_bid_score
    result = predict_bid_score("Provision of IT services for government agency...")

Returns:
    {
        "price_score": 72.3,
        "experience_score": 65.1,
        "timeline_score": 58.9,
        "compliance_score": 80.2,
        "total_score": 69.4,
        "confidence": 0.85
    }
"""

import os
import json
import numpy as np
import torch
import torch.nn as nn

MODEL_DIR = "model"
_model = None
_tokenizer = None
_config = None


class TenderScoreModel(nn.Module):
    """DistilBERT + regression head (must match training architecture)."""

    def __init__(self, model_name: str, num_scores: int = 5):
        super().__init__()
        from transformers import DistilBertModel
        self.distilbert = DistilBertModel.from_pretrained(model_name)
        hidden_size = self.distilbert.config.hidden_size

        self.regressor = nn.Sequential(
            nn.Dropout(0.2),
            nn.Linear(hidden_size, 256),
            nn.ReLU(),
            nn.Dropout(0.1),
            nn.Linear(256, num_scores),
        )

    def forward(self, input_ids, attention_mask):
        outputs = self.distilbert(input_ids=input_ids, attention_mask=attention_mask)
        cls_output = outputs.last_hidden_state[:, 0, :]
        scores = self.regressor(cls_output)
        return scores


def _load_model():
    """Load model, tokenizer, and config (lazy singleton)."""
    global _model, _tokenizer, _config

    if _model is not None:
        return

    from transformers import DistilBertTokenizer

    # Load config
    config_path = os.path.join(MODEL_DIR, "config.json")
    if not os.path.exists(config_path):
        raise FileNotFoundError(
            f"Model config not found at {config_path}. Run train_transformer.py first."
        )

    with open(config_path) as f:
        _config = json.load(f)

    # Load tokenizer
    _tokenizer = DistilBertTokenizer.from_pretrained(MODEL_DIR)

    # Load model
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model = TenderScoreModel(
        _config["model_name"],
        num_scores=_config["num_scores"],
    )
    weights_path = os.path.join(MODEL_DIR, "weights.bin")
    model.load_state_dict(
        torch.load(weights_path, map_location=device, weights_only=True)
    )
    model.to(device)
    model.eval()
    _model = model

    print(f"[PREDICT] Model loaded from {MODEL_DIR} on {device}")


def predict_bid_score(text: str) -> dict:
    """
    Predict evaluation scores for tender bid text.

    Args:
        text: Free-form tender description text.

    Returns:
        Dictionary with price_score, experience_score, timeline_score,
        compliance_score, total_score, and confidence.
    """
    _load_model()

    device = next(_model.parameters()).device
    max_len = _config["max_len"]
    label_min = np.array(_config["label_min"])
    label_max = np.array(_config["label_max"])
    label_range = label_max - label_min
    label_range[label_range == 0] = 1.0

    # Tokenize
    encoding = _tokenizer(
        text,
        max_length=max_len,
        padding="max_length",
        truncation=True,
        return_tensors="pt",
    )
    input_ids = encoding["input_ids"].to(device)
    attention_mask = encoding["attention_mask"].to(device)

    # Predict
    with torch.no_grad():
        preds_norm = _model(input_ids, attention_mask).cpu().numpy()[0]

    # Denormalize
    preds = preds_norm * label_range + label_min
    preds = np.clip(preds, 0, 100)

    # Confidence: based on how well predictions fall in expected range
    in_range = np.all((preds >= 5) & (preds <= 95))
    spread = np.std(preds)
    confidence = round(min(0.95, max(0.4, 0.85 - spread * 0.005 + (0.1 if in_range else 0))), 2)

    score_cols = _config["score_columns"]
    result = {col: round(float(preds[i]), 1) for i, col in enumerate(score_cols)}
    result["confidence"] = confidence

    return result


# ── CLI test ─────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import json as _json

    test_texts = [
        "Provision of IT infrastructure maintenance and support services for Ministry of Education. "
        "Supplier: TechVista Solutions. Amount: 250000. Status: Awarded.",

        "Emergency repair of flood-damaged roads in northern region. "
        "Agency: Public Works Department. Urgent timeline required.",

        "Annual supply of office equipment and stationery for government departments. "
        "Certified ISO 9001 supplier with 15 years experience.",
    ]

    for i, text in enumerate(test_texts):
        result = predict_bid_score(text)
        print(f"\n--- Test {i+1} ---")
        print(f"  Input: {text[:80]}...")
        print(f"  Result: {_json.dumps(result, indent=4)}")

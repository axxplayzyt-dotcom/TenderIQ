"""
Model Evaluation — compute metrics and generate loss curve plot.

Run:  python evaluate_model.py
"""

import os
import json
import numpy as np
import torch
from torch.utils.data import DataLoader

from data_loader import load_and_clean, prepare_texts
from label_generator import generate_labels
from train_transformer import (
    TenderScoreModel, TenderDataset, MODEL_DIR,
    SCORE_COLS, DEVICE, MAX_SAMPLES,
)

try:
    import matplotlib
    matplotlib.use("Agg")  # non-interactive backend
    import matplotlib.pyplot as plt
    HAS_MPL = True
except ImportError:
    HAS_MPL = False


def evaluate():
    # ── Load config ──
    config_path = os.path.join(MODEL_DIR, "config.json")
    with open(config_path) as f:
        config = json.load(f)

    model_name = config["model_name"]
    max_len = config["max_len"]
    label_min = np.array(config["label_min"])
    label_max = np.array(config["label_max"])
    label_range = label_max - label_min
    label_range[label_range == 0] = 1.0
    history = config.get("training_history", {})

    # ── Load model ──
    print(f"[LOAD] Loading model from {MODEL_DIR}...")
    from transformers import DistilBertTokenizer
    tokenizer = DistilBertTokenizer.from_pretrained(MODEL_DIR)
    model = TenderScoreModel(model_name, num_scores=len(SCORE_COLS))
    model.load_state_dict(torch.load(os.path.join(MODEL_DIR, "weights.bin"),
                                      map_location=DEVICE, weights_only=True))
    model.to(DEVICE)
    model.eval()

    # ── Load validation data ──
    print("[DATA] Preparing validation data...")
    df = load_and_clean()
    df = generate_labels(df)
    if MAX_SAMPLES and len(df) > MAX_SAMPLES:
        df = df.sample(n=MAX_SAMPLES, random_state=42).reset_index(drop=True)

    texts = prepare_texts(df)
    labels = df[SCORE_COLS].values.astype(np.float32)
    labels_norm = (labels - label_min) / label_range

    # Use last 20% as validation
    val_start = int(len(texts) * 0.8)
    val_texts = texts[val_start:]
    val_labels = labels[val_start:]
    val_labels_norm = labels_norm[val_start:]

    dataset = TenderDataset(val_texts, val_labels_norm, tokenizer, max_len)
    loader = DataLoader(dataset, batch_size=16)

    # ── Predict ──
    all_preds = []
    with torch.no_grad():
        for batch in loader:
            input_ids = batch["input_ids"].to(DEVICE)
            attention_mask = batch["attention_mask"].to(DEVICE)
            preds = model(input_ids, attention_mask)
            all_preds.append(preds.cpu().numpy())

    preds_norm = np.concatenate(all_preds, axis=0)
    # Denormalize
    preds = preds_norm * label_range + label_min

    # ── Metrics ──
    print(f"\n{'='*55}")
    print(f"  EVALUATION RESULTS (Validation set: {len(val_labels)} samples)")
    print(f"{'='*55}")

    maes = {}
    r2s = {}
    for i, col in enumerate(SCORE_COLS):
        mae = np.mean(np.abs(preds[:, i] - val_labels[:, i]))
        ss_res = np.sum((val_labels[:, i] - preds[:, i]) ** 2)
        ss_tot = np.sum((val_labels[:, i] - val_labels[:, i].mean()) ** 2)
        r2 = 1 - (ss_res / (ss_tot + 1e-8))
        maes[col] = mae
        r2s[col] = r2
        print(f"  {col:25s}  MAE = {mae:6.2f}    R² = {r2:6.3f}")

    overall_mae = np.mean(list(maes.values()))
    overall_r2 = np.mean(list(r2s.values()))
    print(f"  {'OVERALL':25s}  MAE = {overall_mae:6.2f}    R² = {overall_r2:6.3f}")
    print(f"{'='*55}")

    # ── Loss Curve ──
    if HAS_MPL and history.get("train_loss"):
        _plot_loss_curve(history)

    return maes, r2s


def _plot_loss_curve(history):
    """Save training/validation loss curve."""
    fig, ax = plt.subplots(figsize=(8, 5))
    epochs = range(1, len(history["train_loss"]) + 1)

    ax.plot(epochs, history["train_loss"], "o-", color="#6366f1",
            linewidth=2, markersize=6, label="Train Loss")
    ax.plot(epochs, history["val_loss"], "s-", color="#f87171",
            linewidth=2, markersize=6, label="Val Loss")

    ax.set_xlabel("Epoch", fontsize=12)
    ax.set_ylabel("MSE Loss", fontsize=12)
    ax.set_title("Training & Validation Loss", fontsize=14, fontweight="bold")
    ax.legend(fontsize=11)
    ax.grid(True, alpha=0.3)
    ax.set_xticks(list(epochs))

    path = os.path.join(MODEL_DIR, "loss_curve.png")
    fig.tight_layout()
    fig.savefig(path, dpi=150)
    plt.close(fig)
    print(f"\n[PLOT] Loss curve saved → {path}")


if __name__ == "__main__":
    evaluate()

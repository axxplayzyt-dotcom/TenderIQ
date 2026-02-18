"""
DistilBERT Training Pipeline for Tender Evaluation.

Trains a multi-output regression model that predicts 5 evaluation scores
from tender bid text.

Run:  python train_transformer.py
"""

import os
import json
import time
import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader, random_split
from transformers import (
    DistilBertTokenizer,
    DistilBertModel,
    get_linear_schedule_with_warmup,
)

from data_loader import load_and_clean, prepare_texts
from label_generator import generate_labels

# ── Config ───────────────────────────────────────────────────────────────────
MODEL_NAME = "distilbert-base-uncased"
MAX_LEN = 128
BATCH_SIZE = 16
EPOCHS = 3
LR = 2e-5
WEIGHT_DECAY = 0.01
WARMUP_RATIO = 0.1
VAL_SPLIT = 0.2
MODEL_DIR = "model"
SCORE_COLS = ["price_score", "experience_score", "timeline_score",
              "compliance_score", "total_score"]
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Use a subset for faster training on CPU
MAX_SAMPLES = 5000  # set to None to use full dataset


# ── Dataset ──────────────────────────────────────────────────────────────────

class TenderDataset(Dataset):
    """PyTorch Dataset wrapping tokenized tender texts + score labels."""

    def __init__(self, texts: list[str], labels: np.ndarray, tokenizer, max_len: int):
        self.texts = texts
        self.labels = labels
        self.tokenizer = tokenizer
        self.max_len = max_len

    def __len__(self):
        return len(self.texts)

    def __getitem__(self, idx):
        encoding = self.tokenizer(
            self.texts[idx],
            max_length=self.max_len,
            padding="max_length",
            truncation=True,
            return_tensors="pt",
        )
        return {
            "input_ids": encoding["input_ids"].squeeze(0),
            "attention_mask": encoding["attention_mask"].squeeze(0),
            "labels": torch.tensor(self.labels[idx], dtype=torch.float32),
        }


# ── Model ────────────────────────────────────────────────────────────────────

class TenderScoreModel(nn.Module):
    """DistilBERT + regression head for 5-score prediction."""

    def __init__(self, model_name: str, num_scores: int = 5):
        super().__init__()
        self.distilbert = DistilBertModel.from_pretrained(model_name)
        hidden_size = self.distilbert.config.hidden_size  # 768

        self.regressor = nn.Sequential(
            nn.Dropout(0.2),
            nn.Linear(hidden_size, 256),
            nn.ReLU(),
            nn.Dropout(0.1),
            nn.Linear(256, num_scores),
        )

    def forward(self, input_ids, attention_mask):
        outputs = self.distilbert(input_ids=input_ids, attention_mask=attention_mask)
        cls_output = outputs.last_hidden_state[:, 0, :]  # [CLS] token
        scores = self.regressor(cls_output)
        return scores


# ── Training Loop ────────────────────────────────────────────────────────────

def train():
    print(f"[CONFIG] Device: {DEVICE}")
    print(f"[CONFIG] Model: {MODEL_NAME}")
    print(f"[CONFIG] Epochs: {EPOCHS}, Batch: {BATCH_SIZE}, LR: {LR}")
    print(f"[CONFIG] Max sequence length: {MAX_LEN}")
    print()

    # ── Step 1: Load and prepare data ──
    df = load_and_clean()
    df = generate_labels(df)

    if MAX_SAMPLES and len(df) > MAX_SAMPLES:
        print(f"\n[SAMPLE] Using {MAX_SAMPLES} of {len(df)} rows for faster training")
        df = df.sample(n=MAX_SAMPLES, random_state=42).reset_index(drop=True)

    texts = prepare_texts(df)
    labels = df[SCORE_COLS].values.astype(np.float32)

    # Normalize labels to 0-1 range for training stability
    label_min = labels.min(axis=0)
    label_max = labels.max(axis=0)
    label_range = label_max - label_min
    label_range[label_range == 0] = 1.0  # avoid division by zero
    labels_norm = (labels - label_min) / label_range

    # ── Step 2: Tokenizer ──
    print(f"\n[TOKENIZER] Loading {MODEL_NAME} tokenizer...")
    tokenizer = DistilBertTokenizer.from_pretrained(MODEL_NAME)

    # ── Step 3: Create dataset and split ──
    dataset = TenderDataset(texts, labels_norm, tokenizer, MAX_LEN)
    val_size = int(len(dataset) * VAL_SPLIT)
    train_size = len(dataset) - val_size
    train_ds, val_ds = random_split(dataset, [train_size, val_size],
                                     generator=torch.Generator().manual_seed(42))

    train_loader = DataLoader(train_ds, batch_size=BATCH_SIZE, shuffle=True)
    val_loader = DataLoader(val_ds, batch_size=BATCH_SIZE)

    print(f"[SPLIT] Train: {train_size} | Val: {val_size}")

    # ── Step 4: Model ──
    print(f"\n[MODEL] Loading {MODEL_NAME}...")
    model = TenderScoreModel(MODEL_NAME, num_scores=len(SCORE_COLS))
    model.to(DEVICE)

    # ── Step 5: Optimizer and scheduler ──
    optimizer = torch.optim.AdamW(model.parameters(), lr=LR, weight_decay=WEIGHT_DECAY)
    total_steps = len(train_loader) * EPOCHS
    warmup_steps = int(total_steps * WARMUP_RATIO)
    scheduler = get_linear_schedule_with_warmup(
        optimizer, num_warmup_steps=warmup_steps, num_training_steps=total_steps
    )

    criterion = nn.MSELoss()

    # ── Step 6: Training ──
    history = {"train_loss": [], "val_loss": []}
    best_val_loss = float("inf")

    print(f"\n{'='*60}")
    print(f"  TRAINING START — {total_steps} total steps, {warmup_steps} warmup")
    print(f"{'='*60}\n")

    for epoch in range(EPOCHS):
        epoch_start = time.time()

        # ── Train ──
        model.train()
        train_losses = []
        for batch_idx, batch in enumerate(train_loader):
            input_ids = batch["input_ids"].to(DEVICE)
            attention_mask = batch["attention_mask"].to(DEVICE)
            targets = batch["labels"].to(DEVICE)

            optimizer.zero_grad()
            predictions = model(input_ids, attention_mask)
            loss = criterion(predictions, targets)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            scheduler.step()

            train_losses.append(loss.item())

            if (batch_idx + 1) % 50 == 0:
                print(f"  Epoch {epoch+1}/{EPOCHS} | "
                      f"Batch {batch_idx+1}/{len(train_loader)} | "
                      f"Loss: {loss.item():.4f}")

        avg_train_loss = np.mean(train_losses)

        # ── Validate ──
        model.eval()
        val_losses = []
        with torch.no_grad():
            for batch in val_loader:
                input_ids = batch["input_ids"].to(DEVICE)
                attention_mask = batch["attention_mask"].to(DEVICE)
                targets = batch["labels"].to(DEVICE)
                predictions = model(input_ids, attention_mask)
                loss = criterion(predictions, targets)
                val_losses.append(loss.item())

        avg_val_loss = np.mean(val_losses)
        elapsed = time.time() - epoch_start

        history["train_loss"].append(avg_train_loss)
        history["val_loss"].append(avg_val_loss)

        print(f"\n  Epoch {epoch+1}/{EPOCHS} complete in {elapsed:.1f}s")
        print(f"  Train Loss: {avg_train_loss:.4f} | Val Loss: {avg_val_loss:.4f}")

        # Save best model
        if avg_val_loss < best_val_loss:
            best_val_loss = avg_val_loss
            _save_model(model, tokenizer, label_min, label_max, history)
            print(f"  ✓ New best model saved (val_loss={best_val_loss:.4f})")
        print()

    print(f"{'='*60}")
    print(f"  TRAINING COMPLETE — Best val_loss: {best_val_loss:.4f}")
    print(f"{'='*60}")

    return model, tokenizer, history


def _save_model(model, tokenizer, label_min, label_max, history):
    """Save model weights, tokenizer, and config to MODEL_DIR."""
    os.makedirs(MODEL_DIR, exist_ok=True)

    # Save model weights
    torch.save(model.state_dict(), os.path.join(MODEL_DIR, "weights.bin"))

    # Save tokenizer
    tokenizer.save_pretrained(MODEL_DIR)

    # Save config
    config = {
        "model_name": MODEL_NAME,
        "max_len": MAX_LEN,
        "score_columns": SCORE_COLS,
        "label_min": label_min.tolist(),
        "label_max": label_max.tolist(),
        "num_scores": len(SCORE_COLS),
        "hidden_size": 768,
        "training_history": history,
    }
    with open(os.path.join(MODEL_DIR, "config.json"), "w") as f:
        json.dump(config, f, indent=2)


# ── Entry point ──────────────────────────────────────────────────────────────
if __name__ == "__main__":
    model, tokenizer, history = train()

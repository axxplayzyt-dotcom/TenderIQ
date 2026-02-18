"""
Train a Gradient Boosting model to predict tender bid evaluation scores.
Run: python train.py
"""

import json
import os
import joblib
import numpy as np
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.multioutput import MultiOutputRegressor
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import mean_absolute_error

# ── Config ───────────────────────────────────────────────────────────────────
DATASET_PATH = os.path.join("dataset", "dataset.json")
MODEL_DIR = "models"
MODEL_PATH = os.path.join(MODEL_DIR, "tender_model.pkl")
PREPROCESSOR_PATH = os.path.join(MODEL_DIR, "preprocessor.pkl")

FEATURE_COLS_NUMERIC = [
    "Estimated_Value_Lakhs",
    "Bid_Amount_Lakhs",
    "Bid_Deviation_Percent",
    "EMD_Amount_Lakhs",
    "Project_Duration_Months",
    "Years_of_Experience",
    "Past_Projects_Count",
    "Technical_Score",
    "Financial_Score",
    "Composite_Score",
]

FEATURE_COLS_CATEGORICAL = [
    "Sector",
    "Bid_Type",
    "Compliance_Status",
]

TARGET_COLS = [
    "price_score",
    "experience_score",
    "reliability_score",
    "timeline_score",
    "total_score",
]


def load_dataset(path: str) -> list[dict]:
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    print(f"[LOADED] {len(data)} samples from {path}")
    return data


def preprocess(data: list[dict]):
    """
    Returns:
        X : np.ndarray  — feature matrix
        y : np.ndarray  — target matrix
        artifacts : dict — encoders and scaler to save for inference
    """
    label_encoders = {}
    for col in FEATURE_COLS_CATEGORICAL:
        le = LabelEncoder()
        values = [row.get(col, "Unknown") for row in data]
        le.fit(values)
        label_encoders[col] = le

    rows_X = []
    rows_y = []

    for row in data:
        numeric_feats = [float(row.get(c, 0)) for c in FEATURE_COLS_NUMERIC]
        cat_feats = [
            label_encoders[c].transform([row.get(c, "Unknown")])[0]
            for c in FEATURE_COLS_CATEGORICAL
        ]
        cert_count = len(row.get("Certifications", []))
        numeric_feats.append(cert_count)

        rows_X.append(numeric_feats + cat_feats)
        rows_y.append([float(row.get(t, 0)) for t in TARGET_COLS])

    X = np.array(rows_X, dtype=np.float64)
    y = np.array(rows_y, dtype=np.float64)

    scaler = StandardScaler()
    X = scaler.fit_transform(X)

    feature_names = FEATURE_COLS_NUMERIC + ["Certifications_Count"] + FEATURE_COLS_CATEGORICAL

    artifacts = {
        "label_encoders": label_encoders,
        "scaler": scaler,
        "feature_names": feature_names,
        "numeric_cols": FEATURE_COLS_NUMERIC,
        "categorical_cols": FEATURE_COLS_CATEGORICAL,
        "target_cols": TARGET_COLS,
    }
    return X, y, artifacts


def train_model(X_train, y_train):
    """Train a MultiOutput Gradient Boosting Regressor."""
    base_model = GradientBoostingRegressor(
        n_estimators=200,
        max_depth=4,
        learning_rate=0.1,
        subsample=0.8,
        random_state=42,
    )
    model = MultiOutputRegressor(base_model)
    print("[TRAIN] Training model...")
    model.fit(X_train, y_train)
    return model


def evaluate_model(model, X_test, y_test):
    """Print per-target MAE."""
    y_pred = model.predict(X_test)
    print("\n[EVAL] Evaluation Results (Mean Absolute Error):")
    print("-" * 45)
    for i, col in enumerate(TARGET_COLS):
        mae = mean_absolute_error(y_test[:, i], y_pred[:, i])
        print(f"   {col:<22s} MAE = {mae:.2f}")
    overall = mean_absolute_error(y_test, y_pred, multioutput="uniform_average")
    print("-" * 45)
    print(f"   {'Overall':<22s} MAE = {overall:.2f}")
    return y_pred


def main():
    # 1. Load
    data = load_dataset(DATASET_PATH)

    # 2. Preprocess
    X, y, artifacts = preprocess(data)
    print(f"[OK] Feature matrix shape: {X.shape}")
    print(f"[OK] Target  matrix shape: {y.shape}")

    # 3. Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    print(f"[SPLIT] Train: {X_train.shape[0]} | Test: {X_test.shape[0]}")

    # 4. Train
    model = train_model(X_train, y_train)

    # 5. Evaluate
    evaluate_model(model, X_test, y_test)

    # 6. Save
    os.makedirs(MODEL_DIR, exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    joblib.dump(artifacts, PREPROCESSOR_PATH)
    print(f"\n[SAVED] Model saved       -> {MODEL_PATH}")
    print(f"[SAVED] Preprocessor saved -> {PREPROCESSOR_PATH}")


if __name__ == "__main__":
    main()

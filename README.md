# 🚀 AI Tender Evaluation Platform

An AI-powered system that reads tender bid documents, evaluates vendors using machine learning, scores and ranks them, and explains ranking decisions.

## 📁 Project Structure

```
project/
├── generate_dataset.py    # Generate 200 synthetic tender bid samples
├── train.py               # Train Gradient Boosting model
├── inference.py            # Load model & predict scores
├── explainer.py            # AI decision explanation engine
├── server.py               # FastAPI backend server
├── requirements.txt        # Python dependencies
├── README.md
├── dataset/
│   └── dataset.json        # 200 tender bid samples (auto-generated)
├── models/
│   ├── tender_model.pkl    # Trained model (auto-generated)
│   └── preprocessor.pkl    # Feature preprocessor (auto-generated)
└── frontend/
    ├── index.html          # Main UI page
    ├── style.css           # Dark glassmorphism theme
    └── app.js              # Frontend logic
```

## ⚡ Quick Start (3 Steps)

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Generate Dataset & Train Model
```bash
python generate_dataset.py
python train.py
```

### 3. Start the Server
```bash
uvicorn server:app --reload --port 8000
```

Open **http://localhost:8000** in your browser.

## 🎯 Features

| Feature | Description |
|---------|-------------|
| **Upload Bids** | Upload `.json` files with bid data |
| **AI Scoring** | Predicts price, experience, reliability, timeline, total scores |
| **Ranking** | Automatically ranks vendors by total score |
| **Chart** | Interactive stacked bar chart (Chart.js) |
| **AI Explanation** | Compare any two bidders — AI explains why one ranks higher |
| **Sample Data** | One-click demo with built-in sample bids |

## 📊 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |
| `POST` | `/evaluate` | Evaluate a single bid (JSON body) |
| `POST` | `/upload` | Upload a `.json` file with bids |
| `POST` | `/explain` | Compare two bids and get AI explanation |
| `GET` | `/` | Serve frontend UI |

## 🧠 How It Works

1. **Dataset**: 200 synthetic bids with realistic company data, pricing, experience, certifications
2. **Model**: Gradient Boosting Regressor (scikit-learn) predicts 5 scores from bid features
3. **Inference**: Loads trained model, transforms input features, returns structured scores
4. **Explanation**: Compares bids dimension-by-dimension, highlights advantages and generates recommendation

## 🔧 Tech Stack

- **Backend**: Python, FastAPI, scikit-learn, joblib
- **Frontend**: HTML5, CSS3, Vanilla JavaScript, Chart.js
- **ML Model**: GradientBoostingRegressor (MultiOutput)
- **Design**: Dark glassmorphism with gradient animations

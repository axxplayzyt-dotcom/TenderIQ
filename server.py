"""
FastAPI backend for the AI Tender Evaluation Platform.
Run: uvicorn server:app --reload --port 8000
"""

import json
import os
from fastapi import FastAPI, UploadFile, File, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from inference_transformer import evaluate_bid, rank_bids
from explainer import explain_ranking
from auth import register_user, login_user, get_user_from_token, add_review, get_reviews, mock_sso_login, generate_reset_link, reset_password

app = FastAPI(
    title="AI Tender Evaluation Platform",
    version="1.0.0",
    description="Evaluate, score, rank, and compare tender bids using ML.",
)

# ── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Auth Models & Routes ────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

class GoogleAuthRequest(BaseModel):
    token: str

@app.post("/auth/register")
def auth_register(req: RegisterRequest):
    if not req.name or len(req.name.strip()) < 2:
        raise HTTPException(status_code=400, detail="Name must be at least 2 characters")
    if not req.email or "@" not in req.email:
        raise HTTPException(status_code=400, detail="Invalid email address")
    if not req.password or len(req.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    result = register_user(req.name.strip(), req.email.strip().lower(), req.password)
    if "error" in result:
        raise HTTPException(status_code=409, detail=result["error"])
    return result

@app.post("/auth/login")
def auth_login(req: LoginRequest):
    if not req.email or not req.password:
        raise HTTPException(status_code=400, detail="Email and password are required")
    result = login_user(req.email.strip().lower(), req.password)
    if "error" in result:
        raise HTTPException(status_code=401, detail=result["error"])
    return result

class ForgotRequest(BaseModel):
    email: str

@app.post("/auth/forgot-password")
def auth_forgot(req: ForgotRequest):
    result = generate_reset_link(req.email)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

class ResetPasswordRequest(BaseModel):
    token: str
    email: str
    new_password: str

@app.post("/auth/reset-password")
def auth_reset_password(req: ResetPasswordRequest):
    if not req.new_password or len(req.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    result = reset_password(req.token, req.email.strip().lower(), req.new_password)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    return result

@app.post("/auth/sso/jan-parichay")
def auth_sso_mock():
    """Mock Jan Parichay SSO login."""
    return mock_sso_login()

@app.get("/auth/me")
def auth_me(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing token")
    token = authorization.split(" ")[1]
    user = get_user_from_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid token")
    return user

# ── Integrations ─────────────────────────────────────────────────────────────
import integrations

@app.get("/api/integrations")
def get_integrations():
    return integrations.get_all_status()

@app.get("/api/integrations/gstn/{gstin}")
def get_gstn(gstin: str):
    return integrations.lookup_gstin(gstin)

@app.get("/api/integrations/cin/{cin}")
def get_cin(cin: str):
    return integrations.lookup_cin(cin)

# ── Reviews ──────────────────────────────────────────────────────────────────
class ReviewRequest(BaseModel):
    tender_id: str
    score: float
    comment: str

@app.get("/api/reviews/{tender_id}")
def get_tender_reviews(tender_id: str):
    return get_reviews(tender_id)

@app.post("/api/reviews")
def post_review(review: ReviewRequest, authorization: str = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401)
    
    token = authorization.split(" ")[1]
    user = get_user_from_token(token)
    if not user:
        raise HTTPException(status_code=401)
        
    add_review(
        review.tender_id,
        user["id"],
        user["name"],
        review.score,
        review.comment
    )
    return {"status": "success"}


# ── Pydantic models ─────────────────────────────────────────────────────────
class BidInput(BaseModel):
    Bidder_Company: str = "Unknown"
    Bid_ID: str = "N/A"
    Estimated_Value_Lakhs: float = 0
    Bid_Amount_Lakhs: float = 0
    Bid_Deviation_Percent: float = 0
    EMD_Amount_Lakhs: float = 0
    Project_Duration_Months: int = 12
    Years_of_Experience: int = 5
    Past_Projects_Count: int = 3
    Certifications: list[str] = []
    Technical_Score: float = 50
    Financial_Score: float = 50
    Composite_Score: float = 50
    Sector: str = "Infrastructure"
    Bid_Type: str = "Open"
    Compliance_Status: str = "Fully Compliant"


class CompareRequest(BaseModel):
    bid_a: dict
    bid_b: dict


# ── Routes ───────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok", "service": "AI Tender Evaluation Platform"}


@app.post("/evaluate")
def evaluate(bid: BidInput):
    """Evaluate a single bid and return scores."""
    result = evaluate_bid(bid.model_dump())
    return result


@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    """
    Upload a JSON file containing one or more bids.
    Returns ranked evaluation results.
    """
    if not file.filename.endswith((".json", ".txt")):
        raise HTTPException(status_code=400, detail="Only .json or .txt files are accepted.")

    try:
        content = await file.read()
        data = json.loads(content.decode("utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError) as e:
        raise HTTPException(status_code=400, detail=f"Invalid JSON: {str(e)}")

    if isinstance(data, dict):
        data = [data]

    if not isinstance(data, list) or len(data) == 0:
        raise HTTPException(status_code=400, detail="File must contain a JSON array of bid objects or a single bid object.")

    results = rank_bids(data)
    return {"count": len(results), "results": results}


@app.post("/explain")
def explain(req: CompareRequest):
    """Compare two bids and return AI explanation."""
    explanation = explain_ranking(req.bid_a, req.bid_b)
    return {"explanation": explanation}


# ── Decision Assistant ───────────────────────────────────────────────────────

class AssistantQuery(BaseModel):
    message: str
    evaluation_data: list[dict]

@app.post("/assistant-query")
def assistant_query(req: AssistantQuery):
    """
    Mock AI Assistant for explaining tender results.
    Analyses the evaluation data and user query to provide a structured response.
    """
    from assistant import generate_response
    response = generate_response(req.message, req.evaluation_data)
    return {"response": response}


# ── Transformer-based evaluation ─────────────────────────────────────────────

class TransformerInput(BaseModel):
    text: str

@app.post("/evaluate-transformer")
def evaluate_transformer(inp: TransformerInput):
    """
    Evaluate tender text using the DistilBERT transformer model.
    POST /evaluate-transformer  {"text": "...tender description..."}
    """
    try:
        from predict import predict_bid_score
        result = predict_bid_score(inp.text)
        return result
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")



# ── Serve frontend ───────────────────────────────────────────────────────────
# Prefer React build; fall back to old vanilla frontend
REACT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "frontend-react", "dist")
LEGACY_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "frontend")

if os.path.isdir(REACT_DIR):
    # Serve React production build
    assets_dir = os.path.join(REACT_DIR, "assets")
    if os.path.isdir(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}")
    def serve_react(full_path: str):
        """Catch-all: serve React index.html for client-side routing."""
        file_path = os.path.join(REACT_DIR, full_path)
        if full_path and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(REACT_DIR, "index.html"))

elif os.path.isdir(LEGACY_DIR):
    app.mount("/static", StaticFiles(directory=LEGACY_DIR), name="static")

    @app.get("/")
    def serve_index():
        return FileResponse(os.path.join(LEGACY_DIR, "index.html"))

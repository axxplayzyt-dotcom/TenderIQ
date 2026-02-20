"""
Authentication module — SQLite user store, bcrypt passwords, JWT tokens, Google OAuth.
"""

import os
import sqlite3
import time
import bcrypt
import jwt

# ── Config ───────────────────────────────────────────────────────────────────
JWT_SECRET = os.getenv("JWT_SECRET", "tenderiq-secret-key-change-in-production")
JWT_ALGORITHM = "HS256"
JWT_EXPIRY = 60 * 60 * 24 * 7  # 7 days
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "users.db")




# ── Database ─────────────────────────────────────────────────────────────────

def _get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create users table if it doesn't exist."""
    conn = _get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            name        TEXT NOT NULL,
            email       TEXT UNIQUE NOT NULL,
            password    TEXT,
            provider    TEXT DEFAULT 'local',
            avatar      TEXT DEFAULT '',
            created_at  REAL DEFAULT (strftime('%s', 'now')),
            last_login  REAL
        )
    """)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS reviews (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            tender_id   TEXT NOT NULL,
            user_id     INTEGER,
            user_name   TEXT,
            score       REAL,
            comment     TEXT,
            timestamp   REAL DEFAULT (strftime('%s', 'now'))
        )
    """)
    conn.commit()
    conn.close()


# Initialize on import
init_db()


# ── Password ─────────────────────────────────────────────────────────────────

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def check_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8"))


# ── JWT ──────────────────────────────────────────────────────────────────────

def create_token(user_id: int, email: str, name: str) -> str:
    payload = {
        "sub": str(user_id),
        "email": email,
        "name": name,
        "iat": int(time.time()),
        "exp": int(time.time()) + JWT_EXPIRY,
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def verify_token(token: str) -> dict | None:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None


# ── User CRUD ────────────────────────────────────────────────────────────────

def register_user(name: str, email: str, password: str) -> dict:
    """Register a new local user. Returns user dict + token or error."""
    conn = _get_db()
    # Check existing
    existing = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
    if existing:
        conn.close()
        return {"error": "An account with this email already exists"}

    hashed = hash_password(password)
    cursor = conn.execute(
        "INSERT INTO users (name, email, password, provider) VALUES (?, ?, ?, 'local')",
        (name, email, hashed),
    )
    conn.commit()
    user_id = cursor.lastrowid
    conn.close()

    token = create_token(user_id, email, name)
    return {
        "token": token,
        "user": {"id": user_id, "name": name, "email": email, "provider": "local"},
    }


def login_user(email: str, password: str) -> dict:
    """Authenticate a local user. Returns user dict + token or error."""
    conn = _get_db()
    row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    conn.close()

    if not row:
        return {"error": "No account found with this email"}

    if row["provider"] != "local":
        return {"error": f"This account uses {row['provider']} login. Please sign in with {row['provider']}."}

    if not row["password"] or not check_password(password, row["password"]):
        return {"error": "Incorrect password"}

    # Update last login
    conn = _get_db()
    conn.execute("UPDATE users SET last_login = strftime('%s', 'now') WHERE id = ?", (row["id"],))
    conn.commit()
    conn.close()

    token = create_token(row["id"], row["email"], row["name"])
    return {
        "token": token,
        "user": {
            "id": row["id"],
            "name": row["name"],
            "email": row["email"],
            "provider": row["provider"],
            "avatar": row["avatar"] or "",
        },
    }









def get_user_from_token(token: str) -> dict | None:
    """Verify jwt token and return user info."""
    payload = verify_token(token)
    if not payload:
        return None
    return {
        "id": int(payload["sub"]),
        "name": payload["name"],
        "email": payload["email"],
    }

def generate_reset_link(email: str) -> dict:
    """Generate a demo reset link for the user."""
    conn = _get_db()
    row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    conn.close()
    
    if not row:
        return {"error": "No account found with this email"}
    
    # In a real app, generate a secure token and email it.
    # For demo, return the link to the frontend.
    token = f"reset-token-{int(time.time())}"
    link = f"http://localhost:5173/reset-password?token={token}"
    
    print(f"PASSWORD RESET LINK for {email}: {link}")
    return {"status": "success", "link": link}


def reset_password(token: str, email: str, new_password: str) -> dict:
    """Reset password using a demo reset token."""
    if not token or not token.startswith("reset-token-"):
        return {"error": "Invalid or expired reset token"}

    conn = _get_db()
    row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    if not row:
        conn.close()
        return {"error": "No account found with this email"}

    if row["provider"] != "local":
        conn.close()
        return {"error": f"This account uses {row['provider']} login. Password cannot be reset."}

    hashed = hash_password(new_password)
    conn.execute("UPDATE users SET password = ? WHERE email = ?", (hashed, email))
    conn.commit()
    conn.close()
    return {"status": "success"}


def mock_sso_login() -> dict:
    """Simulate SSO login for Jan Parichay. Creates/Logs in a demo officer."""
    conn = _get_db()
    email = "officer@janparichay.gov.in"
    row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    
    if not row:
        # Create user
        cursor = conn.execute(
            "INSERT INTO users (name, email, password, provider, avatar) VALUES (?, ?, ?, ?, ?)",
            ("Gov. Officer", email, "", "janparichay", "")
        )
        conn.commit()
        user_id = cursor.lastrowid
    else:
        user_id = row["id"]
        # Update login
        conn.execute("UPDATE users SET last_login = strftime('%s', 'now') WHERE id = ?", (user_id,))
        conn.commit()
    
    conn.close()
    
    token = create_token(user_id, email, "Gov. Officer")
    return {
        "token": token,
        "user": {
            "id": user_id,
            "name": "Gov. Officer",
            "email": email,
            "provider": "janparichay",
            "avatar": ""
        },
    }


# ── Reviews ──────────────────────────────────────────────────────────────────

def add_review(tender_id: str, user_id: int, user_name: str, score: float, comment: str):
    conn = _get_db()
    conn.execute(
        "INSERT INTO reviews (tender_id, user_id, user_name, score, comment) VALUES (?, ?, ?, ?, ?)",
        (tender_id, user_id, user_name, score, comment)
    )
    conn.commit()
    conn.close()
    return {"status": "success"}

def get_reviews(tender_id: str):
    conn = _get_db()
    rows = conn.execute(
        "SELECT * FROM reviews WHERE tender_id = ? ORDER BY timestamp DESC", 
        (tender_id,)
    ).fetchall()
    conn.close()
    return [dict(row) for row in rows]

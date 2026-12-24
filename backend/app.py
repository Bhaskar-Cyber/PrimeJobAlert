"""AlphaBetaCareers Flask + MySQL REST API (no Django)."""

import csv
import datetime
import hmac
import html
import io
import logging
import os
import re
import secrets
import smtplib
from email.message import EmailMessage
from pathlib import Path
from urllib.parse import urlparse

from dotenv import load_dotenv
from flask import Flask, Response, jsonify, request
from flask_cors import CORS
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from werkzeug.security import check_password_hash, generate_password_hash

from admin_panel import create_admin_blueprint
from db import (
    claim_admin_password,
    create_user,
    delete_content,
    delete_user_by_id,
    fetch_content_all,
    fetch_content_by_id,
    get_admin_config,
    get_user_by_email,
    get_user_by_id,
    insert_contact_message,
    insert_content,
    is_mysql_configured,
    list_alert_logs,
    list_audit_logs,
    list_contact_messages,
    list_users,
    log_audit_event,
    ping_database,
    search_updates,
    update_content,
    update_user_by_email,
    update_user_by_id,
    upsert_alert_log,
)
from recommendations import (
    matches_category,
    normalize_interests,
    recommend_jobs,
    summarize_categories,
)

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR.parent / ".env")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

DEBUG = os.environ.get("FLASK_DEBUG", "True").strip().lower() == "true"
SECRET_KEY = os.environ.get("FLASK_SECRET_KEY", "").strip() or secrets.token_urlsafe(48)

app = Flask(__name__)
app.config["SECRET_KEY"] = SECRET_KEY

_raw_origins = os.environ.get("CORS_ALLOWED_ORIGINS", "").strip()
_default_origins = "http://localhost:3000,http://127.0.0.1:3000"
ALLOWED_ORIGINS = [
    o.strip().rstrip("/")
    for o in (_raw_origins or _default_origins).split(",")
    if o.strip()
]

CORS(
    app,
    resources={r"/api/*": {"origins": ALLOWED_ORIGINS}},
    allow_headers=["Accept", "Authorization", "Content-Type", "X-Admin-Key"],
    methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    supports_credentials=False,
)

TOKEN_SALT = "alphabetacareers.auth.v1"
ADMIN_TOKEN_SALT = "alphabetacareers.admin.v1"
TOKEN_MAX_AGE = 60 * 60 * 24 * 7
ADMIN_TOKEN_MAX_AGE = 60 * 60 * 12
RESET_CODE_TTL_MINUTES = 15
ADMIN_COOKIE_NAME = "abc_admin_session"

EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
MOBILE_REGEX = re.compile(r"^[6-9]\d{9}$")

CATEGORY_LABEL_CLASSES = {
    "Latest Jobs": "text-success",
    "Admit Card": "text-light-primary",
    "Results": "text-light-secondary",
    "Answer Key": "text-light-tertiary",
    "Syllabus": "text-light-on-surface",
}
ALLOWED_CATEGORIES = set(CATEGORY_LABEL_CLASSES.keys())
ALLOWED_CONTENT_COLLECTIONS = {
    "updates",
    "jobs",
    "admit_cards",
    "results",
    "answer_keys",
    "syllabus",
}
DEFAULT_ALERT_PREFS = {
    "jobs": True,
    "admitCards": True,
    "results": True,
    "answerKeys": True,
    "syllabus": False,
}

_serializer = URLSafeTimedSerializer(SECRET_KEY)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _send_welcome_email(name, email, mobile="", interests=None):
    subject = "Welcome to AlphaBetaCareers.com!"
    interests_text = ", ".join(interests) if interests else "All Government Exams"
    site_url = os.environ.get("SITE_PUBLIC_URL", "").strip() or "http://localhost:3000"
    plain_body = (
        f"Hello {name},\n\n"
        f"Welcome to AlphaBetaCareers.com! Your account has been created successfully.\n\n"
        f"Account Summary:\n"
        f"- Email: {email}\n"
        f"- Mobile Alerts: {mobile if mobile else 'Not enabled'}\n"
        f"- Interests: {interests_text}\n\n"
        f"Visit {site_url} to explore verified government jobs, admit cards, results, answer keys, and syllabus PDFs.\n\n"
        f"If you did not create this account, please ignore this email.\n\n"
        f"— AlphaBetaCareers.com Team"
    )
    html_body = f"""<!doctype html><html><body style="font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;padding:24px;color:#0f172a">
      <div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden">
        <div style="background:linear-gradient(90deg,#0b1224,#1d4ed8);color:#fff;padding:20px 24px">
          <h2 style="margin:0;font-size:20px">Welcome to AlphaBetaCareers.com</h2>
        </div>
        <div style="padding:24px">
          <p style="margin-top:0">Hello <strong>{name}</strong>,</p>
          <p>Your account has been created successfully. You will now receive updates matching your preferences.</p>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 16px;margin:16px 0;font-size:14px">
            <div><strong>Email:</strong> {email}</div>
            <div><strong>Mobile Alerts:</strong> {mobile if mobile else 'Not enabled'}</div>
            <div><strong>Interests:</strong> {interests_text}</div>
          </div>
          <a href="{site_url}" style="display:inline-block;background:#1d4ed8;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:600">Browse Latest Jobs</a>
          <p style="margin-top:20px;font-size:12px;color:#64748b">If you did not create this account, you can safely ignore this message.</p>
        </div>
      </div></body></html>"""

    email_host = os.environ.get("EMAIL_HOST", "").strip()
    email_port = int(os.environ.get("EMAIL_PORT", "587").strip() or "587")
    email_user = os.environ.get("EMAIL_HOST_USER", "").strip()
    email_password = os.environ.get("EMAIL_HOST_PASSWORD", "")
    from_email = os.environ.get("DEFAULT_FROM_EMAIL", "").strip() or email_user or "no-reply@alphabetacareers.com"
    use_tls = os.environ.get("EMAIL_USE_TLS", "True").strip().lower() == "true"

    if not email_host:
        logger.info("[DEV WELCOME EMAIL] to=%s subject=%s", email, subject)
        return "queued_dev", "console", ""

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = from_email
    msg["To"] = email
    msg.set_content(plain_body)
    msg.add_alternative(html_body, subtype="html")
    try:
        with smtplib.SMTP(email_host, email_port, timeout=10) as smtp:
            if use_tls:
                smtp.starttls()
            if email_user and email_password:
                smtp.login(email_user, email_password)
            smtp.send_message(msg)
        return "sent", "smtp", ""
    except Exception as exc:
        logger.warning("Welcome email SMTP failed: %s", exc.__class__.__name__)
        return "failed", "smtp", exc.__class__.__name__


def _dispatch_welcome_messages(user):
    now_iso = datetime.datetime.now().astimezone().isoformat()
    name = str(user.get("name") or "User").strip()
    email = str(user.get("email") or "").strip().lower()
    mobile = str(user.get("mobile") or "").strip()
    sms_opt_in = bool(user.get("mobile_alerts_opt_in") and mobile)
    interests = list(user.get("job_interests") or [])

    email_status, email_provider, email_err = _send_welcome_email(name, email, mobile if sms_opt_in else "", interests)
    try:
        upsert_alert_log(
            {
                "job_id": "welcome-email",
                "job_title": "Welcome Email (Account Created)",
                "user_email": email,
                "mobile_masked": "EMAIL",
                "provider": email_provider,
                "status": email_status,
                "error": email_err,
                "created_at": now_iso,
                "updated_at": now_iso,
            }
        )
    except Exception:
        pass

    sms_status = "skipped"
    if sms_opt_in:
        sms_status = "queued_dev"
        logger.info(
            "[DEV WELCOME SMS] to=%s msg=Welcome to AlphaBetaCareers, %s! Your account is active.",
            _mask_mobile(mobile),
            name,
        )
        try:
            upsert_alert_log(
                {
                    "job_id": "welcome-sms",
                    "job_title": "Welcome SMS (Account Created)",
                    "user_email": email,
                    "mobile_masked": _mask_mobile(mobile),
                    "provider": os.environ.get("SMS_PROVIDER", "console").strip().lower() or "console",
                    "status": sms_status,
                    "error": "",
                    "created_at": now_iso,
                    "updated_at": now_iso,
                }
            )
        except Exception:
            pass

    log_audit_event(
        f"user:{user.get('id', '')}",
        "register_welcome_sent",
        "users",
        str(user.get("id", "")),
        f"email={email_status}, sms={sms_status}",
        now_iso,
    )
    return {"email": email_status, "sms": sms_status}


def _issue_auth_token(user_id, email):
    return _serializer.dumps(
        {"uid": str(user_id), "email": str(email).strip().lower()},
        salt=TOKEN_SALT,
    )


def _issue_admin_token(sub="admin"):
    return _serializer.dumps({"role": "admin", "sub": str(sub)}, salt=ADMIN_TOKEN_SALT)


def _get_bearer_token():
    header = str(request.headers.get("Authorization") or "").strip()
    if not header.lower().startswith("bearer "):
        return None
    return header[7:].strip() or None


def _verify_auth_request():
    token = _get_bearer_token()
    if not token:
        return None
    try:
        data = _serializer.loads(token, salt=TOKEN_SALT, max_age=TOKEN_MAX_AGE)
    except (BadSignature, SignatureExpired):
        return None
    email = str(data.get("email") or "").strip().lower()
    uid = str(data.get("uid") or "").strip()
    if not email or not uid:
        return None
    return {"uid": uid, "email": email}


def _verify_admin_token_value(token):
    if not token:
        return None
    try:
        data = _serializer.loads(token, salt=ADMIN_TOKEN_SALT, max_age=ADMIN_TOKEN_MAX_AGE)
    except (BadSignature, SignatureExpired):
        return None
    if data.get("role") != "admin":
        return None
    return {"role": "admin", "sub": str(data.get("sub") or "admin")}


def _is_admin_authorized():
    configured_key = os.environ.get("ADMIN_API_KEY", "").strip()
    provided_key = str(request.headers.get("X-Admin-Key") or "").strip()
    if configured_key and provided_key and hmac.compare_digest(configured_key, provided_key):
        return True
    if _verify_admin_token_value(_get_bearer_token()):
        return True
    return False


def _get_admin_mode():
    if os.environ.get("ADMIN_API_KEY", "").strip():
        return "env_key", None
    if not is_mysql_configured():
        return "unclaimed", None
    try:
        doc = get_admin_config()
    except Exception:
        return "unclaimed", None
    if doc and doc.get("password_hash"):
        return "claimed", doc
    return "unclaimed", None


def _json_body():
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


def _is_safe_http_url(raw_url):
    try:
        parsed = urlparse(str(raw_url or "").strip())
        return parsed.scheme in ("http", "https") and bool(parsed.netloc)
    except Exception:
        return False


def _normalize_mobile(raw_mobile):
    digits = re.sub(r"\D", "", str(raw_mobile or ""))
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    return digits if MOBILE_REGEX.match(digits) else ""


def _mask_mobile(mobile):
    digits = re.sub(r"\D", "", str(mobile or ""))
    return f"XXXXXX{digits[-4:]}" if len(digits) >= 4 else "XXXXXX"


def _neutralize_csv(value):
    text = str(value or "")
    if text and text[0] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + text
    return text


def _sanitize_interest_list(raw_value, fallback=""):
    source = raw_value if isinstance(raw_value, list) else ([fallback] if fallback else [])
    cleaned = []
    for entry in source[:20]:
        slug = re.sub(r"[^a-z0-9-]", "", str(entry or "").strip().lower().replace(" ", "-"))[:40]
        if slug and slug != "all" and slug not in cleaned:
            cleaned.append(slug)
    return cleaned


def _public_user(user):
    exam_interest = user.get("exam_interest", "")
    job_interests = _sanitize_interest_list(user.get("job_interests"), exam_interest)
    return {
        "id": str(user.get("id", "")),
        "email": user.get("email", ""),
        "name": user.get("name", ""),
        "mobile": user.get("mobile", ""),
        "examInterest": exam_interest or (job_interests[0] if job_interests else ""),
        "qualification": user.get("qualification", "any"),
        "location": user.get("location", "all"),
        "jobInterests": job_interests,
        "mobileAlertsOptIn": bool(user.get("mobile_alerts_opt_in", bool(user.get("mobile")))),
        "emailVerified": bool(user.get("email_verified", False)),
        "savedIds": list(user.get("saved_ids") or []),
        "alertPrefs": {**DEFAULT_ALERT_PREFS, **(user.get("alert_prefs") or {})},
    }


def _serialize_doc(doc):
    item = dict(doc)
    item["id"] = str(doc.get("id") or "")
    posted_at = item.get("postedAt") or item.get("created_at") or ""
    if posted_at:
        item["postedAt"] = posted_at
        item.setdefault("created_at", posted_at)
    return item


def _serialize_update(doc):
    category = doc.get("category", "Latest Jobs")
    return {
        "id": str(doc.get("id") or ""),
        "category": category,
        "href": doc.get("href", f"#{category.lower().replace(' ', '-')}"),
        "labelClass": doc.get(
            "labelClass", CATEGORY_LABEL_CLASSES.get(category, "text-light-on-surface")
        ),
        "text": doc.get("text", ""),
    }


def _db_unavailable():
    return (
        jsonify(
            {
                "error": "MySQL is not configured. Set MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE in .env."
            }
        ),
        503,
    )


def _db_error_response(exc):
    logger.warning("MySQL error: %s", exc.__class__.__name__)
    return (
        jsonify(
            {
                "error": "Could not connect to MySQL. Make sure MySQL is running and MYSQL_PASSWORD in .env is correct."
            }
        ),
        503,
    )


def _sanitize_content_payload(data, is_create=False):
    if not isinstance(data, dict):
        return None, "Request body must be a JSON object."
    allowed = {
        "id",
        "title",
        "organization",
        "badge",
        "badgeVariant",
        "sector",
        "authority",
        "state",
        "vacancies",
        "lastDate",
        "qualification",
        "summary",
        "officialUrl",
        "field1Label",
        "field1Value",
        "field1Tabular",
        "field2Label",
        "field2Value",
        "field2Class",
        "field3Label",
        "field3Value",
        "category",
        "href",
        "labelClass",
        "text",
        "is_active",
    }
    clean = {}
    for key, value in data.items():
        if key not in allowed:
            continue
        if key == "officialUrl" and value and not _is_safe_http_url(value):
            return None, "officialUrl must use http:// or https://."
        if key in ("is_active", "field1Tabular"):
            clean[key] = bool(value)
        else:
            clean[key] = str(value).strip()[:500]
    if is_create:
        if not clean.get("title") and not clean.get("text"):
            return None, "Provide either title or text for the new listing."
        clean.setdefault("is_active", True)
        clean.setdefault("created_at", datetime.datetime.now().astimezone().isoformat())
    return clean, None


# ---------------------------------------------------------------------------
# Root & Health API
# ---------------------------------------------------------------------------
@app.get("/")
def index():
    return jsonify(
        {
            "service": "AlphaBetaCareers Flask API",
            "status": "ok",
            "database": "mysql",
            "mysqlConfigured": is_mysql_configured(),
            "links": {
                "frontend": "http://localhost:3000",
                "ready": "/api/ready/",
                "health": "/api/health/",
                "jobs": "/api/jobs/",
                "adminPanel": "/admin-panel/",
            },
        }
    )


@app.get("/api/health/")
def health_check():
    return jsonify(
        {
            "status": "ok",
            "mode": "development" if DEBUG else "production",
            "backend": "flask",
            "database": "mysql",
            "mysqlConfigured": is_mysql_configured(),
        }
    )


@app.get("/api/ready/")
def readiness_check():
    ok, error_msg = ping_database()
    if not ok:
        return (
            jsonify(
                {
                    "status": "not_ready",
                    "backend": "flask",
                    "database": "mysql",
                    "mysqlConfigured": is_mysql_configured(),
                    "error": error_msg,
                }
            ),
            503,
        )
    return jsonify(
        {
            "status": "ready",
            "backend": "flask",
            "database": "mysql",
            "mysqlConfigured": True,
        }
    )


@app.get("/api/updates/")
def updates_list():
    if not is_mysql_configured():
        return _db_unavailable()
    try:
        docs = fetch_content_all("updates", active_only=True, limit=20)
        return jsonify({"updates": [_serialize_update(d) for d in docs]})
    except Exception as exc:
        return _db_error_response(exc)


@app.get("/api/jobs/")
def jobs_list():
    if not is_mysql_configured():
        return _db_unavailable()
    try:
        docs = fetch_content_all("jobs", active_only=True, limit=100)
        return jsonify({"jobs": [_serialize_doc(d) for d in docs]})
    except Exception as exc:
        return _db_error_response(exc)


@app.get("/api/jobs/categories/")
def jobs_categories():
    if not is_mysql_configured():
        return _db_unavailable()
    try:
        docs = fetch_content_all("jobs", active_only=True, limit=500)
        return jsonify({"categories": summarize_categories([_serialize_doc(d) for d in docs])})
    except Exception as exc:
        return _db_error_response(exc)


@app.get("/api/jobs/search/")
def jobs_search():
    if not is_mysql_configured():
        return _db_unavailable()
    query = (request.args.get("q") or "").strip().lower()[:120]
    category = (request.args.get("category") or request.args.get("sector") or "").strip().lower()
    state = (request.args.get("state") or "").strip().lower()
    qualification = (request.args.get("qualification") or "").strip().lower()
    try:
        page = max(1, int(request.args.get("page") or "1"))
    except ValueError:
        page = 1
    try:
        page_size = max(1, min(50, int(request.args.get("pageSize") or "20")))
    except ValueError:
        page_size = 20

    try:
        docs = [_serialize_doc(d) for d in fetch_content_all("jobs", active_only=True, limit=500)]
    except Exception as exc:
        return _db_error_response(exc)

    filtered = []
    for job in docs:
        if category and category != "all" and not matches_category(job, category):
            continue
        if state and state != "all":
            job_state = str(job.get("state") or "").strip().lower()
            if job_state and job_state != state:
                continue
        if qualification and qualification not in ("any", "all"):
            qual_hay = " ".join(str(job.get(k) or "") for k in ("qualification", "title", "summary")).lower()
            if qualification.replace("-", " ") not in qual_hay and qualification not in qual_hay:
                continue
        if query:
            hay = " ".join(
                str(job.get(k) or "")
                for k in ("title", "organization", "sector", "state", "qualification", "summary")
            ).lower()
            if query not in hay:
                continue
        filtered.append(job)

    total = len(filtered)
    start = (page - 1) * page_size
    return jsonify(
        {
            "jobs": filtered[start : start + page_size],
            "pagination": {
                "page": page,
                "pageSize": page_size,
                "total": total,
                "totalPages": max(1, (total + page_size - 1) // page_size),
            },
        }
    )


@app.get("/api/jobs/<item_id>/")
def job_detail(item_id):
    if not is_mysql_configured():
        return _db_unavailable()
    try:
        doc = fetch_content_by_id("jobs", item_id)
    except Exception as exc:
        return _db_error_response(exc)
    if not doc or not doc.get("is_active", True):
        return jsonify({"error": "Job not found."}), 404
    return jsonify({"job": _serialize_doc(doc)})


@app.get("/api/recommendations/")
def recommendations_view():
    if not is_mysql_configured():
        return _db_unavailable()
    profile = {}
    auth = _verify_auth_request()
    try:
        if auth:
            user = get_user_by_email(auth["email"])
            if user:
                profile = {
                    "qualification": user.get("qualification", "any"),
                    "location": user.get("location", "all"),
                    "job_interests": user.get("job_interests") or [],
                    "exam_interest": user.get("exam_interest", ""),
                }
        if request.args.get("qualification"):
            profile["qualification"] = str(request.args.get("qualification")).strip().lower()[:40]
        if request.args.get("location"):
            profile["location"] = str(request.args.get("location")).strip().lower()[:60]
        if request.args.get("interests"):
            profile["job_interests"] = normalize_interests(request.args.get("interests"))
        if request.args.get("skills"):
            profile["skills"] = normalize_interests(request.args.get("skills"))
        limit = max(1, min(50, int(request.args.get("limit") or "12")))
        min_score = max(0, min(100, int(request.args.get("minScore") or "0")))
        jobs = [_serialize_doc(d) for d in fetch_content_all("jobs", active_only=True, limit=500)]
    except Exception as exc:
        return _db_error_response(exc)

    results = recommend_jobs(jobs, profile=profile, limit=limit, min_score=min_score)
    return jsonify(
        {
            "engine": "deterministic-local-v1",
            "profileUsed": {
                "qualification": profile.get("qualification", "any"),
                "location": profile.get("location", "all"),
                "jobInterests": normalize_interests(profile.get("job_interests")),
                "skills": normalize_interests(profile.get("skills")),
            },
            "recommendations": results,
        }
    )


@app.get("/api/admit-cards/")
def admit_cards_list():
    if not is_mysql_configured():
        return _db_unavailable()
    try:
        return jsonify({"admitCards": [_serialize_doc(d) for d in fetch_content_all("admit_cards", True, 100)]})
    except Exception as exc:
        return _db_error_response(exc)


@app.get("/api/results/")
def results_list():
    if not is_mysql_configured():
        return _db_unavailable()
    try:
        return jsonify({"results": [_serialize_doc(d) for d in fetch_content_all("results", True, 100)]})
    except Exception as exc:
        return _db_error_response(exc)


@app.get("/api/answer-keys/")
def answer_keys_list():
    if not is_mysql_configured():
        return _db_unavailable()
    try:
        return jsonify({"answerKeys": [_serialize_doc(d) for d in fetch_content_all("answer_keys", True, 100)]})
    except Exception as exc:
        return _db_error_response(exc)


@app.get("/api/syllabus/")
def syllabus_list():
    if not is_mysql_configured():
        return _db_unavailable()
    try:
        return jsonify({"syllabus": [_serialize_doc(d) for d in fetch_content_all("syllabus", True, 100)]})
    except Exception as exc:
        return _db_error_response(exc)


@app.get("/api/search/")
def search_listings():
    if not is_mysql_configured():
        return _db_unavailable()
    raw_query = (request.args.get("q") or "").strip()[:120]
    category = (request.args.get("category") or "").strip()
    if not raw_query:
        return jsonify({"results": []})
    safe_cat = category if category in ALLOWED_CATEGORIES else ""
    try:
        docs = search_updates(raw_query, category=safe_cat, limit=30)
        return jsonify({"results": [_serialize_update(d) for d in docs]})
    except Exception as exc:
        return _db_error_response(exc)


# ---------------------------------------------------------------------------
# Auth & User Profile API (Flask + MySQL)
# ---------------------------------------------------------------------------
@app.post("/api/auth/login/")
def login_view():
    if not is_mysql_configured():
        return _db_unavailable()
    data = _json_body()
    email = str(data.get("email") or "").strip().lower()
    password = str(data.get("password") or "")
    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400
    try:
        user = get_user_by_email(email)
    except Exception as exc:
        return _db_error_response(exc)
    if not user or not check_password_hash(user.get("password_hash", ""), password):
        return jsonify({"error": "Invalid email or password."}), 401
    token = _issue_auth_token(user.get("id"), email)
    return jsonify({"user": _public_user(user), "token": token})


@app.post("/api/auth/register/")
def register_view():
    if not is_mysql_configured():
        return _db_unavailable()
    data = _json_body()
    name = str(data.get("name") or "").strip()[:100]
    email = str(data.get("email") or "").strip().lower()
    password = str(data.get("password") or "")
    mobile = re.sub(r"\D", "", str(data.get("mobile") or ""))
    exam_interest = str(data.get("examInterest") or "").strip().lower()[:60]
    qualification = re.sub(r"[^a-z0-9-]", "", str(data.get("qualification") or "any").strip().lower())[:40] or "any"
    location = re.sub(r"[^a-z0-9-]", "", str(data.get("location") or "all").strip().lower())[:60] or "all"
    job_interests = _sanitize_interest_list(data.get("jobInterests"), exam_interest)
    if not exam_interest and job_interests:
        exam_interest = job_interests[0]

    if len(name) < 2:
        return jsonify({"error": "Full name is required."}), 400
    if not EMAIL_REGEX.match(email):
        return jsonify({"error": "Enter a valid email address."}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400
    if mobile and len(mobile) != 10:
        return jsonify({"error": "Mobile number must be 10 digits or left blank."}), 400

    try:
        if get_user_by_email(email):
            return jsonify({"error": "An account with this email already exists."}), 409
    except Exception as exc:
        return _db_error_response(exc)

    raw_opt_in = data.get("mobileAlertsOptIn")
    mobile_alerts_opt_in = bool(mobile) if raw_opt_in is None else bool(raw_opt_in and mobile)
    doc = {
        "name": name,
        "email": email,
        "password_hash": generate_password_hash(password),
        "mobile": mobile,
        "mobile_alerts_opt_in": mobile_alerts_opt_in,
        "exam_interest": exam_interest,
        "qualification": qualification,
        "location": location,
        "job_interests": job_interests,
        "saved_ids": [],
        "alert_prefs": dict(DEFAULT_ALERT_PREFS),
        "created_at": datetime.datetime.now().astimezone().isoformat(),
    }
    try:
        created_user = create_user(doc)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 409
    except Exception as exc:
        return _db_error_response(exc)

    notifications = _dispatch_welcome_messages(created_user)
    token = _issue_auth_token(created_user.get("id"), email)
    welcome_msg = f"Welcome, {name}! Your account has been created. We've sent a welcome message to {email}."
    if mobile_alerts_opt_in:
        welcome_msg = (
            f"Welcome, {name}! Your account has been created. "
            f"Welcome messages have been sent to {email} and +91 {mobile}."
        )
    return (
        jsonify(
            {
                "user": _public_user(created_user),
                "token": token,
                "message": welcome_msg,
                "notifications": notifications,
            }
        ),
        201,
    )


@app.post("/api/auth/request-reset/")
def request_password_reset_view():
    if not is_mysql_configured():
        return _db_unavailable()
    data = _json_body()
    email = str(data.get("email") or "").strip().lower()
    if not EMAIL_REGEX.match(email):
        return jsonify({"error": "Enter a valid registered email address."}), 400
    try:
        user = get_user_by_email(email)
    except Exception as exc:
        return _db_error_response(exc)

    generic_msg = "If an account exists for that email, a reset code has been generated."
    if not user:
        return jsonify({"message": generic_msg})

    reset_code = f"{secrets.randbelow(1000000):06d}"
    expires_at = (
        datetime.datetime.now(datetime.timezone.utc)
        + datetime.timedelta(minutes=RESET_CODE_TTL_MINUTES)
    ).isoformat()
    update_user_by_id(
        user["id"],
        {
            "reset_code_hash": generate_password_hash(reset_code),
            "reset_expires_at": expires_at,
        },
    )
    logger.info("[DEV RESET CODE] email=%s code=%s", email, reset_code)
    payload = {"message": generic_msg}
    if DEBUG:
        payload["devResetCode"] = reset_code
    return jsonify(payload)


@app.post("/api/auth/forgot-password/")
def forgot_password_view():
    if not is_mysql_configured():
        return _db_unavailable()
    data = _json_body()
    email = str(data.get("email") or "").strip().lower()
    reset_code = str(data.get("resetCode") or "").strip()
    new_password = str(data.get("newPassword") or "")
    if not EMAIL_REGEX.match(email):
        return jsonify({"error": "Enter a valid registered email address."}), 400
    if not reset_code:
        return jsonify({"error": "A verification code is required to reset your password."}), 400
    if len(new_password) < 6:
        return jsonify({"error": "New password must be at least 6 characters."}), 400
    try:
        user = get_user_by_email(email)
    except Exception as exc:
        return _db_error_response(exc)
    if not user or not user.get("reset_code_hash") or not user.get("reset_expires_at"):
        return jsonify({"error": "Invalid or expired verification code."}), 400
    try:
        expires_at = datetime.datetime.fromisoformat(str(user["reset_expires_at"]))
        if datetime.datetime.now(datetime.timezone.utc) > expires_at:
            return jsonify({"error": "Verification code has expired. Please request a new code."}), 400
    except ValueError:
        return jsonify({"error": "Invalid or expired verification code."}), 400
    if not check_password_hash(user["reset_code_hash"], reset_code):
        return jsonify({"error": "Invalid verification code."}), 400
    update_user_by_id(
        user["id"],
        {
            "password_hash": generate_password_hash(new_password),
            "reset_code_hash": None,
            "reset_expires_at": None,
        },
    )
    return jsonify({"message": "Password updated successfully. You can now sign in."})


@app.post("/api/auth/logout/")
def logout_view():
    return jsonify({"message": "Logged out successfully."})


@app.get("/api/me/")
def me_profile_view():
    if not is_mysql_configured():
        return _db_unavailable()
    auth = _verify_auth_request()
    if not auth:
        return jsonify({"error": "Authentication required."}), 401
    user = get_user_by_email(auth["email"])
    if not user:
        return jsonify({"error": "User not found."}), 404
    return jsonify({"user": _public_user(user)})


@app.patch("/api/me/preferences/")
def me_preferences_view():
    if not is_mysql_configured():
        return _db_unavailable()
    auth = _verify_auth_request()
    if not auth:
        return jsonify({"error": "Authentication required."}), 401
    data = _json_body()
    updates = {}
    if "examInterest" in data:
        raw_interest = str(data.get("examInterest") or "").strip().lower()[:60]
        updates["exam_interest"] = "" if raw_interest == "all" else raw_interest
    if "qualification" in data:
        raw_qual = re.sub(r"[^a-z0-9-]", "", str(data.get("qualification") or "any").strip().lower())[:40]
        updates["qualification"] = raw_qual or "any"
    if "location" in data:
        raw_loc = re.sub(r"[^a-z0-9-]", "", str(data.get("location") or "all").strip().lower())[:60]
        updates["location"] = raw_loc or "all"
    if "jobInterests" in data:
        raw_int = data.get("jobInterests")
        if not isinstance(raw_int, list):
            return jsonify({"error": "jobInterests must be a list of category IDs."}), 400
        clean_int = _sanitize_interest_list(raw_int)
        updates["job_interests"] = clean_int
        if "examInterest" not in data:
            updates["exam_interest"] = clean_int[0] if clean_int else ""
    if "mobile" in data:
        raw_m = str(data.get("mobile") or "").strip()
        if raw_m == "":
            updates["mobile"] = ""
            updates["mobile_alerts_opt_in"] = False
        else:
            clean_m = _normalize_mobile(raw_m)
            if not clean_m:
                return jsonify({"error": "Enter a valid 10-digit Indian mobile number."}), 400
            updates["mobile"] = clean_m
    if "mobileAlertsOptIn" in data:
        updates["mobile_alerts_opt_in"] = bool(data.get("mobileAlertsOptIn"))
    if "savedIds" in data:
        raw_saved = data.get("savedIds")
        if not isinstance(raw_saved, list):
            return jsonify({"error": "savedIds must be a list of item IDs."}), 400
        clean_saved = []
        for entry in raw_saved[:200]:
            s = str(entry).strip()[:100]
            if s and s not in clean_saved:
                clean_saved.append(s)
        updates["saved_ids"] = clean_saved
    if "alertPrefs" in data:
        raw_prefs = data.get("alertPrefs")
        if not isinstance(raw_prefs, dict):
            return jsonify({"error": "alertPrefs must be an object."}), 400
        updates["alert_prefs"] = {k: bool(raw_prefs.get(k, v)) for k, v in DEFAULT_ALERT_PREFS.items()}
    if not updates:
        return jsonify({"error": "No valid preference fields provided."}), 400
    user = update_user_by_email(auth["email"], updates)
    if not user:
        return jsonify({"error": "User not found."}), 404
    return jsonify({"user": _public_user(user)})


@app.post("/api/me/email/")
def me_change_email_view():
    if not is_mysql_configured():
        return _db_unavailable()
    auth = _verify_auth_request()
    if not auth:
        return jsonify({"error": "Authentication required."}), 401
    data = _json_body()
    new_email = str(data.get("newEmail") or "").strip().lower()
    password = str(data.get("password") or "")
    if not EMAIL_REGEX.match(new_email):
        return jsonify({"error": "Enter a valid new email address."}), 400
    if not password:
        return jsonify({"error": "Enter your current password to confirm."}), 400
    if new_email == auth["email"]:
        return jsonify({"error": "New email must be different from your current email."}), 400
    user = get_user_by_email(auth["email"])
    if not user or not check_password_hash(user.get("password_hash", ""), password):
        return jsonify({"error": "Current password is incorrect."}), 401
    if get_user_by_email(new_email):
        return jsonify({"error": "An account with that email already exists."}), 409
    updated = update_user_by_id(
        user["id"],
        {
            "email": new_email,
            "email_verified": False,
            "email_verify_code_hash": None,
            "email_verify_expires_at": None,
        },
    )
    return jsonify(
        {
            "message": "Email address updated successfully.",
            "user": _public_user(updated),
            "token": _issue_auth_token(updated.get("id"), new_email),
        }
    )


@app.post("/api/auth/request-email-verification/")
def request_email_verification_view():
    if not is_mysql_configured():
        return _db_unavailable()
    auth = _verify_auth_request()
    if not auth:
        return jsonify({"error": "Authentication required."}), 401
    user = get_user_by_email(auth["email"])
    if not user:
        return jsonify({"error": "User not found."}), 404
    if user.get("email_verified"):
        return jsonify({"message": "Your email address is already verified.", "user": _public_user(user)})
    code = f"{secrets.randbelow(1000000):06d}"
    expires_at = (
        datetime.datetime.now(datetime.timezone.utc)
        + datetime.timedelta(minutes=RESET_CODE_TTL_MINUTES)
    ).isoformat()
    update_user_by_id(
        user["id"],
        {
            "email_verify_code_hash": generate_password_hash(code),
            "email_verify_expires_at": expires_at,
        },
    )
    logger.info("[DEV EMAIL VERIFY CODE] email=%s code=%s", user["email"], code)
    payload = {"message": "Verification code sent to your registered email address."}
    if DEBUG:
        payload["devVerificationCode"] = code
    return jsonify(payload)


@app.post("/api/auth/verify-email/")
def verify_email_view():
    if not is_mysql_configured():
        return _db_unavailable()
    auth = _verify_auth_request()
    if not auth:
        return jsonify({"error": "Authentication required."}), 401
    code = str(_json_body().get("code") or "").strip()
    if not code:
        return jsonify({"error": "Enter the 6-digit verification code."}), 400
    user = get_user_by_email(auth["email"])
    if not user or not user.get("email_verify_code_hash") or not user.get("email_verify_expires_at"):
        return jsonify({"error": "Request a new verification code first."}), 400
    try:
        expires_at = datetime.datetime.fromisoformat(str(user["email_verify_expires_at"]))
        if datetime.datetime.now(datetime.timezone.utc) > expires_at:
            return jsonify({"error": "Verification code expired. Please request a new one."}), 400
    except ValueError:
        return jsonify({"error": "Invalid verification code state."}), 400
    if not check_password_hash(user["email_verify_code_hash"], code):
        return jsonify({"error": "Incorrect verification code."}), 400
    updated = update_user_by_id(
        user["id"],
        {
            "email_verified": True,
            "email_verify_code_hash": None,
            "email_verify_expires_at": None,
        },
    )
    return jsonify({"message": "Email verified successfully.", "user": _public_user(updated)})


@app.post("/api/me/delete-account/")
def me_delete_account_view():
    if not is_mysql_configured():
        return _db_unavailable()
    auth = _verify_auth_request()
    if not auth:
        return jsonify({"error": "Authentication required."}), 401
    password = str(_json_body().get("password") or "")
    if not password:
        return jsonify({"error": "Enter your current password to confirm account deletion."}), 400
    user = get_user_by_email(auth["email"])
    if not user or not check_password_hash(user.get("password_hash", ""), password):
        return jsonify({"error": "Current password is incorrect."}), 401
    if not delete_user_by_id(user["id"]):
        return jsonify({"error": "Account could not be deleted."}), 404
    log_audit_event(
        f"user:{user['id']}",
        "delete_account",
        "users",
        str(user["id"]),
        "Candidate permanently deleted account",
        datetime.datetime.now().astimezone().isoformat(),
    )
    return jsonify({"message": "Your account has been permanently deleted."})


@app.post("/api/contact/")
def contact_submit_view():
    if not is_mysql_configured():
        return _db_unavailable()
    data = _json_body()
    name = str(data.get("name") or "").strip()[:120]
    email = str(data.get("email") or "").strip().lower()[:190]
    subject = str(data.get("subject") or "").strip()[:160]
    message = str(data.get("message") or "").strip()[:2000]
    if len(name) < 2:
        return jsonify({"error": "Enter your name."}), 400
    if not EMAIL_REGEX.match(email):
        return jsonify({"error": "Enter a valid email address."}), 400
    if len(subject) < 3:
        return jsonify({"error": "Enter a short subject."}), 400
    if len(message) < 10:
        return jsonify({"error": "Enter at least 10 characters in your message."}), 400
    now_iso = datetime.datetime.now().astimezone().isoformat()
    msg_id = insert_contact_message(name, email, subject, message, now_iso)
    log_audit_event("public", "contact_submit", "contact_messages", str(msg_id), subject, now_iso)
    return jsonify({"message": "Thank you! Your message has been received.", "id": str(msg_id)}), 201


# ---------------------------------------------------------------------------
# Admin API
# ---------------------------------------------------------------------------
@app.get("/api/admin/auth/status/")
def admin_auth_status_view():
    mode, _ = _get_admin_mode()
    return jsonify(
        {
            "configured": mode != "unclaimed",
            "mode": mode,
            "mysqlConfigured": is_mysql_configured(),
        }
    )


@app.post("/api/admin/auth/claim/")
def admin_auth_claim_view():
    if not is_mysql_configured():
        return _db_unavailable()
    mode, _ = _get_admin_mode()
    if mode != "unclaimed":
        return jsonify({"error": "Admin password is already configured. Please sign in."}), 403
    password = str(_json_body().get("password") or "")
    if len(password) < 8:
        return jsonify({"error": "Admin password must be at least 8 characters."}), 400
    now_iso = datetime.datetime.now().astimezone().isoformat()
    try:
        claim_admin_password(generate_password_hash(password), now_iso)
    except Exception:
        return jsonify({"error": "Admin password has already been claimed."}), 403
    log_audit_event("admin:primary", "admin_claim", "admin_config", "primary", "Claimed via API", now_iso)
    return jsonify({"message": "Admin password configured.", "token": _issue_admin_token("primary"), "mode": "claimed"}), 201


@app.post("/api/admin/auth/login/")
def admin_auth_login_view():
    data = _json_body()
    secret = str(data.get("password") or data.get("key") or "").strip()
    if not secret:
        return jsonify({"error": "Enter your admin password or API key."}), 400
    mode, doc = _get_admin_mode()
    if mode == "env_key":
        env_key = os.environ.get("ADMIN_API_KEY", "").strip()
        if not hmac.compare_digest(env_key, secret):
            return jsonify({"error": "Invalid admin key."}), 401
        return jsonify({"token": _issue_admin_token("env-admin"), "mode": "env_key"})
    if mode == "claimed" and doc:
        if not check_password_hash(doc.get("password_hash", ""), secret):
            return jsonify({"error": "Invalid admin password."}), 401
        return jsonify({"token": _issue_admin_token("primary"), "mode": "claimed"})
    return jsonify({"error": "Admin password has not been set up yet."}), 400


@app.post("/api/admin/auth/logout/")
def admin_auth_logout_view():
    return jsonify({"message": "Admin signed out."})


@app.get("/api/admin/users/")
def admin_users_list():
    if not _is_admin_authorized():
        return jsonify({"error": "Admin authorization required."}), 403
    if not is_mysql_configured():
        return _db_unavailable()
    q = str(request.args.get("q") or "").strip()[:100]
    users = list_users(search=q, limit=200)
    return jsonify(
        {
            "users": [
                {
                    "id": u.get("id", ""),
                    "name": u.get("name", ""),
                    "email": u.get("email", ""),
                    "mobileMasked": _mask_mobile(u.get("mobile", "")) if u.get("mobile") else "",
                    "mobileAlertsOptIn": bool(u.get("mobile_alerts_opt_in")),
                    "emailVerified": bool(u.get("email_verified")),
                    "qualification": u.get("qualification", "any"),
                    "location": u.get("location", "all"),
                    "jobInterests": u.get("job_interests") or [],
                    "createdAt": u.get("created_at", ""),
                }
                for u in users
            ]
        }
    )


@app.get("/api/admin/users/export/")
def admin_users_export_csv():
    if not _is_admin_authorized():
        return jsonify({"error": "Admin authorization required."}), 403
    if not is_mysql_configured():
        return _db_unavailable()
    users = [u for u in list_users(limit=1000) if u.get("mobile_alerts_opt_in") and u.get("mobile")]
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["Name", "Email", "Mobile", "Qualification", "Location", "Interests", "EmailVerified", "CreatedAt"])
    for u in users:
        writer.writerow(
            [
                _neutralize_csv(u.get("name", "")),
                _neutralize_csv(u.get("email", "")),
                _neutralize_csv(u.get("mobile", "")),
                _neutralize_csv(u.get("qualification", "")),
                _neutralize_csv(u.get("location", "")),
                _neutralize_csv(", ".join(u.get("job_interests") or [])),
                "yes" if u.get("email_verified") else "no",
                _neutralize_csv(u.get("created_at", "")),
            ]
        )
    return Response(
        buf.getvalue(),
        mimetype="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="alphabetacareers_optin_users.csv"'},
    )


@app.get("/api/admin/contacts/")
def admin_contacts_list():
    if not _is_admin_authorized():
        return jsonify({"error": "Admin authorization required."}), 403
    if not is_mysql_configured():
        return _db_unavailable()
    docs = list_contact_messages(limit=100)
    return jsonify(
        {
            "messages": [
                {
                    "id": str(d.get("id", "")),
                    "name": d.get("name", ""),
                    "email": d.get("email", ""),
                    "subject": d.get("subject", ""),
                    "message": d.get("message", ""),
                    "createdAt": d.get("created_at", ""),
                }
                for d in docs
            ]
        }
    )


@app.get("/api/admin/alert-logs/")
def admin_alert_logs():
    if not _is_admin_authorized():
        return jsonify({"error": "Admin authorization required."}), 403
    if not is_mysql_configured():
        return _db_unavailable()
    docs = list_alert_logs(limit=100)
    return jsonify(
        {
            "logs": [
                {
                    "id": str(d.get("id", "")),
                    "jobId": d.get("job_id", ""),
                    "jobTitle": d.get("job_title", ""),
                    "mobileMasked": d.get("mobile_masked", ""),
                    "provider": d.get("provider", ""),
                    "status": d.get("status", ""),
                    "error": d.get("error", ""),
                    "updatedAt": d.get("updated_at", ""),
                }
                for d in docs
            ]
        }
    )


@app.get("/api/admin/audit-logs/")
def admin_audit_logs():
    if not _is_admin_authorized():
        return jsonify({"error": "Admin authorization required."}), 403
    if not is_mysql_configured():
        return _db_unavailable()
    docs = list_audit_logs(limit=100)
    return jsonify(
        {
            "logs": [
                {
                    "id": str(d.get("id", "")),
                    "actor": d.get("actor", ""),
                    "action": d.get("action", ""),
                    "targetType": d.get("target_type", ""),
                    "targetId": d.get("target_id", ""),
                    "details": d.get("details", ""),
                    "createdAt": d.get("created_at", ""),
                }
                for d in docs
            ]
        }
    )


@app.post("/api/admin/<collection_name>/")
def admin_create_item(collection_name):
    if not _is_admin_authorized():
        return jsonify({"error": "Admin authorization required."}), 403
    if not is_mysql_configured():
        return _db_unavailable()
    if collection_name not in ALLOWED_CONTENT_COLLECTIONS:
        return jsonify({"error": "Invalid table name."}), 400
    clean, err = _sanitize_content_payload(_json_body(), is_create=True)
    if err:
        return jsonify({"error": err}), 400
    created = insert_content(collection_name, clean)
    serialized = _serialize_doc(created)
    return jsonify({"item": serialized}), 201


@app.route("/api/admin/<collection_name>/<item_id>/", methods=["PATCH", "DELETE"])
def admin_manage_item(collection_name, item_id):
    if not _is_admin_authorized():
        return jsonify({"error": "Admin authorization required."}), 403
    if not is_mysql_configured():
        return _db_unavailable()
    if collection_name not in ALLOWED_CONTENT_COLLECTIONS:
        return jsonify({"error": "Invalid table name."}), 400
    if request.method == "DELETE":
        if not delete_content(collection_name, item_id):
            return jsonify({"error": "Item not found."}), 404
        return jsonify({"message": "Item deleted."})
    clean, err = _sanitize_content_payload(_json_body(), is_create=False)
    if err or not clean:
        return jsonify({"error": err or "No valid fields provided."}), 400
    updated = update_content(collection_name, item_id, clean)
    if not updated:
        return jsonify({"error": "Item not found."}), 404
    return jsonify({"item": _serialize_doc(updated)})


# Register full-featured Admin Console blueprint (/admin-panel/)
app.register_blueprint(
    create_admin_blueprint(
        secret_key=SECRET_KEY,
        debug=DEBUG,
        allowed_origins=ALLOWED_ORIGINS,
    )
)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    app.run(host="127.0.0.1", port=port, debug=DEBUG)

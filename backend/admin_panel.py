"""Full-featured Flask + MySQL Admin Console Blueprint (/admin-panel/).

Features:
- Responsive sidebar layout with Overview dashboard & KPI cards
- Full CRUD (create, edit, toggle active/inactive, delete, search) for:
  Jobs, Admit Cards, Results, Answer Keys, Syllabus, Ticker Updates
- Complete User Management:
  Search & filter, view/edit all profile fields, toggle Email Verified,
  Admin Reset Password (one-way hashed), delete user, export CSV (all / opt-in)
- Contact Messages Inbox with search, mailto reply, and delete
- Mobile Alert Delivery Logs & full Security Audit Logs
- Settings & System Health page with Change Admin Password
- Security: CSRF tokens, signed HttpOnly session cookies, flash banners,
  strict HTML escaping, safe URL checks, CSV formula neutralization, security headers.
"""

import csv
import datetime
import hmac
import html
import io
import json
import os
import re
import secrets
from urllib.parse import urlparse

from flask import Blueprint, Response, make_response, redirect, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from werkzeug.security import check_password_hash, generate_password_hash

from db import (
    claim_admin_password,
    count_contact_messages,
    count_content,
    count_opt_in_users,
    count_users,
    delete_contact_message,
    delete_content,
    delete_user_by_id,
    fetch_content_all,
    fetch_content_by_id,
    get_admin_config,
    get_user_by_id,
    insert_content,
    is_mysql_configured,
    list_alert_logs,
    list_audit_logs,
    list_contact_messages,
    list_users,
    log_audit_event,
    ping_database,
    update_admin_password,
    update_content,
    update_user_by_id,
)

ADMIN_COOKIE_NAME = "abc_admin_session"
CSRF_COOKIE_NAME = "abc_admin_csrf"
FLASH_COOKIE_NAME = "abc_admin_flash"
ADMIN_TOKEN_SALT = "alphabetacareers.admin.v1"
FLASH_SALT = "alphabetacareers.admin.flash.v1"
ADMIN_TOKEN_MAX_AGE = 60 * 60 * 12

NAV_GROUPS = [
    (
        "Main",
        [
            ("overview", "Overview", "📊"),
        ],
    ),
    (
        "Content Management",
        [
            ("jobs", "Jobs", "💼"),
            ("admit_cards", "Admit Cards", "🪪"),
            ("results", "Results", "🏆"),
            ("answer_keys", "Answer Keys", "🔑"),
            ("syllabus", "Syllabus", "📚"),
            ("updates", "Ticker Updates", "📢"),
        ],
    ),
    (
        "Users & Inbox",
        [
            ("users", "Users", "👥"),
            ("contacts", "Messages", "✉️"),
        ],
    ),
    (
        "System",
        [
            ("alert_logs", "Alert Logs", "📱"),
            ("audit_logs", "Audit Logs", "🛡️"),
            ("settings", "Settings", "⚙️"),
        ],
    ),
]
VALID_TABS = {key for _, items in NAV_GROUPS for key, _, _ in items}

CATEGORY_LABEL_CLASSES = {
    "Latest Jobs": "text-success",
    "Admit Card": "text-light-primary",
    "Results": "text-light-secondary",
    "Answer Key": "text-light-tertiary",
    "Syllabus": "text-light-on-surface",
}
UPDATE_CATEGORY_HREFS = {
    "Latest Jobs": "#latest-jobs",
    "Admit Card": "#admit-card",
    "Results": "#results",
    "Answer Key": "#answer-key",
    "Syllabus": "#syllabus",
}

PORTAL_ITEM_CONFIG = {
    "admit_cards": {
        "label": "Admit Card",
        "plural": "Admit Cards",
        "badge_default": "Live",
        "field1_label": "Exam Date",
        "field1_placeholder": "e.g. 28 Dec 2026",
        "field1_tabular": True,
        "field2_label": "Status",
        "field2_placeholder": "e.g. Released",
        "field2_class": "text-success",
        "field3_label": "Login Required",
        "field3_placeholder": "e.g. Registration ID & Date of Birth",
    },
    "results": {
        "label": "Result",
        "plural": "Exam Results",
        "badge_default": "Out",
        "field1_label": "Result Date",
        "field1_placeholder": "e.g. 20 Dec 2026",
        "field1_tabular": True,
        "field2_label": "Status",
        "field2_placeholder": "e.g. Declared",
        "field2_class": "text-success",
        "field3_label": "Credentials Needed",
        "field3_placeholder": "e.g. Roll Number & Password / DOB",
    },
    "answer_keys": {
        "label": "Answer Key",
        "plural": "Answer Keys",
        "badge_default": "Live",
        "field1_label": "Exam",
        "field1_placeholder": "e.g. CBT-1",
        "field1_tabular": False,
        "field2_label": "Objection Window",
        "field2_placeholder": "e.g. Open Now",
        "field2_class": "text-amber-700",
        "field3_label": "Required Details",
        "field3_placeholder": "e.g. Registration Number & DOB",
    },
    "syllabus": {
        "label": "Syllabus",
        "plural": "Syllabus PDFs",
        "badge_default": "PDF",
        "field1_label": "Format",
        "field1_placeholder": "e.g. Official PDF",
        "field1_tabular": False,
        "field2_label": "Subjects",
        "field2_placeholder": "e.g. 30 Papers",
        "field2_class": "text-light-primary",
        "field3_label": "Highlights",
        "field3_placeholder": "e.g. Section-wise marks distribution and syllabus breakdown",
    },
}

SECTOR_CHOICES = [
    ("ssc", "SSC"),
    ("banking", "Banking"),
    ("railways", "Railways"),
    ("upsc", "UPSC"),
    ("defence", "Defence"),
    ("police", "Police"),
    ("psu", "PSU"),
    ("teaching", "Teaching"),
    ("insurance", "Insurance"),
    ("engineering", "Engineering"),
    ("it-computer", "IT / Computer"),
    ("postal", "Postal"),
    ("medical", "Medical"),
    ("forest", "Forest"),
    ("judiciary", "Judiciary"),
    ("research", "Research"),
    ("agriculture", "Agriculture"),
    ("apprenticeship", "Apprenticeship"),
    ("state-govt", "State Govt"),
    ("other-jobs", "Other Govt Jobs"),
]

STATE_CHOICES = [
    ("", "All-India (Central Govt)"),
    ("andhra-pradesh", "Andhra Pradesh"),
    ("arunachal-pradesh", "Arunachal Pradesh"),
    ("assam", "Assam"),
    ("bihar", "Bihar"),
    ("chhattisgarh", "Chhattisgarh"),
    ("delhi", "Delhi"),
    ("goa", "Goa"),
    ("gujarat", "Gujarat"),
    ("haryana", "Haryana"),
    ("himachal-pradesh", "Himachal Pradesh"),
    ("jharkhand", "Jharkhand"),
    ("karnataka", "Karnataka"),
    ("kerala", "Kerala"),
    ("madhya-pradesh", "Madhya Pradesh"),
    ("maharashtra", "Maharashtra"),
    ("manipur", "Manipur"),
    ("meghalaya", "Meghalaya"),
    ("mizoram", "Mizoram"),
    ("nagaland", "Nagaland"),
    ("odisha", "Odisha"),
    ("punjab", "Punjab"),
    ("rajasthan", "Rajasthan"),
    ("sikkim", "Sikkim"),
    ("tamil-nadu", "Tamil Nadu"),
    ("telangana", "Telangana"),
    ("tripura", "Tripura"),
    ("uttar-pradesh", "Uttar Pradesh"),
    ("uttarakhand", "Uttarakhand"),
    ("west-bengal", "West Bengal"),
]

QUAL_CHOICES = [
    ("any", "Any / Not Specified"),
    ("10th", "10th Pass"),
    ("12th", "12th Pass"),
    ("iti-diploma", "ITI / Diploma"),
    ("graduate", "Graduate"),
    ("engineering", "Engineering (B.E./B.Tech)"),
    ("post-graduate", "Post Graduate"),
    ("teaching", "Teaching (B.Ed / CTET)"),
]

DEFAULT_ALERT_KEYS = [
    ("jobs", "Latest Jobs"),
    ("admitCards", "Admit Cards"),
    ("results", "Results"),
    ("answerKeys", "Answer Keys"),
    ("syllabus", "Syllabus"),
]

CONTENT_COLLECTIONS = ("jobs", "admit_cards", "results", "answer_keys", "syllabus", "updates")
MOBILE_REGEX = re.compile(r"^[6-9]\d{9}$")


def create_admin_blueprint(secret_key, debug=False, allowed_origins=None):
    bp = Blueprint("admin_panel", __name__, url_prefix="/admin-panel")
    serializer = URLSafeTimedSerializer(secret_key)
    origins = allowed_origins or []

    def _e(val):
        return html.escape(str(val if val is not None else ""))

    def _now_iso():
        return datetime.datetime.now().astimezone().isoformat()

    def _fmt_time(raw):
        text = str(raw or "").strip()
        if not text:
            return "—"
        try:
            dt = datetime.datetime.fromisoformat(text.replace("Z", "+00:00"))
            local_dt = dt.astimezone() if dt.tzinfo else dt
            return local_dt.strftime("%d %b %Y, %I:%M %p")
        except Exception:
            return text[:19].replace("T", " ")

    def _safe_url(raw):
        text = str(raw or "").strip()
        if not text:
            return ""
        try:
            p = urlparse(text)
            if p.scheme in ("http", "https") and p.netloc:
                return p.geturl()
        except Exception:
            pass
        return ""

    def _csv_safe(val):
        text = str(val or "")
        return ("'" + text) if text and text[0] in ("=", "+", "-", "@", "\t", "\r") else text

    def _security_headers(resp):
        resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        resp.headers["Pragma"] = "no-cache"
        resp.headers["X-Frame-Options"] = "DENY"
        resp.headers["X-Content-Type-Options"] = "nosniff"
        resp.headers["Referrer-Policy"] = "same-origin"
        return resp

    def _get_csrf():
        tok = str(request.cookies.get(CSRF_COOKIE_NAME) or "").strip()
        if len(tok) >= 32:
            return tok, False
        return secrets.token_urlsafe(32), True

    def _valid_csrf():
        c = str(request.cookies.get(CSRF_COOKIE_NAME) or "").strip()
        f = str(request.form.get("csrf_token") or "").strip()
        return bool(c and f and hmac.compare_digest(c, f))

    def _issue_admin(sub="primary"):
        return serializer.dumps({"role": "admin", "sub": str(sub)}, salt=ADMIN_TOKEN_SALT)

    def _get_admin():
        tok = str(request.cookies.get(ADMIN_COOKIE_NAME) or "").strip()
        if not tok:
            return None
        try:
            data = serializer.loads(tok, salt=ADMIN_TOKEN_SALT, max_age=ADMIN_TOKEN_MAX_AGE)
            if data.get("role") == "admin":
                return {"role": "admin", "sub": str(data.get("sub") or "admin")}
        except (BadSignature, SignatureExpired):
            return None
        return None

    def _admin_mode():
        if os.environ.get("ADMIN_API_KEY", "").strip():
            return "env_key", None
        if not is_mysql_configured():
            return "unclaimed", None
        try:
            doc = get_admin_config()
            if doc and doc.get("password_hash"):
                return "claimed", doc
        except Exception:
            pass
        return "unclaimed", None

    def _set_flash(resp, kind, msg):
        payload = {"kind": kind if kind in ("success", "error", "info") else "info", "msg": str(msg)[:400]}
        resp.set_cookie(
            FLASH_COOKIE_NAME,
            serializer.dumps(payload, salt=FLASH_SALT),
            max_age=60,
            httponly=True,
            samesite="Lax",
            secure=not debug,
            path="/admin-panel/",
        )

    def _read_flash():
        raw = str(request.cookies.get(FLASH_COOKIE_NAME) or "").strip()
        if not raw:
            return None
        try:
            data = serializer.loads(raw, salt=FLASH_SALT, max_age=60)
            return data if isinstance(data, dict) and data.get("msg") else None
        except (BadSignature, SignatureExpired):
            return None

    def _redirect_flash(target, kind, msg):
        resp = make_response(redirect(target))
        _set_flash(resp, kind, msg)
        return _security_headers(resp)

    def _audit(admin, action, target_type="", target_id="", details=""):
        actor = f"admin:{(admin or {}).get('sub', 'unknown')}"
        log_audit_event(actor, action, target_type, target_id, details, _now_iso())

    def _sanitize_content(data, is_create=False):
        allowed = {
            "id", "title", "organization", "badge", "badgeVariant", "sector",
            "authority", "state", "vacancies", "lastDate", "qualification",
            "summary", "officialUrl", "field1Label", "field1Value", "field1Tabular",
            "field2Label", "field2Value", "field2Class", "field3Label", "field3Value",
            "category", "href", "labelClass", "text", "is_active",
        }
        clean = {}
        for k, v in data.items():
            if k not in allowed:
                continue
            if k == "officialUrl" and v and not _safe_url(v):
                return None, "Official URL must start with http:// or https://."
            if k in ("is_active", "field1Tabular"):
                clean[k] = bool(v)
            else:
                clean[k] = str(v).strip()[:500]
        if is_create:
            if not clean.get("title") and not clean.get("text"):
                return None, "Please enter a title or headline text."
            clean.setdefault("is_active", True)
            clean.setdefault("created_at", _now_iso())
        return clean, None

    def _options(choices, selected=""):
        sel = str(selected or "")
        return "".join(
            f'<option value="{_e(v)}" {"selected" if v == sel else ""}>{_e(lbl)}</option>'
            for v, lbl in choices
        )

    def _render_shell(title, body_html, csrf, is_new_csrf=False, active_tab="", admin=None, flash=None):
        clear_flash = flash is not None
        banner = ""
        if flash:
            k = flash.get("kind", "info")
            banner = f'<div class="banner banner-{_e(k)}">{_e(flash.get("msg", ""))}</div>'

        css = """
        :root {
          --bg: #f1f5f9; --surface: #ffffff; --border: #e2e8f0; --border-strong: #cbd5e1;
          --text: #0f172a; --muted: #64748b; --primary: #1d4ed8; --primary-hover: #1e40af;
          --sidebar: #0f172a; --sidebar-hover: #1e293b; --danger: #dc2626; --success: #059669;
        }
        * { box-sizing: border-box; }
        body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; background: var(--bg); color: var(--text); font-size: 14.5px; line-height: 1.55; }
        a { color: inherit; text-decoration: none; }
        .layout { display: flex; min-height: 100vh; }
        .sidebar { width: 248px; background: var(--sidebar); color: #e2e8f0; flex-shrink: 0; display: flex; flex-direction: column; position: sticky; top: 0; height: 100vh; overflow-y: auto; border-right: 1px solid #1e293b; }
        .brand { padding: 18px 20px; border-bottom: 1px solid #1e293b; display: flex; align-items: center; gap: 10px; }
        .brand-badge { width: 34px; height: 34px; border-radius: 9px; background: linear-gradient(135deg, #2563eb, #0d9488); color: #fff; font-weight: 900; font-size: 13px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .brand strong { display: block; font-size: 14px; color: #fff; letter-spacing: -0.01em; }
        .brand small { display: block; font-size: 11px; color: #94a3b8; }
        .nav-group { padding: 14px 12px 4px; }
        .nav-group-label { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; padding: 0 10px 6px; font-weight: 700; }
        .nav-link { display: flex; align-items: center; gap: 10px; padding: 9px 10px; border-radius: 8px; color: #cbd5e1; font-size: 13.5px; font-weight: 500; margin-bottom: 2px; transition: background .15s, color .15s; }
        .nav-link:hover { background: var(--sidebar-hover); color: #fff; }
        .nav-link.active { background: var(--primary); color: #fff; font-weight: 600; }
        .nav-ico { width: 18px; text-align: center; font-size: 14px; }
        .sidebar-footer { margin-top: auto; padding: 14px 16px; border-top: 1px solid #1e293b; font-size: 12px; color: #94a3b8; }
        .main-wrap { flex: 1; min-width: 0; display: flex; flex-direction: column; }
        .topbar { background: var(--surface); border-bottom: 1px solid var(--border); padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; gap: 12px; position: sticky; top: 0; z-index: 20; }
        .topbar-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
        .topbar h1 { margin: 0; font-size: 18px; font-weight: 800; letter-spacing: -0.02em; }
        .topbar-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .menu-btn { display: none; border: 1px solid var(--border-strong); background: #fff; border-radius: 7px; padding: 6px 10px; cursor: pointer; font-weight: 700; }
        .content { padding: 22px 24px 48px; max-width: 1400px; width: 100%; margin: 0 auto; }
        .card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 20px 22px; margin-bottom: 20px; box-shadow: 0 1px 2px rgba(15,23,42,.04); }
        .card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
        .card h2 { margin: 0; font-size: 16px; font-weight: 700; }
        .muted { color: var(--muted); font-size: 13px; margin: 4px 0 0; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 14px; margin-bottom: 20px; }
        .stat { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 16px 18px; box-shadow: 0 1px 2px rgba(15,23,42,.04); }
        .stat .label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); }
        .stat .value { font-size: 26px; font-weight: 800; margin-top: 6px; letter-spacing: -0.02em; }
        .stat .sub { font-size: 12px; color: var(--muted); margin-top: 4px; }
        .split-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap: 18px; }
        .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
        .field { margin-bottom: 12px; }
        .field label { display: block; font-size: 13px; font-weight: 600; color: #334155; margin-bottom: 5px; }
        input[type=text], input[type=password], input[type=email], input[type=url], input[type=search], select, textarea {
          width: 100%; padding: 9px 12px; border: 1px solid var(--border-strong); border-radius: 8px;
          font-size: 14px; font-family: inherit; color: var(--text); background: #fff;
        }
        textarea { min-height: 78px; resize: vertical; }
        input:focus, select:focus, textarea:focus { outline: 2px solid #93c5fd; outline-offset: 1px; border-color: var(--primary); }
        .check-row { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; margin-right: 16px; }
        .check-row input { width: 16px; height: 16px; }
        .btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; border: 1px solid transparent; cursor: pointer; background: var(--primary); color: #fff; white-space: nowrap; }
        .btn:hover { background: var(--primary-hover); }
        .btn-sm { padding: 5px 10px; font-size: 12px; border-radius: 6px; }
        .btn-outline { background: #fff; color: #1e293b; border-color: var(--border-strong); }
        .btn-outline:hover { background: #f8fafc; }
        .btn-success { background: #ecfdf5; color: #047857; border-color: #a7f3d0; }
        .btn-success:hover { background: #d1fae5; }
        .btn-danger { background: #fef2f2; color: #b91c1c; border-color: #fecaca; }
        .btn-danger:hover { background: #fee2e2; }
        .toolbar { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 14px; }
        .toolbar input, .toolbar select { width: auto; min-width: 180px; max-width: 300px; }
        .table-wrap { width: 100%; overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
        th, td { padding: 10px 10px; border-bottom: 1px solid var(--border); text-align: left; vertical-align: top; }
        th { background: #f8fafc; font-size: 12px; text-transform: uppercase; letter-spacing: 0.04em; color: #475569; font-weight: 700; white-space: nowrap; }
        tr:hover td { background: #f8fafc; }
        .actions { display: flex; gap: 6px; flex-wrap: wrap; }
        .actions form { margin: 0; }
        .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; background: #e2e8f0; color: #334155; white-space: nowrap; }
        .badge-green { background: #dcfce7; color: #166534; }
        .badge-blue { background: #dbeafe; color: #1e40af; }
        .badge-amber { background: #fef3c7; color: #92400e; }
        .badge-red { background: #fee2e2; color: #991b1b; }
        .banner { padding: 12px 16px; border-radius: 10px; border: 1px solid; margin-bottom: 16px; font-size: 13.5px; font-weight: 500; }
        .banner-success { background: #ecfdf5; border-color: #6ee7b7; color: #065f46; }
        .banner-error { background: #fef2f2; border-color: #fca5a5; color: #991b1b; }
        .banner-info { background: #eff6ff; border-color: #93c5fd; color: #1e40af; }
        .auth-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); }
        .auth-card { background: #fff; border-radius: 14px; padding: 28px 30px; width: 100%; max-width: 420px; box-shadow: 0 24px 50px rgba(0,0,0,.35); }
        .auth-card h1 { margin: 12px 0 4px; font-size: 21px; }
        code { background: #f1f5f9; padding: 2px 6px; border-radius: 5px; font-size: 12px; color: #0f172a; }
        .kv-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
        .kv { padding: 12px 14px; border: 1px solid var(--border); border-radius: 9px; background: #f8fafc; }
        .kv small { display: block; font-size: 11px; color: var(--muted); text-transform: uppercase; font-weight: 700; }
        .kv strong { display: block; margin-top: 4px; font-size: 13.5px; word-break: break-all; }
        details.create-box summary { list-style: none; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 8px; background: var(--primary); color: #fff; font-weight: 600; font-size: 13px; }
        details.create-box summary::-webkit-details-marker { display: none; }
        details.create-box[open] summary { background: #334155; margin-bottom: 14px; }
        @media (max-width: 900px) {
          .sidebar { position: fixed; left: -260px; z-index: 40; transition: left .2s ease; }
          .sidebar.open { left: 0; }
          .menu-btn { display: inline-flex; }
          .content { padding: 16px 14px 40px; }
          .topbar { padding: 12px 14px; }
        }
        """

        if not admin:
            page = f"""<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{_e(title)} — AlphaBetaCareers Admin</title><style>{css}</style></head>
<body><div class="auth-wrap"><div class="auth-card">
  <div style="display:flex;align-items:center;gap:10px;">
    <span class="brand-badge">AB</span>
    <div><strong style="font-size:15px;">AlphaBetaCareers</strong><div style="font-size:11.5px;color:#64748b;">Flask + MySQL Admin Console</div></div>
  </div>
  {banner}
  {body_html}
</div></div></body></html>"""
        else:
            nav_html = []
            for group_name, items in NAV_GROUPS:
                links = "".join(
                    f'<a class="nav-link {"active" if key == active_tab else ""}" href="/admin-panel/?tab={key}">'
                    f'<span class="nav-ico">{icon}</span><span>{_e(label)}</span></a>'
                    for key, label, icon in items
                )
                nav_html.append(f'<div class="nav-group"><div class="nav-group-label">{_e(group_name)}</div>{links}</div>')
            page = f"""<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{_e(title)} — AlphaBetaCareers Admin</title><style>{css}</style></head>
<body>
<div class="layout">
  <aside class="sidebar" id="sidebar">
    <div class="brand">
      <span class="brand-badge">AB</span>
      <div><strong>AlphaBetaCareers</strong><small>Flask + MySQL Admin</small></div>
    </div>
    {"".join(nav_html)}
    <div class="sidebar-footer">
      <div>Signed in as <strong>{_e(admin.get("sub","admin"))}</strong></div>
      <div style="margin-top:6px;"><a href="http://localhost:3000" target="_blank" style="color:#7dd3fc;">↗ Open Public Site</a></div>
    </div>
  </aside>
  <div class="main-wrap">
    <header class="topbar">
      <div class="topbar-left">
        <button type="button" class="menu-btn" onclick="document.getElementById('sidebar').classList.toggle('open')">☰</button>
        <h1>{_e(title)}</h1>
      </div>
      <div class="topbar-right">
        <a href="/admin-panel/?tab=jobs" class="btn btn-sm btn-outline">+ New Job</a>
        <a href="/api/ready/" target="_blank" class="btn btn-sm btn-outline">DB Ready</a>
        <form method="post" action="/admin-panel/logout/" style="margin:0;">
          <input type="hidden" name="csrf_token" value="{_e(csrf)}">
          <button type="submit" class="btn btn-sm btn-danger">Sign Out</button>
        </form>
      </div>
    </header>
    <main class="content">
      {banner}
      {body_html}
    </main>
  </div>
</div>
</body></html>"""

        resp = make_response(page)
        if is_new_csrf:
            resp.set_cookie(CSRF_COOKIE_NAME, csrf, max_age=ADMIN_TOKEN_MAX_AGE, httponly=True, samesite="Lax", secure=not debug, path="/admin-panel/")
        if clear_flash:
            resp.delete_cookie(FLASH_COOKIE_NAME, path="/admin-panel/")
        return _security_headers(resp)

    def _guard_admin():
        admin = _get_admin()
        if not admin:
            return None, _redirect_flash("/admin-panel/", "error", "Please sign in first.")
        return admin, None

    # ------------------------------------------------------------------
    # Tab Renderers
    # ------------------------------------------------------------------
    def _tab_overview():
        c_jobs = count_content("jobs", True)
        c_ac = count_content("admit_cards", True)
        c_res = count_content("results", True)
        c_ak = count_content("answer_keys", True)
        c_syl = count_content("syllabus", True)
        c_upd = count_content("updates", True)
        c_users = count_users()
        c_optin = count_opt_in_users()
        c_msgs = count_contact_messages()
        recent_users = list_users(limit=6)
        recent_audit = list_audit_logs(limit=6)

        u_rows = "".join(
            f"<tr><td><strong>{_e(u.get('name'))}</strong><br><small style='color:#64748b'>{_e(u.get('email'))}</small></td>"
            f"<td>{'<span class=\"badge badge-green\">Verified</span>' if u.get('email_verified') else '<span class=\"badge\">Unverified</span>'}</td>"
            f"<td>{_e(_fmt_time(u.get('created_at')))}</td></tr>"
            for u in recent_users
        ) or "<tr><td colspan='3' class='muted'>No users registered yet.</td></tr>"

        a_rows = "".join(
            f"<tr><td><span class='badge badge-blue'>{_e(a.get('action'))}</span></td>"
            f"<td>{_e(a.get('target_type'))} {_e(a.get('target_id'))}</td>"
            f"<td>{_e(a.get('details'))}</td></tr>"
            for a in recent_audit
        ) or "<tr><td colspan='3' class='muted'>No audit activity yet.</td></tr>"

        return f"""
        <div class="stats-grid">
          <div class="stat"><div class="label">Active Jobs</div><div class="value">{c_jobs}</div><div class="sub"><a href="/admin-panel/?tab=jobs" style="color:#1d4ed8">Manage →</a></div></div>
          <div class="stat"><div class="label">Admit Cards</div><div class="value">{c_ac}</div><div class="sub"><a href="/admin-panel/?tab=admit_cards" style="color:#1d4ed8">Manage →</a></div></div>
          <div class="stat"><div class="label">Results</div><div class="value">{c_res}</div><div class="sub"><a href="/admin-panel/?tab=results" style="color:#1d4ed8">Manage →</a></div></div>
          <div class="stat"><div class="label">Keys / Syllabus</div><div class="value">{c_ak + c_syl}</div><div class="sub">{c_ak} keys · {c_syl} syllabus</div></div>
          <div class="stat"><div class="label">Ticker Updates</div><div class="value">{c_upd}</div><div class="sub"><a href="/admin-panel/?tab=updates" style="color:#1d4ed8">Manage →</a></div></div>
          <div class="stat"><div class="label">Registered Users</div><div class="value">{c_users}</div><div class="sub">{c_optin} SMS opt-in</div></div>
          <div class="stat"><div class="label">Contact Messages</div><div class="value">{c_msgs}</div><div class="sub"><a href="/admin-panel/?tab=contacts" style="color:#1d4ed8">Open Inbox →</a></div></div>
        </div>
        <div class="split-2">
          <div class="card">
            <div class="card-head"><h2>Recent Users</h2><a href="/admin-panel/?tab=users" class="btn btn-sm btn-outline">View All</a></div>
            <div class="table-wrap"><table><thead><tr><th>User</th><th>Status</th><th>Joined</th></tr></thead><tbody>{u_rows}</tbody></table></div>
          </div>
          <div class="card">
            <div class="card-head"><h2>Recent Admin Activity</h2><a href="/admin-panel/?tab=audit_logs" class="btn btn-sm btn-outline">Full Log</a></div>
            <div class="table-wrap"><table><thead><tr><th>Action</th><th>Target</th><th>Details</th></tr></thead><tbody>{a_rows}</tbody></table></div>
          </div>
        </div>"""

    def _tab_jobs(csrf, q="", status_filter="all"):
        jobs = fetch_content_all("jobs", active_only=False, limit=300)
        q_low = q.lower()
        filtered = []
        for j in jobs:
            if status_filter == "active" and not j.get("is_active"):
                continue
            if status_filter == "inactive" and j.get("is_active"):
                continue
            if q_low and q_low not in f"{j.get('title','')} {j.get('organization','')} {j.get('sector','')} {j.get('state','')}".lower():
                continue
            filtered.append(j)

        rows = []
        for j in filtered:
            jid = _e(j.get("id"))
            active = bool(j.get("is_active"))
            url = _safe_url(j.get("officialUrl"))
            link = f' · <a href="{_e(url)}" target="_blank" style="color:#1d4ed8">Official ↗</a>' if url else ""
            rows.append(
                f"<tr>"
                f"<td><strong>{_e(j.get('title'))}</strong><br><small style='color:#64748b'>{_e(j.get('organization'))}{link}</small></td>"
                f"<td><span class='badge badge-blue'>{_e(j.get('sector') or 'other')}</span><br><small>{_e(j.get('state') or 'All-India')}</small></td>"
                f"<td>{_e(j.get('vacancies') or '—')}</td>"
                f"<td>{_e(j.get('lastDate') or '—')}</td>"
                f"<td>{'<span class=\"badge badge-green\">Active</span>' if active else '<span class=\"badge badge-red\">Hidden</span>'}</td>"
                f"<td><div class='actions'>"
                f"<a class='btn btn-sm btn-outline' href='/admin-panel/edit/jobs/{jid}/'>Edit</a>"
                f"<form method='post' action='/admin-panel/toggle/jobs/{jid}/'><input type='hidden' name='csrf_token' value='{_e(csrf)}'><button class='btn btn-sm btn-success'>{'Hide' if active else 'Show'}</button></form>"
                f"<form method='post' action='/admin-panel/delete/jobs/{jid}/' onsubmit=\"return confirm('Delete this job?');\"><input type='hidden' name='csrf_token' value='{_e(csrf)}'><button class='btn btn-sm btn-danger'>Delete</button></form>"
                f"</div></td></tr>"
            )

        return f"""
        <div class="card">
          <details class="create-box" {"open" if len(jobs) == 0 else ""}>
            <summary>+ Post New Job</summary>
            <form method="post" action="/admin-panel/create/jobs/">
              <input type="hidden" name="csrf_token" value="{_e(csrf)}">
              <div class="form-grid">
                <div class="field"><label>Job Title *</label><input name="title" type="text" required placeholder="e.g. SSC CGL 2026 Recruitment"></div>
                <div class="field"><label>Organization *</label><input name="organization" type="text" required placeholder="e.g. Staff Selection Commission"></div>
                <div class="field"><label>Sector</label><select name="sector">{_options(SECTOR_CHOICES, 'ssc')}</select></div>
                <div class="field"><label>State</label><select name="state">{_options(STATE_CHOICES, '')}</select></div>
                <div class="field"><label>Vacancies</label><input name="vacancies" type="text" placeholder="e.g. 14,582 Posts"></div>
                <div class="field"><label>Last Date</label><input name="lastDate" type="text" placeholder="e.g. 30 Jan 2027"></div>
                <div class="field"><label>Qualification</label><input name="qualification" type="text" placeholder="e.g. Bachelor's Degree"></div>
                <div class="field"><label>Badge</label><input name="badge" type="text" value="New"></div>
                <div class="field"><label>Official URL</label><input name="officialUrl" type="url" placeholder="https://ssc.gov.in"></div>
              </div>
              <div class="field"><label>Summary</label><textarea name="summary" placeholder="Short description shown on job card & recommendations."></textarea></div>
              <button type="submit" class="btn">Publish Job</button>
            </form>
          </details>
          <form method="get" action="/admin-panel/" class="toolbar">
            <input type="hidden" name="tab" value="jobs">
            <input type="search" name="q" value="{_e(q)}" placeholder="Search title, org, sector...">
            <select name="status">
              <option value="all" {"selected" if status_filter=="all" else ""}>All Status</option>
              <option value="active" {"selected" if status_filter=="active" else ""}>Active Only</option>
              <option value="inactive" {"selected" if status_filter=="inactive" else ""}>Hidden Only</option>
            </select>
            <button type="submit" class="btn btn-sm btn-outline">Filter</button>
            <a href="/admin-panel/?tab=jobs" class="btn btn-sm btn-outline">Reset</a>
          </form>
          <div class="table-wrap">
            <table><thead><tr><th>Job</th><th>Sector / State</th><th>Vacancies</th><th>Last Date</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{"".join(rows) or "<tr><td colspan='6' class='muted'>No matching jobs found.</td></tr>"}</tbody></table>
          </div>
        </div>"""

    def _tab_portal_collection(col, csrf, q=""):
        cfg = PORTAL_ITEM_CONFIG[col]
        items = fetch_content_all(col, active_only=False, limit=300)
        q_low = q.lower()
        filtered = [i for i in items if not q_low or q_low in f"{i.get('title','')} {i.get('organization','')} {i.get('authority','')}".lower()]
        rows = []
        for it in filtered:
            iid = _e(it.get("id"))
            active = bool(it.get("is_active"))
            url = _safe_url(it.get("officialUrl"))
            link = f' · <a href="{_e(url)}" target="_blank" style="color:#1d4ed8">Official ↗</a>' if url else ""
            rows.append(
                f"<tr>"
                f"<td><strong>{_e(it.get('title'))}</strong><br><small style='color:#64748b'>{_e(it.get('organization'))}{link}</small></td>"
                f"<td><span class='badge badge-blue'>{_e(it.get('badge'))}</span></td>"
                f"<td>{_e(it.get('field1Value') or '—')}</td>"
                f"<td>{_e(it.get('field2Value') or '—')}</td>"
                f"<td>{'<span class=\"badge badge-green\">Active</span>' if active else '<span class=\"badge badge-red\">Hidden</span>'}</td>"
                f"<td><div class='actions'>"
                f"<a class='btn btn-sm btn-outline' href='/admin-panel/edit/{col}/{iid}/'>Edit</a>"
                f"<form method='post' action='/admin-panel/toggle/{col}/{iid}/'><input type='hidden' name='csrf_token' value='{_e(csrf)}'><button class='btn btn-sm btn-success'>{'Hide' if active else 'Show'}</button></form>"
                f"<form method='post' action='/admin-panel/delete/{col}/{iid}/' onsubmit=\"return confirm('Delete this item?');\"><input type='hidden' name='csrf_token' value='{_e(csrf)}'><button class='btn btn-sm btn-danger'>Delete</button></form>"
                f"</div></td></tr>"
            )
        return f"""
        <div class="card">
          <details class="create-box">
            <summary>+ Add {_e(cfg['label'])}</summary>
            <form method="post" action="/admin-panel/create/{col}/">
              <input type="hidden" name="csrf_token" value="{_e(csrf)}">
              <div class="form-grid">
                <div class="field"><label>Title *</label><input name="title" type="text" required></div>
                <div class="field"><label>Organization *</label><input name="organization" type="text" required></div>
                <div class="field"><label>Authority / Category</label><select name="authority">{_options(SECTOR_CHOICES, 'ssc')}</select></div>
                <div class="field"><label>Badge</label><input name="badge" type="text" value="{_e(cfg['badge_default'])}"></div>
                <div class="field"><label>{_e(cfg['field1_label'])}</label><input name="field1Value" type="text" placeholder="{_e(cfg['field1_placeholder'])}"></div>
                <div class="field"><label>{_e(cfg['field2_label'])}</label><input name="field2Value" type="text" placeholder="{_e(cfg['field2_placeholder'])}"></div>
                <div class="field"><label>{_e(cfg['field3_label'])}</label><input name="field3Value" type="text" placeholder="{_e(cfg['field3_placeholder'])}"></div>
                <div class="field"><label>Official URL</label><input name="officialUrl" type="url" placeholder="https://..."></div>
              </div>
              <button type="submit" class="btn">Publish {_e(cfg['label'])}</button>
            </form>
          </details>
          <form method="get" action="/admin-panel/" class="toolbar">
            <input type="hidden" name="tab" value="{col}">
            <input type="search" name="q" value="{_e(q)}" placeholder="Search {_e(cfg['plural'].lower())}...">
            <button type="submit" class="btn btn-sm btn-outline">Search</button>
          </form>
          <div class="table-wrap">
            <table><thead><tr><th>{_e(cfg['label'])}</th><th>Badge</th><th>{_e(cfg['field1_label'])}</th><th>{_e(cfg['field2_label'])}</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{"".join(rows) or "<tr><td colspan='6' class='muted'>No items found.</td></tr>"}</tbody></table>
          </div>
        </div>"""

    def _tab_updates(csrf):
        items = fetch_content_all("updates", active_only=False, limit=200)
        rows = []
        for it in items:
            iid = _e(it.get("id"))
            active = bool(it.get("is_active"))
            rows.append(
                f"<tr>"
                f"<td><span class='badge badge-blue'>{_e(it.get('category'))}</span></td>"
                f"<td>{_e(it.get('text'))}</td>"
                f"<td><code>{_e(it.get('href'))}</code></td>"
                f"<td>{'<span class=\"badge badge-green\">Active</span>' if active else '<span class=\"badge badge-red\">Hidden</span>'}</td>"
                f"<td><div class='actions'>"
                f"<a class='btn btn-sm btn-outline' href='/admin-panel/edit/updates/{iid}/'>Edit</a>"
                f"<form method='post' action='/admin-panel/toggle/updates/{iid}/'><input type='hidden' name='csrf_token' value='{_e(csrf)}'><button class='btn btn-sm btn-success'>{'Hide' if active else 'Show'}</button></form>"
                f"<form method='post' action='/admin-panel/delete/updates/{iid}/' onsubmit=\"return confirm('Delete ticker update?');\"><input type='hidden' name='csrf_token' value='{_e(csrf)}'><button class='btn btn-sm btn-danger'>Delete</button></form>"
                f"</div></td></tr>"
            )
        cat_opts = _options([(k, k) for k in UPDATE_CATEGORY_HREFS], "Latest Jobs")
        return f"""
        <div class="card">
          <details class="create-box">
            <summary>+ Add Ticker Update</summary>
            <form method="post" action="/admin-panel/create/updates/">
              <input type="hidden" name="csrf_token" value="{_e(csrf)}">
              <div class="form-grid">
                <div class="field"><label>Category</label><select name="category">{cat_opts}</select></div>
                <div class="field"><label>Headline Text *</label><input name="text" type="text" required placeholder="e.g. SSC CGL 2026 Tier-1 Out Now"></div>
              </div>
              <button type="submit" class="btn">Publish Update</button>
            </form>
          </details>
          <div class="table-wrap">
            <table><thead><tr><th>Category</th><th>Headline</th><th>Link</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{"".join(rows) or "<tr><td colspan='5' class='muted'>No ticker updates yet.</td></tr>"}</tbody></table>
          </div>
        </div>"""

    def _tab_users(csrf, q="", ufilter="all"):
        users = list_users(search=q, limit=500)
        filtered = []
        for u in users:
            if ufilter == "verified" and not u.get("email_verified"):
                continue
            if ufilter == "unverified" and u.get("email_verified"):
                continue
            if ufilter == "sms" and not (u.get("mobile") and u.get("mobile_alerts_opt_in")):
                continue
            filtered.append(u)

        rows = []
        for u in filtered:
            uid = _e(u.get("id"))
            verified = bool(u.get("email_verified"))
            sms_on = bool(u.get("mobile") and u.get("mobile_alerts_opt_in"))
            prefs = ", ".join(k for k, v in (u.get("alert_prefs") or {}).items() if v) or "None"
            interests = ", ".join(u.get("job_interests") or []) or u.get("exam_interest") or "—"
            rows.append(
                f"<tr>"
                f"<td>{uid}</td>"
                f"<td><strong>{_e(u.get('name'))}</strong></td>"
                f"<td>{_e(u.get('email'))}<br>{'<span class=\"badge badge-green\">Verified</span>' if verified else '<span class=\"badge badge-amber\">Unverified</span>'}</td>"
                f"<td>{_e(u.get('mobile') or '—')}<br>{'<span class=\"badge badge-blue\">SMS Opt-In</span>' if sms_on else '<span class=\"badge\">No SMS</span>'}</td>"
                f"<td>{_e(u.get('qualification') or 'any')}<br><small>{_e(u.get('location') or 'all')}</small></td>"
                f"<td>{_e(interests)}</td>"
                f"<td>{len(u.get('saved_ids') or [])}</td>"
                f"<td><small>{_e(prefs)}</small></td>"
                f"<td><span class='badge badge-green'>Hashed</span></td>"
                f"<td style='white-space:nowrap'><small>{_e(_fmt_time(u.get('created_at')))}</small></td>"
                f"<td><div class='actions'>"
                f"<a class='btn btn-sm btn-outline' href='/admin-panel/users/{uid}/'>Manage</a>"
                f"<form method='post' action='/admin-panel/users/{uid}/toggle-verify/'><input type='hidden' name='csrf_token' value='{_e(csrf)}'><button class='btn btn-sm btn-success'>{'Unverify' if verified else 'Verify'}</button></form>"
                f"<form method='post' action='/admin-panel/users/{uid}/delete/' onsubmit=\"return confirm('Permanently delete this user?');\"><input type='hidden' name='csrf_token' value='{_e(csrf)}'><button class='btn btn-sm btn-danger'>Delete</button></form>"
                f"</div></td></tr>"
            )
        return f"""
        <div class="card">
          <div class="card-head">
            <div>
              <h2>Registered Users ({len(filtered)})</h2>
              <p class="muted">Passwords are stored as one-way cryptographic hashes (never plain text). Use <strong>Manage</strong> to edit profiles or set a new hashed password.</p>
            </div>
            <div class="actions">
              <a href="/admin-panel/users/export/?scope=optin" class="btn btn-sm btn-outline">Export SMS Opt-In CSV</a>
              <a href="/admin-panel/users/export/?scope=all" class="btn btn-sm">Export All CSV</a>
            </div>
          </div>
          <form method="get" action="/admin-panel/" class="toolbar">
            <input type="hidden" name="tab" value="users">
            <input type="search" name="q" value="{_e(q)}" placeholder="Search name, email, state...">
            <select name="filter">
              <option value="all" {"selected" if ufilter=="all" else ""}>All Users</option>
              <option value="verified" {"selected" if ufilter=="verified" else ""}>Verified Only</option>
              <option value="unverified" {"selected" if ufilter=="unverified" else ""}>Unverified Only</option>
              <option value="sms" {"selected" if ufilter=="sms" else ""}>SMS Opt-In Only</option>
            </select>
            <button type="submit" class="btn btn-sm btn-outline">Filter</button>
            <a href="/admin-panel/?tab=users" class="btn btn-sm btn-outline">Reset</a>
          </form>
          <div class="table-wrap">
            <table><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Mobile</th><th>Qual / State</th><th>Interests</th><th>Saved</th><th>Alert Prefs</th><th>Password</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>{"".join(rows) or "<tr><td colspan='11' class='muted'>No matching users found.</td></tr>"}</tbody></table>
          </div>
        </div>"""

    def _tab_contacts(csrf, q=""):
        msgs = list_contact_messages(limit=200)
        q_low = q.lower()
        filtered = [m for m in msgs if not q_low or q_low in f"{m.get('name','')} {m.get('email','')} {m.get('subject','')} {m.get('message','')}".lower()]
        rows = "".join(
            f"<tr>"
            f"<td><strong>{_e(m.get('name'))}</strong><br><a href='mailto:{_e(m.get('email'))}' style='color:#1d4ed8;font-size:12px;'>{_e(m.get('email'))}</a></td>"
            f"<td><strong>{_e(m.get('subject'))}</strong><br><span style='color:#334155'>{_e(m.get('message'))}</span></td>"
            f"<td style='white-space:nowrap'><small>{_e(_fmt_time(m.get('created_at')))}</small></td>"
            f"<td><div class='actions'>"
            f"<a class='btn btn-sm btn-outline' href='mailto:{_e(m.get('email'))}?subject=Re:%20{_e(m.get('subject'))}'>Reply</a>"
            f"<form method='post' action='/admin-panel/contacts/{_e(m.get('id'))}/delete/' onsubmit=\"return confirm('Delete this message?');\"><input type='hidden' name='csrf_token' value='{_e(csrf)}'><button class='btn btn-sm btn-danger'>Delete</button></form>"
            f"</div></td></tr>"
            for m in filtered
        )
        return f"""
        <div class="card">
          <div class="card-head"><div><h2>Contact Messages ({len(filtered)})</h2><p class="muted">Submissions from the public Contact Us form.</p></div></div>
          <form method="get" action="/admin-panel/" class="toolbar">
            <input type="hidden" name="tab" value="contacts">
            <input type="search" name="q" value="{_e(q)}" placeholder="Search sender, subject, message...">
            <button type="submit" class="btn btn-sm btn-outline">Search</button>
          </form>
          <div class="table-wrap">
            <table><thead><tr><th>From</th><th>Subject &amp; Message</th><th>Received</th><th>Actions</th></tr></thead>
            <tbody>{rows or "<tr><td colspan='4' class='muted'>No contact messages yet.</td></tr>"}</tbody></table>
          </div>
        </div>"""

    def _tab_alert_logs():
        logs = list_alert_logs(limit=200)
        rows = "".join(
            f"<tr><td>{_e(l.get('job_title'))}</td><td><code>{_e(l.get('mobile_masked'))}</code></td>"
            f"<td>{_e(l.get('provider'))}</td>"
            f"<td><span class='badge {'badge-green' if l.get('status')=='sent' else ('badge-red' if l.get('status')=='failed' else 'badge-blue')}'>{_e(l.get('status'))}</span>"
            f"{'<br><small style=\"color:#b91c1c\">'+_e(l.get('error'))+'</small>' if l.get('error') else ''}</td>"
            f"<td style='white-space:nowrap'><small>{_e(_fmt_time(l.get('updated_at')))}</small></td></tr>"
            for l in logs
        )
        return f"""
        <div class="card">
          <h2>Mobile Alert Delivery Logs</h2>
          <p class="muted">Phone numbers are masked to protect user privacy.</p>
          <div class="table-wrap" style="margin-top:12px;">
            <table><thead><tr><th>Job Title</th><th>Mobile</th><th>Provider</th><th>Status</th><th>Updated</th></tr></thead>
            <tbody>{rows or "<tr><td colspan='5' class='muted'>No alert logs recorded yet.</td></tr>"}</tbody></table>
          </div>
        </div>"""

    def _tab_audit_logs():
        logs = list_audit_logs(limit=200)
        rows = "".join(
            f"<tr><td style='white-space:nowrap'><small>{_e(_fmt_time(l.get('created_at')))}</small></td>"
            f"<td><code>{_e(l.get('actor'))}</code></td>"
            f"<td><span class='badge badge-blue'>{_e(l.get('action'))}</span></td>"
            f"<td>{_e(l.get('target_type'))} {_e(l.get('target_id'))}</td>"
            f"<td>{_e(l.get('details'))}</td></tr>"
            for l in logs
        )
        return f"""
        <div class="card">
          <h2>Security &amp; Audit Logs</h2>
          <p class="muted">Tracks admin logins, content updates, user edits, password resets, and deletions.</p>
          <div class="table-wrap" style="margin-top:12px;">
            <table><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Target</th><th>Details</th></tr></thead>
            <tbody>{rows or "<tr><td colspan='5' class='muted'>No audit logs recorded yet.</td></tr>"}</tbody></table>
          </div>
        </div>"""

    def _tab_settings(csrf):
        ok, err = ping_database()
        mode, _ = _admin_mode()
        pw_card = (
            """<p class="muted">Admin login is locked to <code>ADMIN_API_KEY</code> in <code>.env</code>. Update it in <code>.env</code> and restart Flask to change it.</p>"""
            if mode == "env_key"
            else f"""
            <form method="post" action="/admin-panel/settings/password/" style="max-width:420px;">
              <input type="hidden" name="csrf_token" value="{_e(csrf)}">
              <div class="field"><label>Current Admin Password</label><input type="password" name="current_password" required></div>
              <div class="field"><label>New Admin Password (min 8 chars)</label><input type="password" name="new_password" minlength="8" required></div>
              <div class="field"><label>Confirm New Password</label><input type="password" name="confirm_password" minlength="8" required></div>
              <button type="submit" class="btn">Update Admin Password</button>
            </form>"""
        )
        return f"""
        <div class="card">
          <h2>System Status</h2>
          <div class="kv-grid" style="margin-top:14px;">
            <div class="kv"><small>Backend Framework</small><strong>Flask (Python)</strong></div>
            <div class="kv"><small>Mode</small><strong>{'Development (Debug ON)' if debug else 'Production'}</strong></div>
            <div class="kv"><small>MySQL Database</small><strong>{'Connected ✅' if ok else 'Error: ' + _e(err)}</strong></div>
            <div class="kv"><small>MySQL Host / DB</small><strong>{_e(os.environ.get('MYSQL_HOST','127.0.0.1'))} / {_e(os.environ.get('MYSQL_DATABASE','alphabetacareers'))}</strong></div>
            <div class="kv"><small>Admin Auth Mode</small><strong>{'Environment Key' if mode=='env_key' else 'Hashed DB Password'}</strong></div>
            <div class="kv"><small>Allowed CORS Origins</small><strong>{_e(', '.join(origins))}</strong></div>
          </div>
        </div>
        <div class="card">
          <h2>Change Admin Password</h2>
          {pw_card}
        </div>"""

    # ------------------------------------------------------------------
    # Routes
    # ------------------------------------------------------------------
    @bp.get("/")
    def home():
        csrf, new_csrf = _get_csrf()
        flash = _read_flash()
        if not is_mysql_configured():
            return _render_shell(
                "Database Setup Required",
                "<h1>MySQL Not Configured</h1><p class='muted'>Set <code>MYSQL_HOST</code>, <code>MYSQL_USER</code>, <code>MYSQL_PASSWORD</code>, and <code>MYSQL_DATABASE</code> in <code>.env</code>.</p>",
                csrf, new_csrf, flash=flash,
            )
        admin = _get_admin()
        mode, _ = _admin_mode()
        if not admin:
            if mode == "unclaimed":
                body = f"""
                <h1>Set Up Admin Password</h1>
                <p class="muted" style="margin-bottom:16px;">Create an admin password (min 8 characters) to lock this console.</p>
                <form method="post" action="/admin-panel/claim/">
                  <input type="hidden" name="csrf_token" value="{_e(csrf)}">
                  <div class="field"><label>New Password</label><input type="password" name="password" minlength="8" required></div>
                  <div class="field"><label>Confirm Password</label><input type="password" name="confirm_password" minlength="8" required></div>
                  <button type="submit" class="btn" style="width:100%;">Save Password &amp; Sign In</button>
                </form>"""
                return _render_shell("First-Run Setup", body, csrf, new_csrf, flash=flash)
            lbl = "Admin API Key" if mode == "env_key" else "Admin Password"
            body = f"""
            <h1>Admin Sign In</h1>
            <p class="muted" style="margin-bottom:16px;">Enter your {lbl.lower()} to access AlphaBetaCareers Admin Console.</p>
            <form method="post" action="/admin-panel/login/">
              <input type="hidden" name="csrf_token" value="{_e(csrf)}">
              <div class="field"><label>{lbl}</label><input type="password" name="secret" required autofocus></div>
              <button type="submit" class="btn" style="width:100%;">Sign In</button>
            </form>"""
            return _render_shell("Sign In", body, csrf, new_csrf, flash=flash)

        tab = str(request.args.get("tab") or "overview").strip().lower()
        if tab not in VALID_TABS:
            tab = "overview"
        q = str(request.args.get("q") or "").strip()[:100]
        if tab == "overview":
            title, body = "Overview Dashboard", _tab_overview()
        elif tab == "jobs":
            title, body = "Jobs Management", _tab_jobs(csrf, q, str(request.args.get("status") or "all"))
        elif tab in PORTAL_ITEM_CONFIG:
            title, body = PORTAL_ITEM_CONFIG[tab]["plural"], _tab_portal_collection(tab, csrf, q)
        elif tab == "updates":
            title, body = "Ticker Updates", _tab_updates(csrf)
        elif tab == "users":
            title, body = "User Management", _tab_users(csrf, q, str(request.args.get("filter") or "all"))
        elif tab == "contacts":
            title, body = "Contact Messages", _tab_contacts(csrf, q)
        elif tab == "alert_logs":
            title, body = "Alert Logs", _tab_alert_logs()
        elif tab == "audit_logs":
            title, body = "Audit Logs", _tab_audit_logs()
        else:
            title, body = "Settings & Security", _tab_settings(csrf)
        return _render_shell(title, body, csrf, new_csrf, active_tab=tab, admin=admin, flash=flash)

    @bp.post("/claim/")
    def claim():
        if not _valid_csrf():
            return _redirect_flash("/admin-panel/", "error", "Security check failed. Refresh and try again.")
        if _admin_mode()[0] != "unclaimed":
            return _redirect_flash("/admin-panel/", "error", "Admin password is already configured.")
        pw = str(request.form.get("password") or "")
        pw2 = str(request.form.get("confirm_password") or "")
        if len(pw) < 8:
            return _redirect_flash("/admin-panel/", "error", "Password must be at least 8 characters.")
        if pw != pw2:
            return _redirect_flash("/admin-panel/", "error", "Passwords do not match.")
        claim_admin_password(generate_password_hash(pw), _now_iso())
        log_audit_event("admin:primary", "admin_claim", "admin_config", "primary", "Initial admin password created", _now_iso())
        resp = _redirect_flash("/admin-panel/", "success", "Admin password saved. Welcome!")
        resp.set_cookie(ADMIN_COOKIE_NAME, _issue_admin("primary"), max_age=ADMIN_TOKEN_MAX_AGE, httponly=True, samesite="Lax", secure=not debug, path="/admin-panel/")
        return resp

    @bp.post("/login/")
    def login():
        if not _valid_csrf():
            return _redirect_flash("/admin-panel/", "error", "Security check failed. Refresh and try again.")
        secret = str(request.form.get("secret") or "").strip()
        mode, doc = _admin_mode()
        if mode == "env_key" and hmac.compare_digest(os.environ.get("ADMIN_API_KEY", "").strip(), secret):
            log_audit_event("admin:env_key", "admin_login", "session", "", "Console login succeeded", _now_iso())
            resp = _redirect_flash("/admin-panel/", "success", "Signed in.")
            resp.set_cookie(ADMIN_COOKIE_NAME, _issue_admin("env-admin"), max_age=ADMIN_TOKEN_MAX_AGE, httponly=True, samesite="Lax", secure=not debug, path="/admin-panel/")
            return resp
        if mode == "claimed" and doc and check_password_hash(doc.get("password_hash", ""), secret):
            log_audit_event("admin:primary", "admin_login", "session", "", "Console login succeeded", _now_iso())
            resp = _redirect_flash("/admin-panel/", "success", "Signed in.")
            resp.set_cookie(ADMIN_COOKIE_NAME, _issue_admin("primary"), max_age=ADMIN_TOKEN_MAX_AGE, httponly=True, samesite="Lax", secure=not debug, path="/admin-panel/")
            return resp
        return _redirect_flash("/admin-panel/", "error", "Invalid admin password or key.")

    @bp.post("/logout/")
    def logout():
        resp = _redirect_flash("/admin-panel/", "info", "Signed out.")
        resp.delete_cookie(ADMIN_COOKIE_NAME, path="/admin-panel/")
        return resp

    @bp.post("/create/<collection_name>/")
    def create_item(collection_name):
        admin, redir = _guard_admin()
        if redir:
            return redir
        col = collection_name.strip().lower()
        if col not in CONTENT_COLLECTIONS or not _valid_csrf():
            return _redirect_flash("/admin-panel/", "error", "Invalid request.")
        if col == "jobs":
            raw = {
                "title": request.form.get("title", ""),
                "organization": request.form.get("organization", ""),
                "sector": request.form.get("sector", "other-jobs"),
                "state": request.form.get("state", ""),
                "vacancies": request.form.get("vacancies", ""),
                "lastDate": request.form.get("lastDate", ""),
                "qualification": request.form.get("qualification", ""),
                "badge": request.form.get("badge", "New") or "New",
                "badgeVariant": "new",
                "officialUrl": request.form.get("officialUrl", ""),
                "summary": request.form.get("summary", ""),
                "is_active": True,
            }
        elif col == "updates":
            cat = str(request.form.get("category") or "Latest Jobs").strip()
            if cat not in UPDATE_CATEGORY_HREFS:
                cat = "Latest Jobs"
            raw = {
                "category": cat,
                "href": UPDATE_CATEGORY_HREFS[cat],
                "labelClass": CATEGORY_LABEL_CLASSES.get(cat, "text-light-on-surface"),
                "text": request.form.get("text", ""),
                "is_active": True,
            }
        else:
            cfg = PORTAL_ITEM_CONFIG[col]
            raw = {
                "title": request.form.get("title", ""),
                "organization": request.form.get("organization", ""),
                "authority": request.form.get("authority", "other-jobs"),
                "badge": request.form.get("badge", cfg["badge_default"]) or cfg["badge_default"],
                "badgeVariant": "live" if col in ("admit_cards", "results", "syllabus") else "new",
                "field1Label": cfg["field1_label"],
                "field1Value": request.form.get("field1Value", ""),
                "field1Tabular": cfg["field1_tabular"],
                "field2Label": cfg["field2_label"],
                "field2Value": request.form.get("field2Value", ""),
                "field2Class": cfg["field2_class"],
                "field3Label": cfg["field3_label"],
                "field3Value": request.form.get("field3Value", ""),
                "officialUrl": request.form.get("officialUrl", ""),
                "is_active": True,
            }
        clean, err = _sanitize_content(raw, is_create=True)
        if err:
            return _redirect_flash(f"/admin-panel/?tab={col}", "error", err)
        created = insert_content(col, clean)
        _audit(admin, "create", col, (created or {}).get("id", ""), clean.get("title") or clean.get("text") or "")
        return _redirect_flash(f"/admin-panel/?tab={col}", "success", "Item published successfully.")

    @bp.post("/toggle/<collection_name>/<item_id>/")
    def toggle_item(collection_name, item_id):
        admin, redir = _guard_admin()
        if redir:
            return redir
        col = collection_name.strip().lower()
        if col not in CONTENT_COLLECTIONS or not _valid_csrf():
            return _redirect_flash("/admin-panel/", "error", "Invalid request.")
        item = fetch_content_by_id(col, item_id)
        if not item:
            return _redirect_flash(f"/admin-panel/?tab={col}", "error", "Item not found.")
        new_state = not bool(item.get("is_active"))
        update_content(col, item_id, {"is_active": new_state})
        _audit(admin, "toggle_active", col, item_id, f"Set is_active={new_state}")
        return _redirect_flash(f"/admin-panel/?tab={col}", "success", f"Item is now {'Active' if new_state else 'Hidden'}.")

    @bp.post("/delete/<collection_name>/<item_id>/")
    def remove_item(collection_name, item_id):
        admin, redir = _guard_admin()
        if redir:
            return redir
        col = collection_name.strip().lower()
        if col not in CONTENT_COLLECTIONS or not _valid_csrf():
            return _redirect_flash("/admin-panel/", "error", "Invalid request.")
        if not delete_content(col, item_id):
            return _redirect_flash(f"/admin-panel/?tab={col}", "error", "Item not found.")
        _audit(admin, "delete", col, item_id, "Deleted item")
        return _redirect_flash(f"/admin-panel/?tab={col}", "success", "Item deleted.")

    @bp.route("/edit/<collection_name>/<item_id>/", methods=["GET", "POST"])
    def edit_item(collection_name, item_id):
        admin, redir = _guard_admin()
        if redir:
            return redir
        col = collection_name.strip().lower()
        if col not in CONTENT_COLLECTIONS:
            return _redirect_flash("/admin-panel/", "error", "Invalid section.")
        item = fetch_content_by_id(col, item_id)
        if not item:
            return _redirect_flash(f"/admin-panel/?tab={col}", "error", "Item not found.")
        if request.method == "POST":
            if not _valid_csrf():
                return _redirect_flash(f"/admin-panel/?tab={col}", "error", "Security check failed.")
            if col == "jobs":
                raw = {
                    "title": request.form.get("title", ""),
                    "organization": request.form.get("organization", ""),
                    "sector": request.form.get("sector", "other-jobs"),
                    "state": request.form.get("state", ""),
                    "vacancies": request.form.get("vacancies", ""),
                    "lastDate": request.form.get("lastDate", ""),
                    "qualification": request.form.get("qualification", ""),
                    "badge": request.form.get("badge", "New"),
                    "officialUrl": request.form.get("officialUrl", ""),
                    "summary": request.form.get("summary", ""),
                    "is_active": request.form.get("is_active") == "1",
                }
            elif col == "updates":
                cat = str(request.form.get("category") or "Latest Jobs").strip()
                if cat not in UPDATE_CATEGORY_HREFS:
                    cat = "Latest Jobs"
                raw = {
                    "category": cat,
                    "href": UPDATE_CATEGORY_HREFS[cat],
                    "labelClass": CATEGORY_LABEL_CLASSES.get(cat, "text-light-on-surface"),
                    "text": request.form.get("text", ""),
                    "is_active": request.form.get("is_active") == "1",
                }
            else:
                raw = {
                    "title": request.form.get("title", ""),
                    "organization": request.form.get("organization", ""),
                    "authority": request.form.get("authority", "other-jobs"),
                    "badge": request.form.get("badge", ""),
                    "field1Value": request.form.get("field1Value", ""),
                    "field2Value": request.form.get("field2Value", ""),
                    "field3Value": request.form.get("field3Value", ""),
                    "officialUrl": request.form.get("officialUrl", ""),
                    "is_active": request.form.get("is_active") == "1",
                }
            clean, err = _sanitize_content(raw, is_create=False)
            if err:
                return _redirect_flash(f"/admin-panel/edit/{col}/{item_id}/", "error", err)
            update_content(col, item_id, clean)
            _audit(admin, "update", col, item_id, clean.get("title") or clean.get("text") or "Updated")
            return _redirect_flash(f"/admin-panel/?tab={col}", "success", "Changes saved.")

        csrf, new_csrf = _get_csrf()
        checked = "checked" if item.get("is_active") else ""
        if col == "jobs":
            fields = f"""
            <div class="form-grid">
              <div class="field"><label>Title *</label><input name="title" type="text" required value="{_e(item.get('title'))}"></div>
              <div class="field"><label>Organization *</label><input name="organization" type="text" required value="{_e(item.get('organization'))}"></div>
              <div class="field"><label>Sector</label><select name="sector">{_options(SECTOR_CHOICES, item.get('sector'))}</select></div>
              <div class="field"><label>State</label><select name="state">{_options(STATE_CHOICES, item.get('state'))}</select></div>
              <div class="field"><label>Vacancies</label><input name="vacancies" type="text" value="{_e(item.get('vacancies'))}"></div>
              <div class="field"><label>Last Date</label><input name="lastDate" type="text" value="{_e(item.get('lastDate'))}"></div>
              <div class="field"><label>Qualification</label><input name="qualification" type="text" value="{_e(item.get('qualification'))}"></div>
              <div class="field"><label>Badge</label><input name="badge" type="text" value="{_e(item.get('badge'))}"></div>
              <div class="field"><label>Official URL</label><input name="officialUrl" type="url" value="{_e(item.get('officialUrl'))}"></div>
            </div>
            <div class="field"><label>Summary</label><textarea name="summary">{_e(item.get('summary'))}</textarea></div>"""
        elif col == "updates":
            fields = f"""
            <div class="form-grid">
              <div class="field"><label>Category</label><select name="category">{_options([(k,k) for k in UPDATE_CATEGORY_HREFS], item.get('category'))}</select></div>
              <div class="field"><label>Headline *</label><input name="text" type="text" required value="{_e(item.get('text'))}"></div>
            </div>"""
        else:
            cfg = PORTAL_ITEM_CONFIG[col]
            fields = f"""
            <div class="form-grid">
              <div class="field"><label>Title *</label><input name="title" type="text" required value="{_e(item.get('title'))}"></div>
              <div class="field"><label>Organization *</label><input name="organization" type="text" required value="{_e(item.get('organization'))}"></div>
              <div class="field"><label>Authority</label><select name="authority">{_options(SECTOR_CHOICES, item.get('authority'))}</select></div>
              <div class="field"><label>Badge</label><input name="badge" type="text" value="{_e(item.get('badge'))}"></div>
              <div class="field"><label>{_e(cfg['field1_label'])}</label><input name="field1Value" type="text" value="{_e(item.get('field1Value'))}"></div>
              <div class="field"><label>{_e(cfg['field2_label'])}</label><input name="field2Value" type="text" value="{_e(item.get('field2Value'))}"></div>
              <div class="field"><label>{_e(cfg['field3_label'])}</label><input name="field3Value" type="text" value="{_e(item.get('field3Value'))}"></div>
              <div class="field"><label>Official URL</label><input name="officialUrl" type="url" value="{_e(item.get('officialUrl'))}"></div>
            </div>"""

        body = f"""
        <div style="margin-bottom:14px;"><a href="/admin-panel/?tab={col}" class="btn btn-sm btn-outline">← Back to {_e(col.replace('_',' ').title())}</a></div>
        <div class="card">
          <div class="card-head"><div><h2>Edit Item</h2><p class="muted">ID: <code>{_e(item_id)}</code></p></div></div>
          <form method="post" action="/admin-panel/edit/{col}/{_e(item_id)}/">
            <input type="hidden" name="csrf_token" value="{_e(csrf)}">
            {fields}
            <div class="field"><label class="check-row"><input type="checkbox" name="is_active" value="1" {checked}> Active (visible on public website)</label></div>
            <div class="actions"><button type="submit" class="btn">Save Changes</button><a href="/admin-panel/?tab={col}" class="btn btn-outline">Cancel</a></div>
          </form>
        </div>"""
        return _render_shell("Edit Item", body, csrf, new_csrf, active_tab=col, admin=admin, flash=_read_flash())

    @bp.route("/users/<int:user_id>/", methods=["GET", "POST"])
    def manage_user(user_id):
        admin, redir = _guard_admin()
        if redir:
            return redir
        user = get_user_by_id(user_id)
        if not user:
            return _redirect_flash("/admin-panel/?tab=users", "error", "User not found.")

        if request.method == "POST":
            if not _valid_csrf():
                return _redirect_flash(f"/admin-panel/users/{user_id}/", "error", "Security check failed.")
            name = str(request.form.get("name") or "").strip()[:120]
            raw_mobile = re.sub(r"\D", "", str(request.form.get("mobile") or ""))
            if raw_mobile and not MOBILE_REGEX.match(raw_mobile):
                return _redirect_flash(f"/admin-panel/users/{user_id}/", "error", "Mobile must be a valid 10-digit Indian number or blank.")
            interests = [s.strip().lower() for s in str(request.form.get("job_interests") or "").split(",") if s.strip()][:20]
            alert_prefs = {k: (request.form.get(f"pref_{k}") == "1") for k, _ in DEFAULT_ALERT_KEYS}
            update_user_by_id(
                user_id,
                {
                    "name": name or user.get("name", ""),
                    "mobile": raw_mobile,
                    "mobile_alerts_opt_in": bool(raw_mobile) and (request.form.get("mobile_alerts_opt_in") == "1"),
                    "email_verified": request.form.get("email_verified") == "1",
                    "qualification": str(request.form.get("qualification") or "any"),
                    "location": str(request.form.get("location") or "all"),
                    "job_interests": interests,
                    "exam_interest": interests[0] if interests else "",
                    "alert_prefs": alert_prefs,
                },
            )
            _audit(admin, "update_user", "users", str(user_id), f"Updated profile for {user.get('email')}")
            return _redirect_flash(f"/admin-panel/users/{user_id}/", "success", "User profile updated.")

        csrf, new_csrf = _get_csrf()
        prefs = user.get("alert_prefs") or {}
        pref_boxes = "".join(
            f'<label class="check-row"><input type="checkbox" name="pref_{k}" value="1" {"checked" if prefs.get(k) else ""}> {_e(lbl)}</label>'
            for k, lbl in DEFAULT_ALERT_KEYS
        )
        interests_str = ", ".join(user.get("job_interests") or [])
        body = f"""
        <div style="margin-bottom:14px;"><a href="/admin-panel/?tab=users" class="btn btn-sm btn-outline">← Back to Users</a></div>
        <div class="split-2">
          <div class="card">
            <h2>Edit User Profile</h2>
            <p class="muted" style="margin-bottom:14px;">ID: <code>{_e(user['id'])}</code> · Email: <strong>{_e(user['email'])}</strong> · Joined: {_e(_fmt_time(user.get('created_at')))}</p>
            <form method="post" action="/admin-panel/users/{user_id}/">
              <input type="hidden" name="csrf_token" value="{_e(csrf)}">
              <div class="form-grid">
                <div class="field"><label>Full Name</label><input name="name" type="text" required value="{_e(user.get('name'))}"></div>
                <div class="field"><label>Mobile (10 digits)</label><input name="mobile" type="text" maxlength="10" value="{_e(user.get('mobile'))}"></div>
                <div class="field"><label>Qualification</label><select name="qualification">{_options(QUAL_CHOICES, user.get('qualification'))}</select></div>
                <div class="field"><label>Location / State</label><select name="location">{_options([('all','All India')]+STATE_CHOICES[1:], user.get('location'))}</select></div>
              </div>
              <div class="field"><label>Job Interests (comma-separated slugs)</label><input name="job_interests" type="text" value="{_e(interests_str)}" placeholder="e.g. ssc, banking, railways"></div>
              <div class="field">
                <label class="check-row"><input type="checkbox" name="email_verified" value="1" {"checked" if user.get('email_verified') else ""}> Email Verified</label>
                <label class="check-row"><input type="checkbox" name="mobile_alerts_opt_in" value="1" {"checked" if user.get('mobile_alerts_opt_in') else ""}> SMS Alerts Opt-In</label>
              </div>
              <div class="field"><label>Alert Preferences</label><div>{pref_boxes}</div></div>
              <button type="submit" class="btn">Save Profile</button>
            </form>
          </div>
          <div>
            <div class="card">
              <h2>Reset User Password</h2>
              <p class="muted" style="margin-bottom:14px;">Passwords are stored as one-way hashes (never plain text). Set a new password below to reset access for this user.</p>
              <form method="post" action="/admin-panel/users/{user_id}/reset-password/">
                <input type="hidden" name="csrf_token" value="{_e(csrf)}">
                <div class="field"><label>New Password (min 6 chars)</label><input type="password" name="new_password" minlength="6" required></div>
                <button type="submit" class="btn">Set New Password</button>
              </form>
            </div>
            <div class="card">
              <h2>Saved Bookmarks ({len(user.get('saved_ids') or [])})</h2>
              <p class="muted">{_e(', '.join(user.get('saved_ids') or []) or 'No saved items.')}</p>
            </div>
            <div class="card" style="border-color:#fecaca;">
              <h2 style="color:#b91c1c;">Danger Zone</h2>
              <p class="muted" style="margin-bottom:12px;">Permanently delete this user account and preferences from MySQL.</p>
              <form method="post" action="/admin-panel/users/{user_id}/delete/" onsubmit="return confirm('Permanently delete {_e(user.get('email'))}?');">
                <input type="hidden" name="csrf_token" value="{_e(csrf)}">
                <button type="submit" class="btn btn-danger">Delete User Account</button>
              </form>
            </div>
          </div>
        </div>"""
        return _render_shell(f"User: {user.get('name') or user.get('email')}", body, csrf, new_csrf, active_tab="users", admin=admin, flash=_read_flash())

    @bp.post("/users/<int:user_id>/reset-password/")
    def reset_user_password(user_id):
        admin, redir = _guard_admin()
        if redir:
            return redir
        if not _valid_csrf():
            return _redirect_flash(f"/admin-panel/users/{user_id}/", "error", "Security check failed.")
        new_pw = str(request.form.get("new_password") or "")
        if len(new_pw) < 6:
            return _redirect_flash(f"/admin-panel/users/{user_id}/", "error", "Password must be at least 6 characters.")
        user = get_user_by_id(user_id)
        if not user:
            return _redirect_flash("/admin-panel/?tab=users", "error", "User not found.")
        update_user_by_id(user_id, {"password_hash": generate_password_hash(new_pw), "reset_code_hash": None, "reset_expires_at": None})
        _audit(admin, "reset_user_password", "users", str(user_id), f"Reset password for {user.get('email')}")
        return _redirect_flash(f"/admin-panel/users/{user_id}/", "success", "User password updated (stored securely hashed).")

    @bp.post("/users/<int:user_id>/toggle-verify/")
    def toggle_verify_user(user_id):
        admin, redir = _guard_admin()
        if redir:
            return redir
        if not _valid_csrf():
            return _redirect_flash("/admin-panel/?tab=users", "error", "Security check failed.")
        user = get_user_by_id(user_id)
        if not user:
            return _redirect_flash("/admin-panel/?tab=users", "error", "User not found.")
        new_val = not bool(user.get("email_verified"))
        update_user_by_id(user_id, {"email_verified": new_val})
        _audit(admin, "toggle_verify", "users", str(user_id), f"email_verified={new_val}")
        return _redirect_flash("/admin-panel/?tab=users", "success", f"User marked {'Verified' if new_val else 'Unverified'}.")

    @bp.post("/users/<int:user_id>/delete/")
    def remove_user(user_id):
        admin, redir = _guard_admin()
        if redir:
            return redir
        if not _valid_csrf():
            return _redirect_flash("/admin-panel/?tab=users", "error", "Security check failed.")
        user = get_user_by_id(user_id)
        if not delete_user_by_id(user_id):
            return _redirect_flash("/admin-panel/?tab=users", "error", "User not found.")
        _audit(admin, "delete_user", "users", str(user_id), f"Deleted {(user or {}).get('email', user_id)}")
        return _redirect_flash("/admin-panel/?tab=users", "success", "User deleted.")

    @bp.get("/users/export/")
    def export_users():
        _, redir = _guard_admin()
        if redir:
            return redir
        scope = str(request.args.get("scope") or "optin").lower()
        users = list_users(limit=1000)
        if scope != "all":
            users = [u for u in users if u.get("mobile_alerts_opt_in") and u.get("mobile")]
        buf = io.StringIO()
        w = csv.writer(buf)
        w.writerow(["ID", "Name", "Email", "Mobile", "SMSOptIn", "EmailVerified", "Qualification", "Location", "Interests", "SavedCount", "AlertPrefs", "Joined"])
        for u in users:
            w.writerow([
                _csv_safe(u.get("id")),
                _csv_safe(u.get("name")),
                _csv_safe(u.get("email")),
                _csv_safe(u.get("mobile")),
                "yes" if u.get("mobile_alerts_opt_in") else "no",
                "yes" if u.get("email_verified") else "no",
                _csv_safe(u.get("qualification")),
                _csv_safe(u.get("location")),
                _csv_safe(", ".join(u.get("job_interests") or [])),
                len(u.get("saved_ids") or []),
                _csv_safe(json.dumps(u.get("alert_prefs") or {})),
                _csv_safe(u.get("created_at")),
            ])
        fname = "alphabetacareers_all_users.csv" if scope == "all" else "alphabetacareers_optin_users.csv"
        return _security_headers(Response(buf.getvalue(), mimetype="text/csv; charset=utf-8", headers={"Content-Disposition": f'attachment; filename="{fname}"'}))

    @bp.post("/contacts/<int:msg_id>/delete/")
    def remove_contact(msg_id):
        admin, redir = _guard_admin()
        if redir:
            return redir
        if not _valid_csrf():
            return _redirect_flash("/admin-panel/?tab=contacts", "error", "Security check failed.")
        if not delete_contact_message(msg_id):
            return _redirect_flash("/admin-panel/?tab=contacts", "error", "Message not found.")
        _audit(admin, "delete_contact", "contact_messages", str(msg_id), "Deleted contact message")
        return _redirect_flash("/admin-panel/?tab=contacts", "success", "Message deleted.")

    @bp.post("/settings/password/")
    def change_admin_pw():
        admin, redir = _guard_admin()
        if redir:
            return redir
        if not _valid_csrf():
            return _redirect_flash("/admin-panel/?tab=settings", "error", "Security check failed.")
        mode, doc = _admin_mode()
        if mode != "claimed" or not doc:
            return _redirect_flash("/admin-panel/?tab=settings", "error", "Cannot change password in environment-key mode.")
        cur_pw = str(request.form.get("current_password") or "")
        new_pw = str(request.form.get("new_password") or "")
        new_pw2 = str(request.form.get("confirm_password") or "")
        if not check_password_hash(doc.get("password_hash", ""), cur_pw):
            return _redirect_flash("/admin-panel/?tab=settings", "error", "Current admin password is incorrect.")
        if len(new_pw) < 8:
            return _redirect_flash("/admin-panel/?tab=settings", "error", "New password must be at least 8 characters.")
        if new_pw != new_pw2:
            return _redirect_flash("/admin-panel/?tab=settings", "error", "New passwords do not match.")
        update_admin_password(generate_password_hash(new_pw), _now_iso())
        _audit(admin, "change_admin_password", "admin_config", "primary", "Admin password rotated")
        return _redirect_flash("/admin-panel/?tab=settings", "success", "Admin password updated successfully.")

    return bp

import os
from pathlib import Path
from urllib.parse import urlparse
from django.core.management.utils import get_random_secret_key
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR.parent / ".env")


def _normalize_origin(raw_origin):
    origin = raw_origin.strip().rstrip("/")
    if not origin or origin == "*":
        return None
    parsed = urlparse(origin)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        return None
    return f"{parsed.scheme}://{parsed.netloc}"


DEBUG = os.environ.get("DJANGO_DEBUG", "True").strip().lower() == "true"

SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "").strip()
if not SECRET_KEY:
    if DEBUG:
        # Ephemeral dev-only key so local development works without production secrets.
        SECRET_KEY = get_random_secret_key()
    else:
        raise RuntimeError(
            "Set DJANGO_SECRET_KEY in your environment before running Django with DJANGO_DEBUG=False. "
            "Generate one with: python -c \"import secrets; print(secrets.token_urlsafe(50))\""
        )

_env_hosts = [
    host.strip()
    for host in os.environ.get("DJANGO_ALLOWED_HOSTS", "").split(",")
    if host.strip()
]
if _env_hosts:
    ALLOWED_HOSTS = _env_hosts
elif DEBUG:
    ALLOWED_HOSTS = ["localhost", "127.0.0.1"]
else:
    raise RuntimeError(
        "Set DJANGO_ALLOWED_HOSTS to your deployed backend hostname(s) when DJANGO_DEBUG=False."
    )

INSTALLED_APPS = [
    "django.contrib.contenttypes",
    "django.contrib.auth",
    "corsheaders",
    "rest_framework",
    "api",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.middleware.common.CommonMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"

# MongoDB is accessed through PyMongo in api/mongo_db.py.
DATABASES = {}

_ai_studio_origins = (
    "https://ais-dev-uzzeq56ufvgorfftjfruje-365616528431.asia-southeast1.run.app,"
    "https://ais-pre-uzzeq56ufvgorfftjfruje-365616528431.asia-southeast1.run.app"
)
_dev_default_origins = f"http://localhost:3000,http://127.0.0.1:3000,{_ai_studio_origins}"
_raw_cors_origins = os.environ.get("CORS_ALLOWED_ORIGINS", "").strip()
if not _raw_cors_origins:
    _raw_cors_origins = _dev_default_origins if DEBUG else _ai_studio_origins

CORS_ALLOWED_ORIGINS = [
    normalized
    for normalized in (_normalize_origin(o) for o in _raw_cors_origins.split(","))
    if normalized
]
CORS_ALLOW_ALL_ORIGINS = False
CORS_ALLOW_CREDENTIALS = False
CORS_ALLOW_HEADERS = [
    "accept",
    "authorization",
    "content-type",
    "x-admin-key",
]
CORS_ALLOW_METHODS = [
    "GET",
    "POST",
    "PATCH",
    "DELETE",
    "OPTIONS",
]

MONGODB_URI = (
    os.environ.get("MONGODB_URI", "").strip()
    or ("mongodb://127.0.0.1:27017" if DEBUG else "")
)
MONGODB_DATABASE = (
    os.environ.get("MONGODB_DATABASE", "alphabetacareers").strip()
    or "alphabetacareers"
)

# Mobile SMS notification settings (defaults to safe console preview in dev mode).
SMS_PROVIDER = os.environ.get("SMS_PROVIDER", "console").strip().lower() or "console"
FAST2SMS_API_KEY = os.environ.get("FAST2SMS_API_KEY", "").strip()
FAST2SMS_SENDER_ID = os.environ.get("FAST2SMS_SENDER_ID", "").strip()
FAST2SMS_ROUTE = os.environ.get("FAST2SMS_ROUTE", "q").strip() or "q"
TWILIO_ACCOUNT_SID = os.environ.get("TWILIO_ACCOUNT_SID", "").strip()
TWILIO_AUTH_TOKEN = os.environ.get("TWILIO_AUTH_TOKEN", "").strip()
TWILIO_FROM_NUMBER = os.environ.get("TWILIO_FROM_NUMBER", "").strip()
SITE_PUBLIC_URL = os.environ.get("SITE_PUBLIC_URL", "").strip()

# Email settings for Forgot Password reset codes.
# Defaults to console preview when EMAIL_HOST is unset.
EMAIL_HOST = os.environ.get("EMAIL_HOST", "").strip()
EMAIL_PORT = int(os.environ.get("EMAIL_PORT", "587").strip() or "587")
EMAIL_HOST_USER = os.environ.get("EMAIL_HOST_USER", "").strip()
EMAIL_HOST_PASSWORD = os.environ.get("EMAIL_HOST_PASSWORD", "").strip()
EMAIL_USE_TLS = os.environ.get("EMAIL_USE_TLS", "True").strip().lower() == "true"
EMAIL_USE_SSL = os.environ.get("EMAIL_USE_SSL", "False").strip().lower() == "true"
EMAIL_TIMEOUT = 10
DEFAULT_FROM_EMAIL = (
    os.environ.get("DEFAULT_FROM_EMAIL", "").strip()
    or EMAIL_HOST_USER
    or "no-reply@alphabetacareers.com"
)
EMAIL_BACKEND = (
    os.environ.get("EMAIL_BACKEND", "").strip()
    or (
        "django.core.mail.backends.smtp.EmailBackend"
        if EMAIL_HOST
        else "django.core.mail.backends.console.EmailBackend"
    )
)

if not DEBUG:
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SECURE_CONTENT_TYPE_NOSNIFF = True
    SECURE_SSL_REDIRECT = os.environ.get("DJANGO_SECURE_SSL_REDIRECT", "False").strip().lower() == "true"
    X_FRAME_OPTIONS = "DENY"

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
USE_TZ = True
TIME_ZONE = "UTC"

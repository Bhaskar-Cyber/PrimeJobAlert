# Security Guide

## Controls Implemented in Code
- **Password hashing:** Django password hashers (`PBKDF2`) on server; never plaintext.
- **No secrets in frontend bundle:** Private DB, SMTP, SMS, and admin credentials stay exclusively in backend environment variables (never prefixed with `VITE_`).
- **Admin isolation:** No public admin routes/links exist in the React SPA. Admin management lives exclusively at `/admin-panel/` (CSRF-protected HttpOnly cookie) and `/api/admin/*` (`X-Admin-Key` or separate-salt signed admin Bearer token).
- **Candidate tokens:** Held in JavaScript memory (`src/api/client.js`), never written to `localStorage`.
- **SQL injection prevention:** All MySQL queries in `backend/api/mysql_db.py` use parameterized `%s` placeholders and strict table/column allowlists.
- **URL safety:** `officialUrl` accepts `http://` and `https://` only.
- **CORS:** Explicit allowlist (`CORS_ALLOWED_ORIGINS`); `CORS_ALLOW_ALL_ORIGINS = False`.
- **Audit trail:** Admin claims, logins, creations, updates, and deletions are recorded in `audit_logs`.
- **Nginx headers:** `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`, and `server_tokens off`.

## Production Checklist (Required Before Launch)
1. Set `DJANGO_DEBUG="False"` and a strong random `DJANGO_SECRET_KEY`.
2. Set explicit `DJANGO_ALLOWED_HOSTS` and HTTPS-only `CORS_ALLOWED_ORIGINS`.
3. Set `ADMIN_API_KEY` via your cloud secret manager (AWS SSM/Secrets Manager, Azure Key Vault, or GCP Secret Manager).
4. Enable TLS/SSL on MySQL (`MYSQL_SSL_CA`) and restrict DB firewall rules to backend subnet/IPs only.
5. Enable automated backups and test restore once before opening traffic.

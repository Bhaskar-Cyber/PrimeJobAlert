# REST API Documentation

Base URL (local): `http://localhost:8000/api`

## Health & Readiness
- `GET /api/health/` — Liveness status (`status`, `mode`, `database`, `mysqlConfigured`)
- `GET /api/ready/` — Database readiness probe (executes `SELECT 1` on MySQL; returns `200` or `503`)

## Public Portal Endpoints
- `GET /api/updates/` — Active ticker/featured updates
- `GET /api/jobs/` — Active jobs sorted newest first (includes `postedAt` system timestamp)
- `GET /api/jobs/categories/` — Category list with active job counts
- `GET /api/jobs/search/?q=&category=&state=&qualification=&page=1&pageSize=20` — Filtered & paginated job search
- `GET /api/jobs/<id>/` — Single active job detail (`404` if missing/inactive)
- `GET /api/recommendations/?qualification=&location=&interests=&skills=&limit=12&minScore=0` — Deterministic local scoring (`engine: "deterministic-local-v1"`) with `matchedReasons`, `unknownCriteria`, and `mismatches`. Uses authenticated Bearer user profile when provided.
- `GET /api/admit-cards/` — Active admit cards
- `GET /api/results/` — Active exam results
- `GET /api/answer-keys/` — Active answer keys
- `GET /api/syllabus/` — Active syllabus items
- `GET /api/search/?q=<text>&category=<category>` — Search ticker updates

## Candidate Authentication & Profile
- `POST /api/auth/register/` — Create user account (hashed password, unique email)
- `POST /api/auth/login/` — Verify credentials, return signed Bearer token
- `POST /api/auth/logout/` — Acknowledge logout
- `POST /api/auth/request-reset/` — Generate 6-digit reset code (`devResetCode` returned only when `DJANGO_DEBUG=True`)
- `POST /api/auth/forgot-password/` — Verify reset code and update password
- `GET /api/me/` — Current user profile (Bearer required)
- `PATCH /api/me/preferences/` — Update saved IDs, exam interests, location, mobile opt-in, alert preferences (Bearer required)
- `POST /api/me/email/` — Update account email after verifying password (Bearer required)

## Administrator API (Server-Verified `X-Admin-Key` or Signed Admin Bearer Token)
- `GET /api/admin/auth/status/` — Admin setup mode (`env_key`, `claimed`, or `unclaimed`)
- `POST /api/admin/auth/claim/` — Atomic first-run password claim (locks once set)
- `POST /api/admin/auth/login/` — Obtain signed admin Bearer token
- `POST /api/admin/auth/logout/` — Sign out acknowledgement
- `POST /api/admin/<table_name>/` — Create item in `updates|jobs|admit_cards|results|answer_keys|syllabus`
- `PATCH|DELETE /api/admin/<table_name>/<id>/` — Update or delete item
- `POST /api/admin/jobs/<id>/notify/` — Dry-run preview or send mobile SMS alerts
- `GET /api/admin/alert-logs/` — Masked mobile alert logs
- `GET /api/admin/audit-logs/` — Admin security & mutation audit logs

> Note: All admin UI management lives strictly at Django `/admin-panel/` — never exposed in the public React frontend.

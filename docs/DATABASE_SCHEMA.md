# Database Schema (MySQL 8.0+ via PyMySQL)

Database default name: `alphabetacareers` (`utf8mb4` / `utf8mb4_unicode_ci`).
Tables are created automatically via parameterized, allowlisted DDL in `backend/api/mysql_db.py` on first connection.

## Tables
| Table | Purpose | Key Indexes |
| --- | --- | --- |
| `updates` | Ticker & featured alerts | PK `id`, `idx_updates_active_created` |
| `jobs` | Government job notifications (with `created_at` / `postedAt`) | PK `id`, `idx_jobs_active_created` |
| `admit_cards` | Hall tickets & exam dates | PK `id`, `idx_admit_cards_active_created` |
| `results` | Exam results & merit lists | PK `id`, `idx_results_active_created` |
| `answer_keys` | Official keys & objection windows | PK `id`, `idx_answer_keys_active_created` |
| `syllabus` | Syllabus & exam pattern PDFs | PK `id`, `idx_syllabus_active_created` |
| `users` | Candidate accounts & preferences | PK `id`, UNIQUE `uniq_user_email` |
| `alert_logs` | Masked mobile SMS delivery logs | PK `id`, UNIQUE `uniq_job_user_alert` |
| `admin_config` | Hashed first-run admin password (if `ADMIN_API_KEY` unset) | PK `id` |
| `audit_logs` | Admin login, claim, create, update, and delete audit trail | PK `id`, `idx_audit_logs_created` |

## Security Practices
- Parameterized `%s` queries exclusively (zero string interpolation of user input).
- Strict table and column allowlists (`ALLOWED_CONTENT_COLUMNS`, `ALLOWED_USER_COLUMNS`).
- Optional TLS CA verification via `MYSQL_SSL_CA`.

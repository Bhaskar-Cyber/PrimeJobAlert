# Troubleshooting

- **`/api/ready/` returns 503:** Verify `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, and `MYSQL_DATABASE` are set, the MySQL server is running, and database `alphabetacareers` exists.
- **CORS errors in browser:** Add your exact frontend origin (scheme + host + port, no trailing slash) to `CORS_ALLOWED_ORIGINS` in `.env` and restart Django.
- **Django refuses to boot when `DJANGO_DEBUG=False`:** Set both `DJANGO_SECRET_KEY` and `DJANGO_ALLOWED_HOSTS` in the environment.
- **Frontend shows built-in sample data instead of MySQL data:** Confirm `VITE_API_BASE_URL="http://localhost:8000/api"` is set and rebuild/restart Vite (`npm run dev`).
- **Admin console password forgotten:** Set `ADMIN_API_KEY` in the backend environment to override any stored `admin_config` password hash.
- **Reset codes not arriving by email:** When `EMAIL_HOST` is blank, Django prints reset codes to the backend console log (safe dev fallback). Configure SMTP variables in `.env` for real delivery.

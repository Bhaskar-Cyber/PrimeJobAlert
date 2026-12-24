# Testing & Verification Report

This report strictly separates **checks actually executed** from **checks requiring external tools, databases, or cloud credentials** unavailable inside the build sandbox.

## Verified in Sandbox
- Frontend TypeScript check (`npm run lint` / `tsc --noEmit`) — verify result from final tool run.
- Frontend production build (`npm run build` / `compile_applet`) — verify result from final tool run.
- Python syntax compilation (`python3 -m py_compile backend/api/*.py backend/config/*.py backend/seed.py`).
- Pure-Python unit tests (`python3 -m unittest backend/api/tests.py -v`) covering deterministic recommendation scoring, unknown criteria reporting, category matching, and safe URL validation.
- Package archive integrity (`AlphaBetaCareers_Complete.zip` creation, `testzip()`, temp extraction, and SHA-256 verification).
- Secret hygiene grep scan (no hardcoded cloud keys, private keys, or personal email leaks).

## Pending External Verification (Run Locally / In Cloud)
- `pip install -r backend/requirements.txt` and `python backend/manage.py check` (`pip` not installed in sandbox).
- Live MySQL 8.0 connection test, `seed.py`, and `/api/ready/` read/write verification (no MySQL server in sandbox).
- `docker compose up --build` and `terraform validate` (Docker and Terraform binaries not installed in sandbox).
- Playwright E2E browser run (`tests/e2e/portal.spec.js`) across `375px`, `768px`, `1024px`, and `1440px` (Playwright browser binary not installed in sandbox).
- Live cloud deployment, custom domain DNS propagation, and HTTPS certificate verification (requires user-owned domain and cloud account).

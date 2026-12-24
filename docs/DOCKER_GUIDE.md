# Docker & Nginx Deployment Guide

## Files
- `Dockerfile` — Multi-stage Node 22 build → non-root `nginx-unprivileged` serving port `8080`.
- `backend/Dockerfile` — Non-root Python 3.12 + Gunicorn serving port `8000`.
- `deployment/nginx/default.conf` — SPA fallback, `/api/` and `/admin-panel/` reverse proxy, gzip, security headers, `/healthz`.
- `docker-compose.yml` — Runs MySQL 8.0, Django backend, and Nginx frontend together.

## Run Locally with Docker Compose
```bash
docker compose up --build
```
- Frontend: `http://localhost:3000`
- Backend health: `http://localhost:8000/api/health/`
- Backend readiness (checks MySQL): `http://localhost:8000/api/ready/`
- Admin console: `http://localhost:8000/admin-panel/`

## Seed Sample Data Inside Container
```bash
docker compose exec backend python seed.py
```

## Stop Cleanly
```bash
docker compose down          # keeps mysql_data volume
docker compose down -v       # removes local DB volume
```

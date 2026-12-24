# Installation & Local Setup

## Prerequisites
- **Node.js** 20+ (22 recommended) and `npm`
- **Python** 3.11+ or 3.12+ with `pip` and `venv`
- **MySQL** 8.0+ (local MySQL Server, XAMPP, Laragon, or Docker Compose)

## 1. Configure Environment
Copy `.env.example` (or `backend/.env.example`) to `.env` in the project root:
- Set `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, and `MYSQL_DATABASE=alphabetacareers`.
- Set `VITE_API_BASE_URL="http://localhost:8000/api"` to connect the React frontend to Django. Leave it empty (`""`) to preview with built-in portal data.
- Never commit `.env` files.

## 2. Create MySQL Database
```sql
CREATE DATABASE alphabetacareers CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 3. Start Django Backend (Port 8000)
```bash
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS / Linux:      source .venv/bin/activate
pip install -r backend/requirements.txt
python backend/seed.py
python backend/manage.py runserver 8000
```
- API root: `http://localhost:8000/api/health/`
- Readiness check: `http://localhost:8000/api/ready/`
- Backend Admin Console: `http://localhost:8000/admin-panel/`

## 4. Start React Frontend (Port 3000)
```bash
npm install
npm run dev
```
- Public Portal: `http://localhost:3000`

# AlphaBetaCareers Flask + MySQL Backend

Pure **Flask + PyMySQL** REST API (no Django) paired with the **React + Vite (`.jsx` + plain CSS)** frontend. All MySQL tables are created automatically on first connection.

## Run Locally (VS Code PowerShell)

### 1. Create the MySQL Database
Make sure MySQL is running, then run:
```sql
CREATE DATABASE IF NOT EXISTS alphabetacareers CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
Set your MySQL `root` password in [.env](../.env) (`MYSQL_PASSWORD="..."`).

### 2. Install Dependencies & Start Flask (Terminal 1)
```powershell
pip install -r backend/requirements.txt
python backend/seed.py
python backend/app.py
```
- Health check: `http://localhost:8000/api/health/`
- MySQL readiness check: `http://localhost:8000/api/ready/`
- Admin panel: `http://localhost:8000/admin-panel/`

### 3. Start React + Vite Frontend (Terminal 2)
```powershell
npm install
npm run dev
```
Open **`http://localhost:3000`**.

## Production
```bash
gunicorn --chdir backend app:app --bind 0.0.0.0:$PORT --workers 2
```

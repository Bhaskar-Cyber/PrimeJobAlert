# AlphaBetaCareers — Production Documentation Index

This folder contains practical, accurate setup, API, security, deployment, domain/DNS, cost, and verification guides matching the actual repository structure (`src/` React + Vite frontend with preserved Tailwind UI, `backend/` Django 5 + DRF + **MySQL (`PyMySQL`)** backend).

> **Note on Specification Differences (Preserved Intentionally):**
> - **Database:** Uses **MySQL 8.0+ (`PyMySQL`)** per the latest explicit project instruction (instead of MongoDB Atlas).
> - **Styling & Layout:** Preserves the exact current **Tailwind CSS v4** visual UI and root `src/` layout so the live preview and user-approved mobile polish remain unchanged.

## Guides
1. [INSTALLATION.md](./INSTALLATION.md) — Local Windows/Linux/macOS setup
2. [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) — Full REST endpoint reference
3. [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) — MySQL schema & indexes
4. [SECURITY_GUIDE.md](./SECURITY_GUIDE.md) — Auth, secrets, CORS, audit logging
5. [DOCKER_GUIDE.md](./DOCKER_GUIDE.md) — Containerized local & prod stack
6. [CLOUD_DEPLOYMENT.md](./CLOUD_DEPLOYMENT.md) — AWS (primary), Azure, and GCP guides
7. [DOMAIN_DNS_HTTPS_GUIDE.md](./DOMAIN_DNS_HTTPS_GUIDE.md) — Custom domain, DNS worksheet & TLS
8. [CI_CD_AND_TERRAFORM.md](./CI_CD_AND_TERRAFORM.md) — GitHub Actions & multi-cloud IaC
9. [MONITORING_BACKUP_RECOVERY.md](./MONITORING_BACKUP_RECOVERY.md) — Probes, backups & DR
10. [COST_ESTIMATION.md](./COST_ESTIMATION.md) — Low-cost INR monthly budget planning
11. [TESTING_REPORT.md](./TESTING_REPORT.md) — Verified checks vs pending external tests
12. [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) — Common MySQL, CORS, Vite & Docker fixes

# Monitoring, Backups & Recovery

## Health Probes
- Frontend Nginx liveness: `GET /healthz` → `200 ok`
- Backend liveness: `GET /api/health/` → `200`
- Backend database readiness: `GET /api/ready/` → `200` when MySQL responds to `SELECT 1`, `503` otherwise.

Configure an external uptime monitor (e.g., UptimeRobot free tier or cloud health checks) to alert on `/api/ready/` failures.

## MySQL Backups
Daily automated logical dump example (cron or managed RDS/Cloud SQL snapshots):
```bash
mysqldump --single-transaction --routines --triggers \
  -h "$MYSQL_HOST" -u "$MYSQL_USER" -p "$MYSQL_DATABASE" \
  | gzip > "backup-$(date +%F).sql.gz"
```
Store encrypted backups in private object storage (S3/Azure Blob/GCS) with a 14–30 day lifecycle policy.

## Recovery Test
Quarterly, restore the latest dump into a **temporary** database and verify row counts on `jobs`, `users`, and `audit_logs`.

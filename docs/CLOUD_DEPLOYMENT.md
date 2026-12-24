# Cloud Deployment Guide (AWS Primary, Azure, GCP)

> **Important:** No live cloud resources have been provisioned from this sandbox. Do not run billable `terraform apply` commands without reviewing cost estimates in [COST_ESTIMATION.md](./COST_ESTIMATION.md).

## Option A: Low-Cost Single VM (Docker Compose + HTTPS)
Best way to stay under ~₹1,000/month during early launch:
1. Provision a small Linux VPS/VM in **India (`ap-south-1` / Mumbai)** with 2 GB RAM (or 1 GB + swap).
2. Install Docker Engine + Compose plugin + Caddy or Nginx + Certbot for free automatic Let's Encrypt HTTPS.
3. Clone repo, create production `.env` (never committed), run `docker compose up -d --build`.
4. Point DNS `A`/`CNAME` records to the VM public IP (see [DOMAIN_DNS_HTTPS_GUIDE.md](./DOMAIN_DNS_HTTPS_GUIDE.md)).

## Option B: AWS (Primary Managed Architecture)
- **Region:** `ap-south-1` (Mumbai)
- **Frontend:** S3 + CloudFront (static Vite `dist/` build, lowest cost) or container via ECR + App Runner / Lightsail.
- **Backend:** ECR + App Runner or ECS Fargate (Gunicorn container).
- **Database:** Managed MySQL (RDS MySQL `db.t4g.micro` or external managed MySQL with TLS).
- **Secrets:** AWS SSM Parameter Store (`SecureString`) or Secrets Manager.
- **IaC starter:** `infrastructure/terraform/aws/`.

## Option C: Microsoft Azure
- **Region:** `centralindia`
- **Registry/Hosting:** Azure Container Registry (Basic) + Azure Container Apps or Static Web Apps (frontend).
- **Database:** Azure Database for MySQL Flexible Server (Burstable `B1ms`) with TLS.
- **IaC starter:** `infrastructure/terraform/azure/`.

## Option D: Google Cloud Platform (GCP)
- **Region:** `asia-south1` (Mumbai)
- **Hosting:** Artifact Registry + Cloud Run (scale-to-zero containers).
- **Database:** Cloud SQL for MySQL (or managed external MySQL).
- **IaC starter:** `infrastructure/terraform/gcp/`.

# CI/CD Workflows & Terraform IaC

## GitHub Actions (`.github/workflows/`)
- `ci.yml` — Runs on push/PR: frontend `npm run lint` + `npm run build`, backend `py_compile`, and pure-Python `unittest`.
- `security-scan.yml` — Weekly + push/PR dependency check (`npm audit` when lockfile exists, `pip-audit`) and regex secret leak guard.
- `deploy-aws.yml` — Manual `workflow_dispatch` OIDC template (no long-lived AWS keys).
- `deploy-azure.yml` — Manual `workflow_dispatch` OIDC template.
- `deploy-gcp.yml` — Manual `workflow_dispatch` Workload Identity template.

## Terraform (`infrastructure/terraform/`)
- `aws/` — ECR repositories (scan on push), CloudWatch log group, SSM secrets note (`ap-south-1`).
- `azure/` — Resource Group, Basic ACR, Log Analytics Workspace (`centralindia`).
- `gcp/` — Artifact Registry Docker repository (`asia-south1`).

Copy each folder's `terraform.tfvars.example` to `terraform.tfvars` locally (gitignored) and run:
```bash
terraform init
terraform validate
terraform plan
```
Review the plan and estimated monthly bill before running `terraform apply`.

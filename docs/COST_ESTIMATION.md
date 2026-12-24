# Cost Estimation Guide (INR / Month)

> **All figures below are approximate planning estimates only** (before GST and traffic spikes). Check current AWS / Azure / GCP / Registrar pricing calculators before purchasing or provisioning.

## Target Low-Cost Launch (~₹800 – ₹1,500 / month)
| Component | Recommended Option | Approx. Monthly Cost (INR) |
| --- | --- | --- |
| Custom domain (`.com` / `.in`) | Amortized yearly (~₹600–₹1,200/yr) | ₹50 – ₹100 |
| Frontend static hosting | Static CDN / Cloudflare Pages / S3+CloudFront low tier | ₹0 – ₹150 |
| Backend + MySQL (budget VM) | 1 small VPS (1–2 vCPU, 2 GB RAM, Docker Compose) | ₹450 – ₹900 |
| HTTPS TLS certificate | Let's Encrypt / Cloudflare | ₹0 |
| Uptime monitoring | Free tier | ₹0 |
| SMS alerts (optional) | Fast2SMS / Twilio pay-as-you-go | Usage-based |
| **Estimated Total** | **Budget single-VM or static+free-tier launch** | **~₹500 – ₹1,150 / mo** |

## Fully Managed Cloud Architecture (Higher Reliability, Higher Cost)
Using separate managed containers (ECS/App Runner/Cloud Run) + managed MySQL (RDS/Cloud SQL/Flexible Server) typically starts around **₹1,800 – ₹4,500+/month** once free tiers expire. Stay on static CDN + budget VM or generous free tiers if keeping costs under ₹1,000/month.

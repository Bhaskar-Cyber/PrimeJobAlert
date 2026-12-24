# Custom Domain, DNS & HTTPS Guide

> Fill in the blank target columns **only** after your hosting provider assigns real DNS targets or load balancer IPs.

## DNS Worksheet
| Type | Host / Name | Target / Value | TTL | Notes |
| --- | --- | --- | --- | --- |
| `A` / `ALIAS` | `@` (root domain) | `<YOUR_FRONTEND_IP_OR_ALIAS>` | 300 | Root domain (e.g. `alphabetacareers.com`) |
| `CNAME` | `www` | `<YOUR_DOMAIN_OR_CDN_TARGET>` | 300 | Redirect `www` → root (or root → `www`) |
| `CNAME` / `A` | `api` | `<YOUR_BACKEND_HOST_OR_IP>` | 300 | Optional dedicated API subdomain |

## HTTPS / TLS Setup
- **Managed hosts (Cloudflare / Render / Railway / Cloud Run / App Runner):** Enable automatic TLS certificate issuance in the custom domain settings.
- **Self-managed VM (Nginx + Certbot):**
  ```bash
  sudo certbot --nginx -d YOUR_DOMAIN -d www.YOUR_DOMAIN
  sudo certbot renew --dry-run
  ```
- Verify redirect behavior (`http://` → `https://`, `www.` → canonical host) and update `CORS_ALLOWED_ORIGINS` and `DJANGO_ALLOWED_HOSTS` to match the final HTTPS domain(s).

## Verification Commands
```bash
dig +short YOUR_DOMAIN
curl -I https://YOUR_DOMAIN
curl -s https://YOUR_DOMAIN/api/health/
curl -s https://YOUR_DOMAIN/api/ready/
```

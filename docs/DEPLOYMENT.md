# Deployment Guide

## Replit (current platform)

AgencyFlow AI is built for Replit's managed environment. Deployments are handled via the Replit UI.

### One-click deploy
1. Open the project in Replit
2. Click **Publish** in the preview pane
3. Replit provisions a production URL (e.g. `agencyflow.replit.app`)

### Environment variables (Secrets)
Set these in **Replit Secrets** before deploying:

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `JWT_SECRET` | ✅ | Random string ≥ 32 chars. Generate: `openssl rand -hex 32` |
| `GEMINI_API_KEY` | ✅ | Google AI API key for document generation |
| `SESSION_SECRET` | ✅ | Express session secret |
| `CORS_ORIGINS` | Optional | Comma-separated allowed origins (defaults to `*`) |
| `RESEND_API_KEY` | Optional | For outbound email via Resend |

### Production database
The Replit-managed PostgreSQL is used automatically. To push schema changes to production:
```bash
# Run from the Replit shell
pnpm --filter @workspace/db run push
```

---

## Self-hosted (VPS / Docker)

### Prerequisites
- Node.js 20+
- pnpm 9+
- PostgreSQL 15+
- A reverse proxy (nginx / Caddy)

### Steps

#### 1. Clone and build
```bash
git clone <repo-url> /opt/agencyflow
cd /opt/agencyflow
pnpm install --frozen-lockfile
pnpm --filter @workspace/api-server run build
pnpm --filter @workspace/agency-flow run build
```

#### 2. Environment
```bash
cat > /opt/agencyflow/.env << 'EOF'
NODE_ENV=production
PORT=8080
DATABASE_URL=postgresql://agencyflow:password@localhost:5432/agencyflow
JWT_SECRET=$(openssl rand -hex 32)
GEMINI_API_KEY=your-key
CORS_ORIGINS=https://yourdomain.com
EOF
```

#### 3. Database
```bash
pnpm --filter @workspace/db run push
```

#### 4. Systemd service
```ini
# /etc/systemd/system/agencyflow-api.service
[Unit]
Description=AgencyFlow API Server
After=network.target postgresql.service

[Service]
Type=simple
User=agencyflow
WorkingDirectory=/opt/agencyflow/artifacts/api-server
ExecStart=/usr/bin/node --enable-source-maps ./dist/index.mjs
Restart=on-failure
RestartSec=5
EnvironmentFile=/opt/agencyflow/.env

[Install]
WantedBy=multi-user.target
```

```bash
systemctl enable --now agencyflow-api
```

#### 5. Serve the frontend (nginx)
```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    # Frontend (built static files)
    root /opt/agencyflow/artifacts/agency-flow/dist;
    try_files $uri $uri/ /index.html;

    # API proxy
    location /api/ {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## Health check

The API exposes a health endpoint:
```
GET /api/healthz
→ 200 { status: "ok" }
```

Use this for load balancer probes and uptime monitoring.

---

## Post-deployment checklist

- [ ] `JWT_SECRET` is set and not the dev default
- [ ] `DATABASE_URL` points to production database
- [ ] Database schema is current (`pnpm --filter @workspace/db run push`)
- [ ] HTTPS/TLS is configured
- [ ] CORS origins are restricted (`CORS_ORIGINS=https://yourdomain.com`)
- [ ] Rate limiting is active (automatically enabled when `NODE_ENV=production`)
- [ ] First admin user role is set (`UPDATE users SET role='admin' WHERE email='you@example.com'`)
- [ ] Backup strategy in place for PostgreSQL

---

## Scaling

The API server is stateless (JWT auth, no sessions) — scale horizontally behind a load balancer. Ensure all instances share the same `DATABASE_URL` and `JWT_SECRET`.

For high traffic, add a connection pool (PgBouncer) in front of PostgreSQL.

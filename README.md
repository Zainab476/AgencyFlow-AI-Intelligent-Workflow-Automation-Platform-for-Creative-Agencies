# AgencyFlow AI

A full-stack agency management platform for creative agencies. Manage clients, projects, tasks, documents, and team workflows — all from one command center, with AI-powered document generation and n8n workflow automation.

## ✨ Features

| Area | Details |
|---|---|
| **Client & Project Management** | Full CRUD for clients and campaigns with budget tracking, status lifecycle, and campaign type categorization |
| **Task Board** | Kanban-style task management with priority, assignees, and status workflow |
| **AI Document Generation** | Generate proposals, contracts, and presentations using Gemini AI — exportable as PDF, DOCX, PPTX |
| **Analytics Dashboard** | Revenue, project completion rate, task status, client growth, campaign type breakdown — with monthly/quarterly/yearly filters |
| **Google Sheets Sync** | Two-way sync with conflict detection; maps sheet columns to AgencyFlow fields |
| **n8n Workflow Automation** | Outbound webhooks (HMAC-signed) + inbound action API for AI analyze, generate, notify, and send-email |
| **Role-Based Access** | Admin / Manager / Employee roles with JWT-encoded permissions |
| **Settings** | Profile editing, password management, theme switching (light/dark/system), notification preferences |
| **Activity Log** | Full audit trail for all project and task mutations |

## 🏗 Architecture

```
├── artifacts/
│   ├── agency-flow/          # React + Vite frontend (TypeScript)
│   └── api-server/           # Express 5 API server (TypeScript)
├── lib/
│   ├── db/                   # Drizzle ORM schema + migrations
│   ├── api-spec/             # OpenAPI 3.1 specification + Orval codegen config
│   ├── api-client-react/     # Generated React Query hooks (auto-generated)
│   └── api-zod/              # Generated Zod validation schemas (auto-generated)
```

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the full system diagram.

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- pnpm 9+
- PostgreSQL 15+

### 1. Clone and install
```bash
git clone <repo-url>
cd agencyflow-ai
pnpm install
```

### 2. Environment variables
```bash
cp .env.example .env
# Edit .env with your values
```

Required variables:
```
DATABASE_URL=postgresql://user:password@localhost:5432/agencyflow
JWT_SECRET=your-long-random-secret-min-32-chars
PORT=8080
```

### 3. Database setup
```bash
pnpm --filter @workspace/db run push
```

### 4. Start development servers
```bash
# API server (port 8080)
pnpm --filter @workspace/api-server run dev

# Frontend (auto-detects PORT env)
pnpm --filter @workspace/agency-flow run dev
```

### 5. Regenerate API client (after OpenAPI spec changes)
```bash
pnpm --filter @workspace/api-spec run codegen
```

## 📖 Documentation

| Doc | Description |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | System design, data flow, component diagram |
| [API Reference](docs/API.md) | All endpoints, auth, request/response schemas |
| [Database Schema](docs/DATABASE.md) | Table definitions, relationships, ERD |
| [Deployment Guide](docs/DEPLOYMENT.md) | Production setup, environment variables, scaling |

## 🔐 Security

- JWT authentication (7-day expiry) with role claims
- bcrypt password hashing (cost factor 12)
- Helmet.js security headers
- Rate limiting on auth (20 req/15 min) and AI endpoints (30 req/min)
- HMAC-SHA256 signed outbound webhooks
- Input validation on all endpoints via Zod
- No secrets in code — all via environment variables

## 🛠 Tech Stack

**Frontend:** React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · Recharts · TanStack Query · next-themes · Wouter

**Backend:** Node.js · Express 5 · TypeScript · Drizzle ORM · PostgreSQL · Zod · Helmet · Pino

**AI/Integrations:** Google Gemini 2.0 Flash · Replit Google Sheets Connector · n8n webhook integration

**Tooling:** pnpm workspaces · Orval (OpenAPI codegen) · drizzle-kit

## 📄 License

MIT

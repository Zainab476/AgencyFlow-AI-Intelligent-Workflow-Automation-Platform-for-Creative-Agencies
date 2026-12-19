# AgencyFlow AI

A full-stack TypeScript monorepo for creative agency workflow automation. Manage clients, projects, tasks, documents, team permissions, and automated workflows from one workspace—backed by RBAC, Human-in-the-Loop (HITL) approval gates, and structured Google Cloud Logging audit trails.

## 🎬 Demo

[![AgencyFlow AI HITL Governance Demo](docs/demo-poster.png)](https://github.com/Zainab476/AgencyFlow-AI-Intelligent-Workflow-Automation-Platform-for-Creative-Agencies/releases/tag/v0.1.0-demo)

> Walkthrough of the Human-in-the-Loop approval queue (`PENDING_APPROVAL` → `APPROVED` / `REJECTED`) and structured audit entries in Google Cloud Logging (`agencyflow-ai-bh`). [Watch `demo.mp4` on the v0.1.0-demo Release](https://github.com/Zainab476/AgencyFlow-AI-Intelligent-Workflow-Automation-Platform-for-Creative-Agencies/releases/tag/v0.1.0-demo).

## ✨ Features

| Area | Details |
|---|---|
| **Client & Project Management** | Full CRUD for clients and campaigns with budget tracking, lifecycle statuses, and team memberships |
| **Task Board** | Kanban-style task workflows with priorities, assignees, and status updates |
| **AI Document Generation** | Generate proposals, contracts, and deliverables using Gemini AI (exportable as PDF, DOCX, PPTX) |
| **Analytics Dashboard** | Revenue, completion rates, task breakdowns, and client growth with time-range filters |
| **Google Sheets Sync** | Two-way sheet sync with conflict detection and field mapping |
| **n8n Workflow Automation** | HMAC-signed outbound webhooks and inbound action routes for analysis, generation, and notifications |
| **Governance & HITL Controls** | Tenant-aware tool gating (`GovernedToolRunner`), approval state queue (`HitlApprovalQueue`), and audit sink (`CloudLoggingAuditSink`) |
| **Role-Based Access (RBAC)** | `admin`, `manager`, and `employee` roles enforced via JWT claims and middleware |
| **Settings & UX** | Profile editing, password management, light/dark/system themes, and notification preferences |

## 🏗 Architecture

```text
Browser UI (React + Vite)
        │
        ▼
REST API (Express 5 + TypeScript)
        ├── Auth, JWT & RBAC middleware
        ├── CRUD & Settings routes (clients, projects, tasks, documents, sheets)
        ├── AI generation & webhook routes (Gemini, n8n)
        └── Governance layer (GovernedToolRunner, HitlApprovalQueue, CloudLoggingAuditSink)
        │
        ▼
PostgreSQL (Drizzle ORM) + Google Cloud Logging (agencyflow-ai-bh)


### Repository Layout

```text
.
├── artifacts/
│   ├── agency-flow/            # React + Vite frontend (TypeScript)
│   ├── api-server/             # Express 5 API server (routes, middlewares, auth)
│   └── mockup-sandbox/         # UI components including HitlApprovalQueue.tsx
├── governance/                 # Governance architecture & verification notes (README.md)
├── lib/
│   ├── api-spec/               # OpenAPI 3.1 spec + Orval codegen config
│   ├── api-client-react/       # Generated React Query hooks & fetch wrappers
│   ├── api-zod/                # Generated Zod validation schemas
│   └── db/                     # Drizzle ORM schema & database client
└── docs/                       # Architecture, API, database, and deployment guides

```

## 🔐 Role-Based Access Control & Governance

* **Middleware factories:** `requireAuth`, `requireRole(["admin", "manager"])`, `requireAdmin`, `requireManager`, `requireEmployee`
* **HITL approval flow:** Tracks `PENDING_APPROVAL`, `APPROVED`, and `REJECTED` states before executing high-impact tool calls
* **Audit trail:** Emits structured JSON entries to Google Cloud Logging (`logging.googleapis.com`) on GCP project `agencyflow-ai-bh`

## 🚀 Quick Start

### Prerequisites

* Node.js 20+
* `pnpm` 9+
* PostgreSQL 15+
* `gcloud` CLI (optional, for Cloud Logging verification)

### 1. Install & Configure

```bash
pnpm install
cp .env.example .env

```

Required environment variables:

```env
PORT=8080
DATABASE_URL=postgresql://user:password@localhost:5432/agencyflow
JWT_SECRET=replace-with-a-long-random-secret-min-32-chars

```

Optional variables:

```env
GOOGLE_API_KEY=your-gemini-key
GOOGLE_GENAI_API_KEY=your-gemini-key
RESEND_API_KEY=your-resend-key
WEBHOOK_SECRET=your-webhook-secret

```

### 2. Database & Dev Servers

```bash
pnpm --filter @workspace/db run push
pnpm --filter @workspace/api-server run dev
pnpm --filter @workspace/agency-flow run dev

```

### 3. Typecheck, Build & Codegen

```bash
pnpm run typecheck
pnpm run build
pnpm --filter @workspace/api-spec run codegen

```

## 📡 API Surface

* **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
* **Clients & Projects:** `GET/POST /api/clients`, `GET/PUT/DELETE /api/clients/:id`, `GET/POST /api/projects`, `GET/PUT/DELETE /api/projects/:id`
* **Tasks & Documents:** `GET/POST /api/tasks`, `PUT/DELETE /api/tasks/:id`, `GET/POST /api/documents`, `DELETE /api/documents/:id`
* **Analytics & Activity:** `GET /api/dashboard`, `GET /api/analytics`, `GET /api/notifications`, `GET /api/activity`
* **Automation & Sync:** `GET/POST /api/webhooks/*`, `POST /api/sheets/*`

## 🛡 Security Notes

* JWT authentication with role claims, bcrypt password hashing, Helmet headers, and rate limiting
* Zod validation on inputs and HMAC-SHA256 webhook signing
* Keep secrets in environment variables; enforce TLS, strict CORS, and DB policies in production

## 🗺 Roadmap

* [x] Core agency CRUD, RBAC middleware, Settings UI, and OpenAPI client generation
* [x] HITL approval queue UI, tenant-aware gating docs, and `gcloud` Cloud Logging verification
* [ ] Wire `HitlApprovalQueue` directly to persistent backend approval endpoints
* [ ] Add automated integration tests for RBAC boundaries and webhook retries
* [ ] Expand multi-region telemetry dashboards and exportable compliance reports

## 📄 License

MIT


# AgencyFlow AI

<<<<<<< HEAD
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
=======
AgencyFlow AI is a TypeScript monorepo for an intelligent workflow automation platform for creative agencies. The product combines a React + Vite front end, an Express + Drizzle API, a shared database schema package, and an OpenAPI-generated client layer for internal tooling and UI workflows.

## Product Overview

AgencyFlow AI centralizes client relationships, campaign planning, project operations, document generation, task execution, analytics, and workflow automation for agencies. It is designed around a single source of truth for project data and automates the translation from raw project details into polished client-facing materials.

Core product areas include:

- Client and project lifecycle management.
- Project team and membership management.
- AI-assisted campaign analysis and content generation.
- Document generation for proposals, contracts, and deliverables.
- Google Sheets integration and n8n workflow hooks.
- Notifications, activities, dashboards, and analytics for operations.

## Repository Layout

```text
.
├── artifacts/
│   ├── agency-flow/            # Vite React application
│   └── api-server/             # Express TypeScript API
├── lib/
│   ├── api-client-react/       # Generated React API client
│   ├── api-zod/                # Zod validation primitives and generated docs
│   └── db/                     # Drizzle schema and database access layer
├── db/                          # Database migrations/seeding package
└── package.json                 # Monorepo scripts and workspace package metadata
```

## Architecture

The top-level architecture looks like this:

```text
Browser UI (React + Vite)
        │
        ▼
REST API (Express + TypeScript)
        │
        ├── Auth + JWT middleware
        ├── CRUD routes for clients, projects, tasks, documents, sheets, analytics
        ├── AI routes for generation and chat
        └── Webhook routes for automation
        │
        ▼
PostgreSQL via Drizzle ORM
```

## Workspace Packages

### Frontend: artifacts/agency-flow

The user-facing application is a Vite React single-page app built with TypeScript, Tailwind, and shadcn/ui inspired components. It communicates with the API through the generated API client package.

Primary UI areas are:

- Dashboard and analytics screens.
- Client and project operations.
- Profile and settings management.
- Uploads, documents, sheets, and workflows.

### Backend: artifacts/api-server

The backend is an Express 5 server with route modules under `src/routes`. Authentication uses JWT signed with a shared secret and role-aware middleware. Business logic uses the shared Drizzle schema library.

### Database: lib/db

The database package exports the shared Drizzle schema. It includes PostgreSQL tables for users, clients, projects, tasks, documents, notifications, sheets, and webhook automation.

### Generated API Layer: lib/api-client-react

The generated React hooks and fetch wrappers in `lib/api-client-react/src/generated` are used by the web UI to call the REST API.

## Role-Based Access Control

AgencyFlow ships with a role model for three workspace roles:

- `admin`
- `manager`
- `employee`

The backend password and JWT middleware expose a reusable middleware factory:

```ts
requireAuth
requireRole(["admin", "manager"])
requireAdmin
requireManager
requireEmployee
```

Where:

- `requireAuth` verifies the bearer JWT token.
- `requireRole` allows a route or router to accept an explicit list of whitelisted roles.
- `requireAdmin` restricts access to administrative users.
- `requireManager` allows admins and managers.
- `requireEmployee` allows admins, managers, and employees.

Role data is now included in the JWT payload and in the `GET /api/auth/me` response.

## Environment Variables

The server and database packages read environment variables from the process environment.

Required variables:

```env
PORT=3001
DATABASE_URL=postgres://username:password@host:5432/agencyflow
JWT_SECRET=replace-with-a-secure-random-secret
```

Optional or feature-specific variables:

```env
GOOGLE_API_KEY=your-gemini-key
GOOGLE_GENAI_API_KEY=your-gemini-key
RESEND_API_KEY=your-resend-key
WEBHOOK_SECRET=your-webhook-secret
```

The workspace uses `DATABASE_URL` for the Drizzle/PostgreSQL connection pool exported by `lib/db/src/index.ts`. The API process also reads `PORT` from the process environment and must be available before the server starts.

## Local Development Commands

From the repository root:

```bash
pnpm install
pnpm --filter @workspace/api-server dev
pnpm --filter @workspace/agency-flow dev
```

Or use workspace scripts from the root:

```bash
pnpm run typecheck
pnpm run build
```

## API Documentation

The repository includes an OpenAPI specification in:

```text
lib/api-spec/openapi.yaml
```

It is used as the source of generated TypeScript types and client hooks. The API surface includes the following route families:

### Authentication

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Clients

- `GET /api/clients`
- `POST /api/clients`
- `GET /api/clients/:id`
- `PUT /api/clients/:id`
- `DELETE /api/clients/:id`

### Projects

- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/:id`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`

### Tasks

- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

### Documents

- `GET /api/documents`
- `POST /api/documents`
- `GET /api/documents/:id`
- `DELETE /api/documents/:id`

### Analytics and dashboard

- `GET /api/dashboard`
- `GET /api/analytics`

### Notifications and activity

- `GET /api/notifications`
- `GET /api/activity`

### Webhooks and automation

- `POST /api/webhooks/*`
- `GET /api/webhooks/*`
- `POST /api/sheets/*`

## Settings and User Experience

The UI now includes a dedicated Settings page in the React workspace that supports:

- Light and dark mode switching.
- Profile editing fields for name and email.
- Email preference toggles for project updates, weekly digests, documents, and workflow alerts.
- Role-aware profile and security display in the account panel.

## Security Notes

- All private routes and business routes are expected to use `requireAuth` or a role-aware middleware factory.
- JWTs should be signed with a strong environment-provided secret in production.
- The API uses `cors()` and bearer-token auth in the current Express setup.
- Production deployments should enforce TLS, secrets management, stricter CORS, and database-level access policies.

## Roadmap

Phase 8 completes, in the repository, the Production Polish layer by adding:

- RBAC middleware with `admin`, `manager`, and `employee` role enforcement.
- A complete settings screen with UI-driven profile and preference management.
- End-user-focused documentation for installation, architecture, runtime config, and API endpoints.
>>>>>>> febab6e72b1875347b8f5341918b14359e5ae23c

# AgencyFlow AI — Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser (User)                           │
│                React + Vite SPA  /agency-flow                   │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTPS  Bearer JWT
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Express 5 API Server                         │
│                      /api/*  (port 8080)                        │
│                                                                 │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────────────┐ │
│  │  auth    │ │projects  │ │analytics │ │   webhooks/        │ │
│  │  /me     │ │clients   │ │dashboard │ │   settings/admin   │ │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────────┬───────────┘ │
│       └────────────┴────────────┴─────────────────┘            │
│                          │                                      │
│              ┌───────────▼───────────┐                         │
│              │    Drizzle ORM        │                         │
│              └───────────┬───────────┘                         │
└──────────────────────────┼──────────────────────────────────────┘
                           │
                ┌──────────▼──────────┐
                │    PostgreSQL DB     │
                │  (Replit managed)   │
                └─────────────────────┘

External Services:
  ┌──────────────────┐   ┌─────────────────┐   ┌────────────────┐
  │  Google Gemini   │   │  Google Sheets  │   │  n8n (external)│
  │  2.0 Flash (AI)  │   │  (via Replit    │   │  Webhook calls │
  │                  │   │  Connector SDK) │   │  HMAC-signed   │
  └──────────────────┘   └─────────────────┘   └────────────────┘
```

## Request Lifecycle

```
Browser                  API Server                 Database
  │                          │                          │
  │── POST /api/auth/login ──►│                          │
  │                          │── SELECT users WHERE ────►│
  │                          │◄── user row ─────────────│
  │                          │                          │
  │                          │ (bcrypt.compare)         │
  │                          │ (jwt.sign → 7d token)    │
  │◄── 200 { token, user } ──│                          │
  │                          │                          │
  │── GET /api/projects ─────►│                          │
  │   Authorization: Bearer  │ (requireAuth middleware) │
  │                          │── SELECT projects ───────►│
  │◄── 200 [projects] ───────│◄── rows ─────────────────│
```

## Authentication & Authorization

```
JWT Payload:
  { userId, email, role: "admin" | "manager" | "employee" }

Middleware stack per route:
  requireAuth    → validates JWT, sets req.user
  requireRole()  → checks req.user.role is in allowed list

Role permissions (by convention):
  admin    → full access, user management, role changes
  manager  → create/edit projects, clients; manage team
  employee → view projects; create/update tasks
```

## Frontend Data Layer

```
OpenAPI Spec (openapi.yaml)
       │
       │ pnpm --filter @workspace/api-spec run codegen
       ▼
┌──────────────────────────┐   ┌──────────────────────────┐
│  @workspace/api-client-  │   │  @workspace/api-zod      │
│  react                   │   │  (Zod validation schemas)│
│  (TanStack Query hooks)  │   └──────────────────────────┘
└──────────────┬───────────┘
               │ useListProjects(), useCreateProject(), …
               ▼
         React components
```

## n8n Workflow Integration

```
AgencyFlow Event (e.g., project.created)
       │
       ▼
emitWebhookEvent(userId, "project.created", payload)
       │
       │── fetch each registered webhook config for user ──►DB
       │
       │── POST to n8n webhook URL ──────────────────────────►n8n
       │   X-AgencyFlow-Signature: hmac-sha256-of-payload
       │
       │── log to workflow_execution_logs ───────────────────►DB

n8n Response Chain (n8n calls back into AgencyFlow):
  POST /api/webhooks/action/{token}/analyze
  POST /api/webhooks/action/{token}/generate-document
  POST /api/webhooks/action/{token}/notify
  POST /api/webhooks/action/{token}/send-email
```

## Google Sheets Sync

```
User triggers sync:
  POST /api/sheets/connections/:id/sync
       │
       ▼
  sheets/client.ts
  connectors.proxy("google-sheet", "/v4/spreadsheets/...")
       │
       ▼
  Conflict detection (compare vs last-synced snapshot)
       │
  ┌────┴────────┐
  │ Conflicts?  │
  │  YES        │──► Return conflicts to UI
  │  NO         │──► Apply directly
  └─────────────┘
       │
  POST /api/sheets/history/:id/confirm  (user resolves conflicts)
       ▼
  Apply field updates to projects/clients tables
```

## Document Generation Pipeline

```
POST /api/documents/generate
  { projectId, type: "proposal" | "contract" | "presentation" }
       │
       ▼
  Fetch project + client context from DB
       │
       ▼
  Gemini 2.0 Flash → structured JSON content
       │
       ▼
  ┌────┴──────────────────────────────┐
  │  type = "proposal"  → pdfkit     │
  │  type = "contract"  → docx.js    │
  │  type = "presentation" → pptxgenjs│
  └───────────────────────────────────┘
       │
       ▼
  Save to /uploads/, insert row to documents table
```

## Key Libraries

| Library | Purpose |
|---|---|
| `drizzle-orm` | Type-safe ORM, schema-first migrations via `drizzle-kit push` |
| `@tanstack/react-query` | Server-state caching, background refetching |
| `orval` | Generates TanStack Query hooks + Zod schemas from OpenAPI spec |
| `next-themes` | Dark/light/system theme switching via CSS class |
| `recharts` | Chart library for analytics dashboard |
| `@replit/connectors-sdk` | Proxied OAuth to Google Sheets — no raw tokens in code |
| `helmet` | HTTP security headers |
| `express-rate-limit` | Request throttling per IP |
| `pino` | Structured JSON logging |

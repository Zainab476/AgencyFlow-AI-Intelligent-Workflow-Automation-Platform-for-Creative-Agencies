# AgencyFlow AI

A full-stack TypeScript monorepo for creative agency workflow automation. Manage clients, projects, tasks, documents, team permissions, and automated workflows from one workspace—backed by RBAC, Human-in-the-Loop (HITL) approval gates, and structured Google Cloud Logging audit trails.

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

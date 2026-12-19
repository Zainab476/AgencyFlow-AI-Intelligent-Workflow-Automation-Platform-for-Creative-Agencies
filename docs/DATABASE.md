# Database Schema

AgencyFlow AI uses PostgreSQL with Drizzle ORM. Schema lives in `lib/db/src/schema/`.

## Tables

### `users`
Core authentication and identity table.

| Column | Type | Notes |
|---|---|---|
| `id` | serial PK | |
| `name` | text NOT NULL | Display name |
| `email` | text NOT NULL UNIQUE | Lowercased on write |
| `password_hash` | text NOT NULL | bcrypt, cost 12 |
| `role` | enum NOT NULL | `admin` \| `manager` \| `employee` · default `employee` |
| `created_at` | timestamp | |
| `updated_at` | timestamp | |

### `user_preferences`
One row per user, created on first access.

| Column | Type | Default |
|---|---|---|
| `id` | serial PK | |
| `user_id` | int FK → users UNIQUE | |
| `theme` | enum | `system` |
| `email_notifications` | boolean | `true` |
| `in_app_notifications` | boolean | `true` |
| `weekly_digest` | boolean | `false` |
| `marketing_emails` | boolean | `false` |
| `updated_at` | timestamp | |

### `clients`
Agency clients (companies).

| Column | Type | Notes |
|---|---|---|
| `id` | serial PK | |
| `user_id` | int FK → users | Owning agency user |
| `company_name` | text NOT NULL | |
| `contact_person` | text NOT NULL | |
| `email` | text NOT NULL | |
| `phone` | text | |
| `created_at` | timestamp | |

### `projects`
Campaigns managed for clients.

| Column | Type | Notes |
|---|---|---|
| `id` | serial PK | |
| `user_id` | int FK → users | |
| `client_id` | int FK → clients | |
| `campaign_name` | text NOT NULL | |
| `budget` | numeric(12,2) | Nullable |
| `start_date` | text | ISO date string |
| `end_date` | text | ISO date string |
| `status` | enum | `planning` \| `active` \| `on_hold` \| `completed` \| `cancelled` |
| `campaign_type` | enum | `social_media` \| `branding` \| `content_marketing` \| `advertising` \| `web_design` \| `pr` \| `video_production` \| `other` |
| `created_at` | timestamp | |

### `tasks`
Individual work items within projects.

| Column | Type | Notes |
|---|---|---|
| `id` | serial PK | |
| `project_id` | int FK → projects | |
| `user_id` | int FK → users | Creator |
| `assigned_member_id` | int FK → project_members | Nullable |
| `title` | text NOT NULL | |
| `description` | text | |
| `due_date` | text | |
| `priority` | enum | `low` \| `medium` \| `high` \| `urgent` |
| `status` | enum | `todo` \| `in_progress` \| `review` \| `done` |
| `created_at` | timestamp | |

### `project_members`
Team members assigned to a project.

| Column | Type | Notes |
|---|---|---|
| `id` | serial PK | |
| `project_id` | int FK → projects | |
| `user_id` | int FK → users | |
| `role` | enum | `project_manager` \| `designer` \| `copywriter` \| `marketing_specialist` |
| `joined_at` | timestamp | |

### `documents`
AI-generated documents (proposals, contracts, presentations).

| Column | Type | Notes |
|---|---|---|
| `id` | serial PK | |
| `user_id` | int FK → users | |
| `project_id` | int FK → projects | |
| `type` | enum | `proposal` \| `contract` \| `presentation` |
| `title` | text NOT NULL | |
| `file_path` | text | Relative to `/uploads/` |
| `file_format` | text | `pdf` \| `docx` \| `pptx` |
| `created_at` | timestamp | |

### `notifications`
In-app notification inbox.

| Column | Type | Notes |
|---|---|---|
| `id` | serial PK | |
| `user_id` | int FK → users | |
| `type` | enum | `deadline` \| `assignment` \| `completion` |
| `title` | text NOT NULL | |
| `message` | text NOT NULL | |
| `read` | boolean | default `false` |
| `project_id` | int FK → projects | Nullable |
| `task_id` | int FK → tasks | Nullable |
| `created_at` | timestamp | |

### `activity_logs`
Audit trail for all mutations.

| Column | Type | Notes |
|---|---|---|
| `id` | serial PK | |
| `user_id` | int FK → users | |
| `project_id` | int FK → projects | Nullable |
| `task_id` | int FK → tasks | Nullable |
| `action` | enum | `project_created` \| `project_updated` \| `task_created` \| `task_completed` \| `document_generated` \| etc. |
| `description` | text NOT NULL | Human-readable summary |
| `created_at` | timestamp | |

### `webhook_configs`
Outbound n8n webhook registrations.

| Column | Type | Notes |
|---|---|---|
| `id` | serial PK | |
| `user_id` | int FK → users | |
| `name` | text NOT NULL | |
| `url` | text NOT NULL | n8n webhook URL |
| `secret` | text NOT NULL | HMAC signing key |
| `events` | text[] | e.g. `["project.created"]` |
| `active` | boolean | default `true` |
| `created_at` | timestamp | |

### `inbound_webhook_tokens`
Tokens for n8n to call AgencyFlow action endpoints.

| Column | Type | Notes |
|---|---|---|
| `id` | serial PK | |
| `webhook_config_id` | int FK → webhook_configs | Nullable |
| `token` | text UNIQUE | Random UUID |
| `name` | text NOT NULL | Human label |
| `description` | text | |
| `revoked_at` | timestamp | Nullable; null = active |
| `created_at` | timestamp | |

### `workflow_execution_logs`
Log of every webhook trigger and inbound action call.

| Column | Type | Notes |
|---|---|---|
| `id` | serial PK | |
| `webhook_config_id` | int FK → webhook_configs | Nullable |
| `direction` | enum | `inbound` \| `outbound` |
| `event_or_action` | text | e.g. `project.created` or `generate-document` |
| `status` | enum | `success` \| `error` \| `pending` |
| `request_body` | jsonb | Full request payload |
| `response_body` | jsonb | API/webhook response |
| `duration_ms` | int | Round-trip time |
| `error` | text | Error message if failed |
| `created_at` | timestamp | |

### Sheets tables

See `lib/db/src/schema/sheets.ts` for:
- `sheets_connections` — Google Sheets connections per user
- `sync_history` — per-sync session records
- `project_sync_tracking` — last-synced snapshot per project (conflict detection)
- `client_sync_tracking` — last-synced snapshot per client

## Relationships

```
users
 ├── clients (1:N)
 ├── projects (1:N)
 │    ├── tasks (1:N)
 │    ├── project_members (1:N) → users
 │    └── documents (1:N)
 ├── notifications (1:N)
 ├── activity_logs (1:N)
 ├── user_preferences (1:1)
 └── webhook_configs (1:N)
      └── workflow_execution_logs (1:N)
```

## Migrations

Schema changes are applied via `drizzle-kit push` (development) or `drizzle-kit migrate` (production):

```bash
# Development: push schema diff directly
pnpm --filter @workspace/db run push

# Production: generate SQL migration files, review, then apply
pnpm --filter @workspace/db run generate
pnpm --filter @workspace/db run migrate
```

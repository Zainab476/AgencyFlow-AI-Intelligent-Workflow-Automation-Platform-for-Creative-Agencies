# AgencyFlow AI — Governance, Tenant Isolation & HITL Framework

This module documents the execution guardrails, tenant boundaries, human-in-the-loop (HITL) approval gates, and structured audit logging for **AgencyFlow AI**.

## Core Components
- **`GovernedToolRunner`**: Intercepts tool invocations, enforces tenant boundaries, and routes high-risk or external-impact actions into approval states.
- **`HitlApprovalQueue`**: Tracks `PENDING_APPROVAL`, `APPROVED`, and `REJECTED` transitions before side effects execute.
- **`CloudLoggingAuditSink`**: Emits structured JSON audit records to Google Cloud Logging (`logging.googleapis.com`) on GCP project `agencyflow-ai-bh`.
- **HITL Queue UI (`artifacts/mockup-sandbox/src/components/HitlApprovalQueue.tsx`)**: Interactive review component for inspecting tenant context, approving/rejecting requests, and viewing audit outcomes.

## Verification
- **HITL Flow**: Verified state transitions (`PENDING_APPROVAL` -> `APPROVED` / `REJECTED`) via local verification and the standalone queue demo (`demo-hitl.html` in temp workspace).
- **Cloud Audit Trail**: Verified structured log write/read ingestion against `agencyflow-ai-bh` using `gcloud logging write` and `gcloud logging read`.

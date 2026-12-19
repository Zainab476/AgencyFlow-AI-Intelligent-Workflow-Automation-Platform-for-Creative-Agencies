export type Role = "viewer" | "operator" | "admin";

export type GuardrailDecision =
  | "ALLOW"
  | "REQUIRE_APPROVAL"
  | "DENY_ISOLATION"
  | "DENY_VALIDATION";

export interface TenantContext {
  tenant_id: string;
  actor_id: string;
  actor_role: Role;
  allowed_spreadsheets: string[];
  allowed_webhook_domains: string[];
  hitl_required_tools: string[];
  rate_limits: {
    requests_per_minute: number;
    max_rows_per_sheet_write: number;
  };
}

export interface AuditEvent {
  timestamp: string;
  request_id: string;
  tenant_id: string;
  actor_id: string;
  actor_role: Role;
  tool_name: string;
  decision: GuardrailDecision;
  reason: string;
  target_resource: string;
  approval_id?: string;
}
import {
  type GuardrailDecision,
  type TenantPolicy,
  type ToolCallRequest,
  ToolCallRequestSchema,
} from "./schemas.js";

export interface GateResult {
  decision: GuardrailDecision;
  reason: string;
  audit: {
    timestamp: string;
    request_id: string;
    tenant_id: string;
    actor_id: string;
    actor_role: string;
    tool_name: string;
    decision: GuardrailDecision;
    reason: string;
    target_resource: string;
  };
}

export function evaluateToolCall(
  policy: TenantPolicy,
  rawRequest: unknown
): GateResult {
  const parsed = ToolCallRequestSchema.safeParse(rawRequest);
  const now = new Date().toISOString();

  if (!parsed.success) {
    return buildResult(policy.tenant_id, {
      request_id: "unknown",
      actor_id: "unknown",
      actor_role: "viewer",
      tool_name: "unknown",
      target_resource: "invalid",
    }, "DENY_VALIDATION", `Invalid payload: ${parsed.error.message}`, now);
  }

  const req: ToolCallRequest = parsed.data;
  const target = req.target_resource ?? "";

  // 1. Role-based permission check
  const allowedTools = policy.role_permissions[req.actor_role] ?? [];
  if (!allowedTools.includes(req.tool_name)) {
    return buildResult(
      policy.tenant_id,
      req,
      "DENY_ISOLATION",
      `Role '${req.actor_role}' is not permitted to use '${req.tool_name}'`,
      now
    );
  }

  // 2. Google Sheets isolation check
  if (req.tool_name === "update_sheet_row" || req.tool_name === "bulk_delete_rows") {
    if (!policy.allowed_spreadsheets.includes(target)) {
      return buildResult(
        policy.tenant_id,
        req,
        "DENY_ISOLATION",
        `Spreadsheet '${target}' is outside tenant '${policy.tenant_id}' allowlist`,
        now
      );
    }
    if ((req.row_count ?? 0) > policy.rate_limits.max_rows_per_sheet_write) {
      return buildResult(
        policy.tenant_id,
        req,
        "REQUIRE_APPROVAL",
        `Row count exceeds limit (${policy.rate_limits.max_rows_per_sheet_write})`,
        now
      );
    }
  }

  // 3. Webhook domain isolation check
  if (req.tool_name === "trigger_webhook") {
    try {
      const hostname = new URL(target).hostname;
      if (!policy.allowed_webhook_domains.includes(hostname)) {
        return buildResult(
          policy.tenant_id,
          req,
          "DENY_ISOLATION",
          `Webhook domain '${hostname}' is not in tenant allowlist`,
          now
        );
      }
    } catch {
      return buildResult(policy.tenant_id, req, "DENY_VALIDATION", "Invalid webhook URL", now);
    }
  }

  // 4. Human-in-the-Loop (HITL) requirement
  if (policy.hitl_required_tools.includes(req.tool_name)) {
    return buildResult(
      policy.tenant_id,
      req,
      "REQUIRE_APPROVAL",
      `Tool '${req.tool_name}' requires human approval before execution`,
      now
    );
  }

  return buildResult(policy.tenant_id, req, "ALLOW", "Policy checks passed", now);
}

function buildResult(
  tenant_id: string,
  req: { request_id: string; actor_id: string; actor_role: string; tool_name: string; target_resource?: string },
  decision: GuardrailDecision,
  reason: string,
  timestamp: string
): GateResult {
  return {
    decision,
    reason,
    audit: {
      timestamp,
      request_id: req.request_id,
      tenant_id,
      actor_id: req.actor_id,
      actor_role: req.actor_role,
      tool_name: req.tool_name,
      decision,
      reason,
      target_resource: req.target_resource ?? "",
    },
  };
}
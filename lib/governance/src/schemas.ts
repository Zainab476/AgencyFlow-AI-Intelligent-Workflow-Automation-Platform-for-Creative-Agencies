import { z } from "zod";

export const RoleSchema = z.enum(["viewer", "operator", "admin"]);

export const GuardrailDecisionSchema = z.enum([
  "ALLOW",
  "REQUIRE_APPROVAL",
  "DENY_ISOLATION",
  "DENY_VALIDATION",
]);

export const TenantPolicySchema = z.object({
  tenant_id: z.string().min(3),
  role_permissions: z.record(z.string(), z.array(z.string())),
  allowed_spreadsheets: z.array(z.string()),
  allowed_webhook_domains: z.array(z.string()),
  hitl_required_tools: z.array(z.string()),
  rate_limits: z.object({
    requests_per_minute: z.number().int().positive(),
    max_rows_per_sheet_write: z.number().int().positive(),
  }),
});

export const ToolCallRequestSchema = z.object({
  request_id: z.string(),
  actor_id: z.string(),
  actor_role: RoleSchema,
  tool_name: z.string(),
  target_resource: z.string().optional(),
  row_count: z.number().int().nonnegative().optional(),
  payload: z.record(z.string(), z.unknown()).optional(),
});

export type TenantPolicy = z.infer<typeof TenantPolicySchema>;
export type ToolCallRequest = z.infer<typeof ToolCallRequestSchema>;
export type GuardrailDecision = z.infer<typeof GuardrailDecisionSchema>;
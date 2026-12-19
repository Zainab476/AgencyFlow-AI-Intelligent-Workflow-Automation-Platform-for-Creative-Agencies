import fs from "node:fs";
import { evaluateToolCall, TenantPolicySchema } from "../lib/governance/dist/index.js";

// Load sample tenant policy from Step 1
const rawPolicy = JSON.parse(fs.readFileSync("./governance/sample-tenant.json", "utf8"));
const policy = TenantPolicySchema.parse(rawPolicy);

const tests = [
  {
    name: "Valid sheet update (operator, allowed sheet, <= 25 rows)",
    req: {
      request_id: "req_01",
      actor_id: "usr_1",
      actor_role: "operator",
      tool_name: "update_sheet_row",
      target_resource: "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
      row_count: 5,
    },
  },
  {
    name: "Cross-tenant sheet blocked",
    req: {
      request_id: "req_02",
      actor_id: "usr_1",
      actor_role: "operator",
      tool_name: "update_sheet_row",
      target_resource: "OTHER_AGENCY_SHEET_ID",
      row_count: 1,
    },
  },
  {
    name: "Webhook to approved domain -> REQUIRE_APPROVAL (HITL)",
    req: {
      request_id: "req_03",
      actor_id: "usr_1",
      actor_role: "operator",
      tool_name: "trigger_webhook",
      target_resource: "https://hooks.agencyflow.internal/lead-sync",
    },
  },
  {
    name: "Webhook to unapproved domain -> DENY_ISOLATION",
    req: {
      request_id: "req_04",
      actor_id: "usr_1",
      actor_role: "operator",
      tool_name: "trigger_webhook",
      target_resource: "https://evil-domain.com/steal-data",
    },
  },
  {
    name: "Viewer trying to write -> DENY_ISOLATION",
    req: {
      request_id: "req_05",
      actor_id: "usr_2",
      actor_role: "viewer",
      tool_name: "update_sheet_row",
      target_resource: "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
      row_count: 1,
    },
  },
];

for (const t of tests) {
  const result = evaluateToolCall(policy, t.req);
  console.log(`\n[${result.decision}] ${t.name}`);
  console.log(`  Reason: ${result.reason}`);
}
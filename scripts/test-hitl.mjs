import fs from "node:fs";
import {
  GovernedToolRunner,
  TenantPolicySchema,
} from "../lib/governance/dist/index.js";

const policy = TenantPolicySchema.parse(
  JSON.parse(fs.readFileSync("./governance/sample-tenant.json", "utf8"))
);

const runner = new GovernedToolRunner({
  update_sheet_row: async (req) => ({ updated: true, sheet: req.target_resource, rows: req.row_count ?? 1 }),
  trigger_webhook: async (req) => ({ webhookSent: true, url: req.target_resource }),
});

// 1. Auto-allowed sheet update
const r1 = await runner.run(policy, {
  request_id: "req_101",
  actor_id: "usr_1",
  actor_role: "operator",
  tool_name: "update_sheet_row",
  target_resource: "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
  row_count: 3,
});
console.log("1. Sheet update:", r1.status);

// 2. Webhook pauses for HITL approval
const r2 = await runner.run(policy, {
  request_id: "req_102",
  actor_id: "usr_1",
  actor_role: "operator",
  tool_name: "trigger_webhook",
  target_resource: "https://hooks.agencyflow.internal/lead-sync",
});
console.log("2. Webhook initial:", r2.status, r2.approval?.approval_id);

// 3. Human approves -> now webhook runs
if (r2.status === "PENDING_APPROVAL") {
  const approved = await runner.approveAndRun(policy, r2.approval.approval_id, "admin_bh");
  console.log("3. After approval:", approved.approval.status, approved.executionResult);
}
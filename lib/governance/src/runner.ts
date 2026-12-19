import { ApprovalQueue, type ApprovalRecord } from "./approvals.js";
import { evaluateToolCall, type GateResult } from "./gate.js";
import { type TenantPolicy, ToolCallRequestSchema } from "./schemas.js";

export type ToolExecutor = (request: {
  request_id: string;
  actor_id: string;
  actor_role: "viewer" | "operator" | "admin";
  tool_name: string;
  target_resource?: string;
  row_count?: number;
  payload?: Record<string, unknown>;
}) => Promise<unknown> | unknown;

export type RunToolOutcome =
  | { status: "EXECUTED"; result: unknown; gate: GateResult }
  | { status: "PENDING_APPROVAL"; approval: ApprovalRecord; gate: GateResult }
  | { status: "BLOCKED"; gate: GateResult };

export class GovernedToolRunner {
  constructor(
    private readonly executors: Record<string, ToolExecutor>,
    public readonly approvals: ApprovalQueue = new ApprovalQueue(),
    private readonly onAudit: (audit: GateResult["audit"]) => void = (a) =>
      console.log(JSON.stringify({ type: "AUDIT_LOG", ...a }))
  ) {}

  async run(policy: TenantPolicy, rawRequest: unknown): Promise<RunToolOutcome> {
    const gate = evaluateToolCall(policy, rawRequest);
    this.onAudit(gate.audit);

    if (gate.decision === "DENY_ISOLATION" || gate.decision === "DENY_VALIDATION") {
      return { status: "BLOCKED", gate };
    }

    const parsed = ToolCallRequestSchema.parse(rawRequest);

    if (gate.decision === "REQUIRE_APPROVAL") {
      const approval = this.approvals.createPending(policy.tenant_id, gate.reason, parsed);
      return { status: "PENDING_APPROVAL", approval, gate };
    }

    const executor = this.executors[parsed.tool_name];
    if (!executor) {
      throw new Error(`No executor registered for tool '${parsed.tool_name}'`);
    }

    const result = await executor(parsed);
    return { status: "EXECUTED", result, gate };
  }

  async approveAndRun(
    policy: TenantPolicy,
    approval_id: string,
    decided_by: string
  ): Promise<{ approval: ApprovalRecord; executionResult?: unknown }> {
    const approval = this.approvals.decide(approval_id, true, decided_by);
    const executor = this.executors[approval.request.tool_name];
    if (!executor) {
      throw new Error(`No executor registered for tool '${approval.request.tool_name}'`);
    }
    const executionResult = await executor(approval.request);
    return { approval, executionResult };
  }
}
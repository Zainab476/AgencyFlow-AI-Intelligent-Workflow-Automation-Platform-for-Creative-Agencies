import type { ToolCallRequest } from "./schemas.js";

export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface ApprovalRecord {
  approval_id: string;
  tenant_id: string;
  created_at: string;
  status: ApprovalStatus;
  reason: string;
  request: ToolCallRequest;
  decided_by?: string;
  decided_at?: string;
}

export class ApprovalQueue {
  private records = new Map<string, ApprovalRecord>();

  createPending(tenant_id: string, reason: string, request: ToolCallRequest): ApprovalRecord {
    const approval_id = `apr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const record: ApprovalRecord = {
      approval_id,
      tenant_id,
      created_at: new Date().toISOString(),
      status: "PENDING",
      reason,
      request,
    };
    this.records.set(approval_id, record);
    return record;
  }

  get(approval_id: string): ApprovalRecord | undefined {
    return this.records.get(approval_id);
  }

  listPending(tenant_id?: string): ApprovalRecord[] {
    return Array.from(this.records.values()).filter(
      (r) => r.status === "PENDING" && (!tenant_id || r.tenant_id === tenant_id)
    );
  }

  decide(approval_id: string, approve: boolean, decided_by: string): ApprovalRecord {
    const record = this.records.get(approval_id);
    if (!record) {
      throw new Error(`Approval '${approval_id}' not found`);
    }
    if (record.status !== "PENDING") {
      throw new Error(`Approval '${approval_id}' is already ${record.status}`);
    }
    record.status = approve ? "APPROVED" : "REJECTED";
    record.decided_by = decided_by;
    record.decided_at = new Date().toISOString();
    return record;
  }
}
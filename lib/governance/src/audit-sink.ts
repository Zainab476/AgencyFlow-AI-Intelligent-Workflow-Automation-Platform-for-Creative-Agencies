import type { GateResult } from "./gate.js";

export interface AuditSink {
  write(audit: GateResult["audit"]): Promise<void> | void;
}

export function mapDecisionToSeverity(
  decision: GateResult["audit"]["decision"]
): "INFO" | "WARNING" | "ERROR" {
  switch (decision) {
    case "ALLOW":
      return "INFO";
    case "REQUIRE_APPROVAL":
      return "WARNING";
    case "DENY_ISOLATION":
    case "DENY_VALIDATION":
      return "ERROR";
  }
}

export class CloudLoggingAuditSink implements AuditSink {
  constructor(private readonly ingestUrl?: string) {}

  async write(audit: GateResult["audit"]): Promise<void> {
    const entry = {
      severity: mapDecisionToSeverity(audit.decision),
      "logging.googleapis.com/labels": {
        tenant_id: audit.tenant_id,
        tool_name: audit.tool_name,
        decision: audit.decision,
      },
      ...audit,
    };

    // Cloud Run / GKE / GCE automatically ingests stdout JSON lines into Cloud Logging
    console.log(JSON.stringify(entry));

    if (this.ingestUrl) {
      await fetch(this.ingestUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });
    }
  }
}
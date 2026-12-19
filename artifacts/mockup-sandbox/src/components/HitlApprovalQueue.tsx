import { useState } from "react";

type Status = "PENDING_APPROVAL" | "APPROVED" | "REJECTED";

interface ApprovalItem {
  id: string;
  tenant_id: string;
  tool_name: string;
  target_resource: string;
  reason: string;
  status: Status;
}

const INITIAL_QUEUE: ApprovalItem[] = [
  {
    id: "apr_101",
    tenant_id: "agency_bh_01",
    tool_name: "trigger_webhook",
    target_resource: "https://hooks.agencyflow.internal/lead-sync",
    reason: "Tool 'trigger_webhook' requires human approval before execution",
    status: "PENDING_APPROVAL",
  },
  {
    id: "apr_102",
    tenant_id: "agency_bh_01",
    tool_name: "update_sheet_row",
    target_resource: "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
    reason: "Bulk row update exceeds auto-allow threshold",
    status: "PENDING_APPROVAL",
  },
];

export function HitlApprovalQueue() {
  const [items, setItems] = useState<ApprovalItem[]>(INITIAL_QUEUE);

  const decide = (id: string, status: "APPROVED" | "REJECTED") => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-4 font-sans">
      <div className="flex items-center justify-between border-b pb-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            AgencyFlow AI — Governance & HITL Queue
          </h2>
          <p className="text-sm text-slate-500">
            Tenant isolation active • Structured logs synced to Google Cloud Logging
          </p>
        </div>
        <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-amber-100 text-amber-800">
          {items.filter((i) => i.status === "PENDING_APPROVAL").length} Pending
        </span>
      </div>

      {items.map((item) => (
        <div
          key={item.id}
          className="p-4 rounded-xl border bg-white shadow-sm space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-sm font-semibold text-slate-800">
              {item.tool_name}
            </span>
            <span
              className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                item.status === "PENDING_APPROVAL"
                  ? "bg-amber-100 text-amber-800"
                  : item.status === "APPROVED"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-rose-100 text-rose-800"
              }`}
            >
              {item.status}
            </span>
          </div>

          <p className="text-xs text-slate-600">
            <strong>Tenant:</strong> {item.tenant_id} | <strong>ID:</strong>{" "}
            {item.id}
          </p>
          <p className="text-xs text-slate-600 break-all">
            <strong>Target:</strong> {item.target_resource}
          </p>
          <p className="text-xs text-slate-500">{item.reason}</p>

          {item.status === "PENDING_APPROVAL" && (
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => decide(item.id, "APPROVED")}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
              >
                Approve & Execute
              </button>
              <button
                onClick={() => decide(item.id, "REJECTED")}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
              >
                Reject
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
import { STATUS_COLORS, PRIORITY_COLORS } from "@/lib/utils";
export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[status] || "bg-slate-100"}`}>{status}</span>;
}
export function PriorityBadge({ priority }: { priority: string }) {
  return <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${PRIORITY_COLORS[priority] || "bg-slate-100"}`}>{priority}</span>;
}

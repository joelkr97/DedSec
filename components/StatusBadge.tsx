import { STATUS_COLORS, PRIORITY_COLORS } from "@/lib/utils";
export function StatusBadge({ status }: { status: string }) {
  return <span className={`chip ${STATUS_COLORS[status] || "bg-slate-100 text-slate-700"}`}>{status}</span>;
}
export function PriorityBadge({ priority }: { priority: string }) {
  return <span className={`chip bg-white/95 shadow-sm ${PRIORITY_COLORS[priority] || "bg-slate-100 text-slate-700"}`}>{priority}</span>;
}

import { STATUS_COLORS, PRIORITY_COLORS } from "@/lib/utils";
export function StatusBadge({ status }: { status: string }) {
  return <span className={`chip ${STATUS_COLORS[status] || "bg-civic-alt text-[#c3d4e6]"}`}>{status}</span>;
}
export function PriorityBadge({ priority }: { priority: string }) {
  return <span className={`chip ${PRIORITY_COLORS[priority] || "bg-civic-alt text-[#c3d4e6]"}`}>{priority} priority</span>;
}

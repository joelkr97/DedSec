import Link from "next/link";
import { Complaint } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { StatusBadge, PriorityBadge } from "./StatusBadge";
export default function ComplaintCard({ c }: { c: Complaint }) {
  return (
    <Link href={`/track/${c.id}`} className="block bg-white rounded-xl shadow-sm border p-4 hover:shadow-md transition">
      <div className="flex justify-between gap-2 flex-wrap">
        <span className="font-mono text-xs text-slate-500">{c.id} · DEMO</span>
        <div className="flex gap-1"><PriorityBadge priority={c.priority} /><StatusBadge status={c.status} /></div>
      </div>
      <h3 className="font-semibold mt-2">{c.title}</h3>
      <p className="text-sm text-slate-600 line-clamp-2 mt-1">{c.description}</p>
      <p className="text-xs text-slate-500 mt-2">{c.category} · {c.address} · {formatDate(c.createdAt)} · by {c.reporterName}</p>
    </Link>
  );
}

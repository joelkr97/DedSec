import Link from "next/link";
import { Complaint } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { StatusBadge, PriorityBadge } from "./StatusBadge";
export default function ComplaintCard({ c }: { c: Complaint }) {
  return (
    <Link href={`/track/${c.id}`} className="group relative block overflow-hidden rounded-2xl border border-ink-900/10 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
      <span className="absolute inset-y-0 left-0 w-1.5 bg-navy-600 group-hover:bg-accent-500" aria-hidden />
      <div className="flex flex-wrap items-center justify-between gap-2 pl-2">
        <span className="font-mono text-xs font-bold tracking-wide text-slate-500">{c.id} <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">DEMO</span></span>
        <div className="flex gap-1.5"><PriorityBadge priority={c.priority} /><StatusBadge status={c.status} /></div>
      </div>
      <h3 className="mt-3 pl-2 text-lg font-bold leading-snug text-ink-900 group-hover:text-navy-700">{c.title}</h3>
      <p className="mt-1.5 line-clamp-2 pl-2 text-sm leading-relaxed text-slate-600">{c.description}</p>
      <p className="mt-4 border-t border-dashed border-slate-200 pl-2 pt-3 text-xs font-medium text-slate-500">
        {c.category} · {c.address}<br />{formatDate(c.createdAt)} · reported by {c.reporterName}
      </p>
    </Link>
  );
}

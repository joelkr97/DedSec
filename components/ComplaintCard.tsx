import Link from "next/link";
import { Complaint, CATEGORY_META } from "@/lib/types";
import { formatDate, STATUS_DOTS } from "@/lib/utils";
import { StatusBadge, PriorityBadge } from "./StatusBadge";
export default function ComplaintCard({ c }: { c: Complaint }) {
  const meta = CATEGORY_META[c.category];
  return (
    <Link href={`/track/${c.id}`} className="group block overflow-hidden rounded-[14px] border border-civic-border bg-white shadow-card transition hover:shadow-lift">
      <div className="relative grid h-[168px] place-items-center overflow-hidden" style={{ background: `linear-gradient(135deg, ${meta?.color || "#0b2c4a"}22, ${meta?.color || "#0b2c4a"}55)` }}>
        {c.images && c.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.images[0]} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="text-6xl opacity-80" aria-hidden>{meta?.icon || "📍"}</span>
        )}
        <span className="absolute left-3 top-3 flex gap-1.5">
          <span className="chip bg-white/95 shadow-sm"><span className="h-2 w-2 rounded-full" style={{ background: STATUS_DOTS[c.status] || "#5b6b7e" }} />{c.status}</span>
        </span>
        <span className="absolute right-3 top-3 flex gap-1.5">
          <PriorityBadge priority={c.priority} />
          <span className="chip bg-civic-navy text-civic-yellow">DEMO</span>
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-bold leading-snug text-civic-text group-hover:text-civic-blue">{c.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-civic-dim">{c.description}</p>
        <p className="mt-3 text-xs font-medium text-civic-dim">📍 {c.area ? `${c.area} · ` : ""}{c.address}</p>
        <p className="mt-1 text-xs font-medium text-civic-dim">📅 {formatDate(c.createdAt)} · {c.category}</p>
        <p className="mt-3 flex items-center justify-between border-t border-civic-border pt-3">
          <span className="font-mono text-sm font-bold text-civic-navy">{c.id}</span>
          <span className="text-sm font-bold text-civic-blue">Track →</span>
        </p>
      </div>
    </Link>
  );
}

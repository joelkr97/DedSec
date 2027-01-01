import Link from "next/link";
import { Building2, CalendarDays, MapPin } from "lucide-react";
import { Complaint } from "@/lib/types";
import { formatDate, STATUS_DOTS } from "@/lib/utils";
import { PriorityBadge } from "./StatusBadge";

// Matches the original in-app card: 168px photo on top (pale icon tile only
// when there is no photo), chips inside the body, mono ID footer.
export default function ComplaintCard({ c }: { c: Complaint }) {
  const photo = c.images && c.images[0];
  const dot = STATUS_DOTS[c.status] || "#5b6b7e";
  return (
    <Link href={`/track/${c.id}`} className="block overflow-hidden rounded-[14px] border border-civic-border bg-civic-card shadow-card transition hover:shadow-lift">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" className="h-[168px] w-full object-cover" />
      ) : (
        <div className="grid h-[168px] w-full place-items-center bg-civic-alt" aria-hidden>
          <Building2 size={44} className="text-civic-dim" strokeWidth={1.5} />
        </div>
      )}
      <div className="p-4">
        <div className="mb-2 flex flex-wrap gap-2">
          <span className="chip" style={{ background: `${dot}1a`, color: dot }}>
            <span className="h-[7px] w-[7px] rounded-full" style={{ background: dot }} />
            {c.status}
          </span>
          <PriorityBadge priority={c.priority} />
          <span className="chip bg-civic-navy text-civic-yellow">DEMO</span>
        </div>
        <h3 className="text-[1.02rem] font-bold leading-snug text-civic-text">{c.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-civic-dim">{c.description}</p>
        <p className="mt-3 flex items-center gap-1.5 text-[0.82rem] text-civic-dim">
          <MapPin size={14} aria-hidden /> {c.area ? `${c.area} · ` : ""}{c.address}
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-[0.82rem] text-civic-dim">
          <CalendarDays size={14} aria-hidden /> {formatDate(c.createdAt)} · {c.category}
        </p>
        <p className="mt-3 flex items-center justify-between border-t border-civic-border pt-3">
          <span className="font-mono text-sm font-bold text-white">{c.id}</span>
          <span className="text-sm font-semibold text-civic-blue">Track →</span>
        </p>
      </div>
    </Link>
  );
}

"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { STATUS_FLOW } from "@/lib/types";
import { formatDate, timeAgo } from "@/lib/utils";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";
const PublicMap = dynamic(() => import("@/components/PublicMap"), { ssr: false });

export default function TrackPage() {
  const params = useParams();
  const id = String(params.id);
  const [c, setC] = useState<any>(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [me, setMe] = useState<any>(null);
  useEffect(() => {
    fetch(`/api/complaints/${encodeURIComponent(id)}`).then((r) => r.json()).then((d) => { if (d.error) setError(d.error); else setC(d.complaint); });
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setMe(d.user));
  }, [id]);
  async function reopen() {
    const r = await fetch(`/api/complaints/${encodeURIComponent(id)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "Reopened", remark: "Citizen reopened this complaint — the issue is not fixed." }) });
    const d = await r.json();
    if (!r.ok) { setError(d.error); return; }
    setC(d.complaint); setMsg("Complaint reopened. The team has been notified.");
  }
  if (error) return (
    <div className="mx-auto max-w-xl px-4 py-14"><div className="card p-8 text-center">
      <h1 className="text-2xl font-extrabold text-civic-text">Complaint not found</h1>
      <p className="mt-2 text-civic-dim">{error}</p>
      <Link href="/track" className="btn-primary mt-5">Track another complaint</Link>
    </div></div>
  );
  if (!c) return <p className="mx-auto max-w-3xl px-4 py-12">Loading complaint…</p>;
  const stepIndex = STATUS_FLOW.indexOf(c.status);
  const tiles: Array<[string, string]> = [
    ["Location", `${c.area ? c.area + " · " : ""}${c.address}${c.landmark ? ` (near ${c.landmark})` : ""}`],
    ["Assigned department", c.department || "Not assigned yet"],
    ["Assigned staff", c.assignedTo || "—"],
    ["Last updated", formatDate(c.updatedAt)],
  ];
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link href="/issues" className="text-sm font-bold text-civic-blue hover:underline">← Back to public issues</Link>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="font-mono font-bold text-civic-navy">{c.id}</span>
        <StatusBadge status={c.status} /><PriorityBadge priority={c.priority} />
        <span className="chip bg-civic-navy text-civic-yellow">DEMO</span>
      </div>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-civic-text">{c.title}</h1>
      <p className="mt-1 text-sm text-civic-dim">{c.category}{c.subcategory ? ` · ${c.subcategory}` : ""} · Submitted {formatDate(c.createdAt)} ({timeAgo(c.createdAt)}) · Reported by {c.reporterName}</p>

      {(c.status === "Rejected" || c.status === "Reopened") ? (
        <p className="mt-6 rounded-[14px] border border-amber-300 bg-amber-50 p-4 font-semibold text-amber-900">This complaint is currently {c.status}. See the timeline below for details.</p>
      ) : (
        <div className="card mt-6 overflow-x-auto p-6">
          <ol className="flex min-w-[560px] items-start">
            {STATUS_FLOW.map((st, i) => (
              <li key={st} className="relative flex-1 text-center">
                {i > 0 && <span className={`absolute left-[-50%] top-4 h-1 w-full ${i <= stepIndex ? "bg-civic-green" : "bg-civic-border"}`} aria-hidden />}
                <span className={`relative z-10 mx-auto grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${i <= stepIndex ? "bg-civic-green text-white" : "bg-civic-alt text-civic-dim"}`}>{i < stepIndex ? "✓" : i + 1}</span>
                <span className={`mt-2 block text-xs font-semibold ${i <= stepIndex ? "text-civic-text" : "text-civic-dim"}`}>{st}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="card mt-5 p-6">
        <p className="leading-relaxed text-civic-text">{c.description}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tiles.map(([label, value]) => (
            <div key={label} className="rounded-[12px] bg-civic-alt/70 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-civic-dim">{label}</p>
              <p className="mt-1 text-sm font-semibold text-civic-text">{value}</p>
            </div>
          ))}
        </div>
        {(c.images?.length > 0 || c.resolutionImages?.length > 0) && (
          <div className="mt-6">
            <h2 className="font-extrabold text-civic-text">Evidence — before &amp; after</h2>
            <div className="mt-3 flex flex-wrap gap-3">
              {(c.images || []).map((src: string, i: number) => (
                <figure key={`b${i}`} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="Before evidence" className="h-[240px] rounded-[14px] object-cover" />
                  <figcaption className="absolute left-2 top-2 chip bg-civic-navy text-white">BEFORE</figcaption>
                </figure>
              ))}
              {(c.resolutionImages || []).map((src: string, i: number) => (
                <figure key={`a${i}`} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="After evidence" className="h-[240px] rounded-[14px] object-cover" />
                  <figcaption className="absolute left-2 top-2 chip bg-civic-green text-white">AFTER</figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
        {typeof c.lat === "number" && typeof c.lng === "number" && (
          <div className="mt-6">
            <h2 className="font-extrabold text-civic-text">Location</h2>
            <div className="mt-3"><PublicMap complaints={[c]} /></div>
            <p className="mt-2 text-xs text-civic-dim">Coordinates: {c.lat.toFixed(5)}, {c.lng.toFixed(5)}</p>
          </div>
        )}
        {msg && <p className="mt-5 rounded-[10px] bg-green-50 p-3 text-sm font-semibold text-green-800">{msg}</p>}
        {me && me.email === c.reporterEmail && c.status === "Resolved" && (
          <button onClick={reopen} className="btn-accent mt-5">Reopen — issue is not fixed</button>
        )}
      </div>

      <div className="card mt-5 p-6">
        <h2 className="text-lg font-extrabold text-civic-text">Tracking timeline</h2>
        <ul className="mt-4 space-y-4">
          {[...c.updates].reverse().map((u: any) => (
            <li key={u.id} className="relative border-l-2 border-civic-border pl-5">
              <span className="absolute -left-[7px] top-1 h-3 w-3 rounded-full bg-civic-blue" aria-hidden />
              <p className="font-semibold text-civic-text">{u.status} <span className="font-normal text-civic-dim">— {u.remark}</span></p>
              <p className="mt-0.5 text-xs text-civic-dim">{u.by} · {formatDate(u.at)}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

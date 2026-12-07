"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { STATUS_FLOW } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";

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
  if (error) return <p className="max-w-3xl mx-auto px-4 py-12 text-red-700">{error}</p>;
  if (!c) return <p className="max-w-3xl mx-auto px-4 py-12">Loading complaint…</p>;
  const stepIndex = STATUS_FLOW.indexOf(c.status);
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <p className="font-mono text-sm text-slate-500">{c.id} · DEMO record</p>
      <h1 className="text-2xl font-bold mt-1">{c.title}</h1>
      <div className="flex gap-2 mt-2 flex-wrap"><StatusBadge status={c.status} /><PriorityBadge priority={c.priority} /><span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full">{c.category}</span></div>
      <div className="bg-white rounded-xl border p-6 mt-4 space-y-3">
        <p>{c.description}</p>
        <p className="text-sm text-slate-600"><strong>Address:</strong> {c.address}{c.landmark ? ` (near ${c.landmark})` : ""}</p>
        <p className="text-sm text-slate-600"><strong>Reported by:</strong> {c.reporterName} · {formatDate(c.createdAt)}</p>
        {c.department && <p className="text-sm text-slate-600"><strong>Department:</strong> {c.department}{c.assignedTo ? ` · Assigned to ${c.assignedTo}` : ""}</p>}
        {c.images?.length > 0 && <div>{c.images.map((src: string, i: number) => <img key={i} src={src} alt="Complaint evidence" className="max-h-64 rounded mt-2" />)}</div>}
        {c.resolutionImages?.length > 0 && (
          <div><p className="font-semibold text-sm mt-2">Resolution evidence (before / after)</p>{c.resolutionImages.map((src: string, i: number) => <img key={i} src={src} alt="Resolution evidence" className="max-h-64 rounded mt-2" />)}</div>
        )}
      </div>
      <div className="bg-white rounded-xl border p-6 mt-4">
        <h2 className="font-bold">Status timeline</h2>
        <ol className="mt-3 space-y-2">
          {STATUS_FLOW.map((st, i) => (
            <li key={st} className="flex gap-3 text-sm">
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${i <= stepIndex ? "bg-green-600 text-white" : "bg-slate-200"}`}>{i + 1}</span>
              <span className={i <= stepIndex ? "font-medium" : "text-slate-400"}>{st}</span>
            </li>
          ))}
        </ol>
        <h3 className="font-bold mt-6">Updates</h3>
        <ul className="mt-2 space-y-2 text-sm">
          {c.updates.map((u: any) => (
            <li key={u.id} className="border-l-2 border-sky-500 pl-3"><p><strong>{u.status}</strong> — {u.remark}</p><p className="text-xs text-slate-500">{u.by} · {formatDate(u.at)}</p></li>
          ))}
        </ul>
        {msg && <p className="bg-green-50 text-green-800 p-3 rounded text-sm mt-4">{msg}</p>}
        {me && me.email === c.reporterEmail && c.status === "Resolved" && (
          <button onClick={reopen} className="mt-4 bg-amber-500 text-white px-4 py-2 rounded">Reopen — issue is not fixed</button>
        )}
      </div>
    </div>
  );
}

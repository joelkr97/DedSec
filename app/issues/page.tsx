"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { CATEGORIES } from "@/lib/types";
import ComplaintCard from "@/components/ComplaintCard";

const PublicMap = dynamic(() => import("@/components/PublicMap"), { ssr: false });

function IssuesInner() {
  const searchParams = useSearchParams();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"list" | "map">("list");
  const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true);
    const qs = new URLSearchParams();
    if (category) qs.set("category", category);
    if (status) qs.set("status", status);
    if (search) qs.set("search", search);
    const r = await fetch(`/api/complaints?${qs.toString()}`);
    const d = await r.json();
    setComplaints(d.complaints || []); setLoading(false);
  }
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [category, status]);
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold">Public Issues</h1>
      <p className="text-slate-600">Every public complaint, with its status. Reporter contact details are never shown publicly.</p>
      <div className="flex gap-2 mt-4 flex-wrap items-center">
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="border rounded px-3 py-2 bg-white">
          <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="border rounded px-3 py-2 bg-white">
          <option value="">All statuses</option>
          {["Submitted", "Under Review", "Verified", "Assigned", "In Progress", "Resolved", "Rejected", "Reopened"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} placeholder="Search by title, place or ID…" className="border rounded px-3 py-2 flex-1 min-w-[200px]" />
        <button onClick={load} className="bg-navy-800 text-white px-4 py-2 rounded">Search</button>
        <button onClick={() => setView(view === "list" ? "map" : "list")} className="bg-white border px-4 py-2 rounded">{view === "list" ? "Show map" : "Show list"}</button>
      </div>
      {loading ? <p className="mt-6">Loading issues…</p> : view === "map" ? (
        <div className="mt-6"><PublicMap complaints={complaints} /><p className="text-xs text-slate-500 mt-2">Map: OpenStreetMap via Leaflet. Red = unresolved, green = resolved. Click a marker for details.</p></div>
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-xl border p-6 mt-6">No complaints match these filters. Try clearing a filter.</div>
      ) : (
        <div className="grid md:grid-cols-3 gap-4 mt-6">{complaints.map((c) => <ComplaintCard key={c.id} c={c} />)}</div>
      )}
    </div>
  );
}
export default function IssuesPage() {
  return <Suspense fallback={<p className="max-w-7xl mx-auto px-4 py-12">Loading issues…</p>}><IssuesInner /></Suspense>;
}

"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AREAS, CATEGORIES } from "@/lib/types";
import ComplaintCard from "@/components/ComplaintCard";
const PublicMap = dynamic(() => import("@/components/PublicMap"), { ssr: false });
const STATUSES = ["Submitted", "Under Review", "Verified", "Assigned", "In Progress", "Resolved", "Rejected", "Reopened"];
const PAGE = 9;

function IssuesInner() {
  const searchParams = useSearchParams();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [area, setArea] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("recent");
  const [view, setView] = useState<"list" | "map">("list");
  const [page, setPage] = useState(1);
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
  useEffect(() => { load(); setPage(1); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [category, status]);

  const filtered = useMemo(() => {
    let list = complaints.filter((c) =>
      (!priority || c.priority === priority) &&
      (!area || c.area === area || (c.address || "").includes(area)));
    const rank: Record<string, number> = { Urgent: 0, High: 1, Medium: 2, Low: 3 };
    if (sort === "urgent") list = [...list].sort((a, b) => rank[a.priority] - rank[b.priority]);
    else if (sort === "oldest") list = [...list].sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
    else list = [...list].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    return list;
  }, [complaints, priority, area, sort]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const shown = filtered.slice((page - 1) * PAGE, page * PAGE);
  const clear = () => { setCategory(""); setStatus(""); setPriority(""); setArea(""); setSearch(""); setSort("recent"); setPage(1); };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-civic-text">Public Issues</h1>
          <p className="mt-1 text-civic-dim">Every complaint, with its status. Private contact details are never shown.</p>
        </div>
        <div className="grid grid-cols-2 rounded-[10px] bg-civic-alt p-1 text-sm font-bold">
          <button onClick={() => setView("list")} className={`rounded-[8px] px-5 py-2 ${view === "list" ? "bg-civic-navy text-white" : "text-civic-dim"}`}>List</button>
          <button onClick={() => setView("map")} className={`rounded-[8px] px-5 py-2 ${view === "map" ? "bg-civic-navy text-white" : "text-civic-dim"}`}>Map</button>
        </div>
      </div>

      <div className="card mt-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()}
          placeholder="Search ID, title or area…" aria-label="Search" className="field" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category" className="field">
          <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status" className="field">
          <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1); }} aria-label="Priority" className="field">
          <option value="">All priorities</option>{["Low", "Medium", "High", "Urgent"].map((p) => <option key={p}>{p}</option>)}
        </select>
        <select value={area} onChange={(e) => { setArea(e.target.value); setPage(1); }} aria-label="Area" className="field">
          <option value="">All areas</option>{AREAS.map((a) => <option key={a}>{a}</option>)}
        </select>
        <div className="flex gap-2">
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort" className="field">
            <option value="recent">Most recent</option>
            <option value="urgent">Most urgent</option>
            <option value="oldest">Oldest first</option>
          </select>
          <button onClick={load} className="btn-primary shrink-0">Search</button>
        </div>
      </div>

      <p className="mt-5 text-sm font-semibold text-civic-dim">{loading ? "Loading issues…" : `${filtered.length} found`}</p>
      {loading ? null : view === "map" ? (
        <div className="mt-4"><PublicMap complaints={filtered} /><p className="mt-2 text-xs text-civic-dim">Map: OpenStreetMap via Leaflet. Click a marker for details.</p></div>
      ) : filtered.length === 0 ? (
        <div className="card mt-4 p-8 text-center">
          <p className="font-bold text-civic-text">No complaints match these filters.</p>
          <button onClick={clear} className="btn-ghost mt-4">Clear all filters</button>
        </div>
      ) : (
        <>
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{shown.map((c) => <ComplaintCard key={c.id} c={c} />)}</div>
          {pages > 1 && (
            <div className="mt-7 flex items-center justify-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-ghost !px-4 !py-2 disabled:opacity-40">← Previous</button>
              <span className="text-sm font-bold text-civic-dim">Page {page} of {pages}</span>
              <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="btn-ghost !px-4 !py-2 disabled:opacity-40">Next →</button>
            </div>
          )}
        </>
      )}
      <div className="card mt-10 flex flex-wrap items-center justify-between gap-3 p-6">
        <p className="font-bold text-civic-text">See a problem in your area?</p>
        <Link href="/report" className="btn-accent">+ Report an issue in your area</Link>
      </div>
    </div>
  );
}
export default function IssuesPage() {
  return <Suspense fallback={<p className="mx-auto max-w-7xl px-4 py-12">Loading issues…</p>}><IssuesInner /></Suspense>;
}

"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AREAS, CATEGORIES } from "@/lib/types";
import ComplaintCard from "@/components/ComplaintCard";
import { List, Map as MapIcon, Plus, Search } from "lucide-react";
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
    const q = search.trim().toLowerCase();
    let list = complaints.filter((c) =>
      (!q || `${c.id} ${c.title} ${c.area || ""} ${c.address || ""}`.toLowerCase().includes(q)) &&
      (!priority || c.priority === priority) &&
      (!area || c.area === area || (c.address || "").includes(area)));
    const rank: Record<string, number> = { Urgent: 0, High: 1, Medium: 2, Low: 3 };
    if (sort === "urgent") list = [...list].sort((a, b) => rank[a.priority] - rank[b.priority]);
    else if (sort === "oldest") list = [...list].sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
    else list = [...list].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    return list;
  }, [complaints, priority, area, sort, search]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const shown = filtered.slice((page - 1) * PAGE, page * PAGE);
  const clear = () => { setCategory(""); setStatus(""); setPriority(""); setArea(""); setSearch(""); setSort("recent"); setPage(1); };

  return (
    <div className="mx-auto max-w-[1376px] px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">Public Issues</h1>
          <p className="mt-1 text-sm text-civic-dim">Every complaint filed on CivicTrack, visible to everyone. Private contact details are never shown.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setView("list")} aria-pressed={view === "list"}
            className={`inline-flex items-center gap-2 rounded-[10px] border px-4 py-2.5 text-sm font-semibold ${view === "list" ? "border-civic-border bg-civic-card text-white" : "border-civic-border text-white hover:border-civic-blue"}`}>
            <List size={16} aria-hidden /> List view
          </button>
          <button onClick={() => setView("map")} aria-pressed={view === "map"}
            className={`inline-flex items-center gap-2 rounded-[10px] border px-4 py-2.5 text-sm font-semibold ${view === "map" ? "border-civic-border bg-civic-card text-white" : "border-civic-border text-white hover:border-civic-blue"}`}>
            <MapIcon size={16} aria-hidden /> Map view
          </button>
        </div>
      </div>

      <div className="card mt-6 grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="label" htmlFor="f-search">Search</label>
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-civic-dim" aria-hidden />
            <input id="f-search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by ID, title, area…" className="field pl-9" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="f-category">Category</label>
          <select id="f-category" value={category} onChange={(e) => setCategory(e.target.value)} className="field">
            <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="f-status">Status</label>
          <select id="f-status" value={status} onChange={(e) => setStatus(e.target.value)} className="field">
            <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="f-priority">Priority</label>
          <select id="f-priority" value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1); }} className="field">
            <option value="">All priorities</option>{["Low", "Medium", "High", "Urgent"].map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="f-area">Area</label>
          <select id="f-area" value={area} onChange={(e) => { setArea(e.target.value); setPage(1); }} className="field">
            <option value="">All areas</option>{AREAS.map((a) => <option key={a}>{a}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="f-sort">Sort by</label>
          <select id="f-sort" value={sort} onChange={(e) => setSort(e.target.value)} className="field">
            <option value="recent">Most recent</option>
            <option value="urgent">Most urgent</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
      </div>

      <p className="mt-5 text-sm text-civic-dim">{loading ? "Loading issues…" : `${filtered.length} complaints found`}</p>
      {loading ? null : view === "map" ? (
        <div className="mt-4 grid items-start gap-5 lg:grid-cols-[2fr_1fr]">
          <div>
            <PublicMap complaints={filtered} />
            <p className="mt-3 text-sm text-civic-dim">
              {filtered.filter((c) => typeof c.lat === "number").length} of {filtered.length} complaints have map locations. Tap a pin to preview.
            </p>
          </div>
          <div className="card p-5">
            <h2 className="font-bold text-white">Select a pin</h2>
            <p className="mt-1 text-sm text-civic-dim">Complaint details will appear here. You can also pick from the list below.</p>
            <ol className="mt-4 space-y-3">
              {filtered.slice(0, 8).map((c, i) => (
                <li key={c.id}>
                  <Link href={`/track/${c.id}`} className="text-sm font-medium text-civic-blue hover:underline">
                    {i + 1}. {c.id} — {c.title}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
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
      <div className="mt-10 text-center">
        <Link href="/report" className="btn-primary">
          <Plus size={16} aria-hidden /> Report an issue in your area
        </Link>
      </div>
    </div>
  );
}
export default function IssuesPage() {
  return <Suspense fallback={<p className="mx-auto max-w-[1376px] px-4 py-12">Loading issues…</p>}><IssuesInner /></Suspense>;
}

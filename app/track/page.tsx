"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
export default function TrackIndexPage() {
  const [id, setId] = useState("");
  const router = useRouter();
  const go = (v: string) => { if (v.trim()) router.push(`/track/${encodeURIComponent(v.trim().toUpperCase())}`); };
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <div className="card p-7">
        <h1 className="text-3xl font-extrabold tracking-tight text-civic-text">Track a Complaint</h1>
        <p className="mt-2 text-sm leading-relaxed text-civic-dim">Enter the complaint ID you received when you reported the issue to see its full status timeline.</p>
        <form className="mt-6 space-y-3" onSubmit={(e) => { e.preventDefault(); go(id); }}>
          <label className="label" htmlFor="cid">Complaint ID</label>
          <input id="cid" required value={id} onChange={(e) => setId(e.target.value)} placeholder="CT-2026-0001" className="field font-mono uppercase" />
          <button className="btn-primary w-full !py-3">Track complaint</button>
        </form>
        <p className="mt-5 text-sm font-semibold text-civic-dim">Try a recent demo ID:</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {["CT-2026-0010", "CT-2026-0003", "CT-2026-0005", "CT-2026-0001"].map((x) => (
            <button key={x} onClick={() => go(x)} className="rounded-full bg-civic-alt px-3 py-1.5 font-mono text-xs font-bold text-civic-navy hover:bg-civic-border">{x}</button>
          ))}
        </div>
        <p className="mt-5 text-sm text-civic-dim">Don&apos;t have an ID? <Link href="/issues" className="font-bold text-civic-blue underline">Browse public issues</Link> or <Link href="/report" className="font-bold text-civic-blue underline">report a new issue</Link>.</p>
      </div>
    </div>
  );
}

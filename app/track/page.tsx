"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
export default function TrackIndexPage() {
  const [id, setId] = useState("");
  const router = useRouter();
  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <p className="eyebrow">Track a complaint</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-ink-900">Where is my complaint?</h1>
      <p className="mt-3 leading-relaxed text-slate-600">Enter the tracking ID you received when you reported the issue — for example <span className="font-mono font-bold text-ink-900">CT-2026-0001</span>. You will see the full status timeline.</p>
      <form className="card mt-8 flex flex-col gap-3 p-5 sm:flex-row" onSubmit={(e) => { e.preventDefault(); if (id.trim()) router.push(`/track/${encodeURIComponent(id.trim().toUpperCase())}`); }}>
        <input required value={id} onChange={(e) => setId(e.target.value)} placeholder="CT-2026-0001" aria-label="Complaint tracking ID" className="field flex-1 font-mono uppercase" />
        <button className="btn-accent shrink-0">Track →</button>
      </form>
      <p className="mt-5 text-sm text-slate-600">Don&apos;t have an ID? <Link href="/issues" className="font-bold text-navy-700 underline">Browse public issues</Link> or <Link href="/report" className="font-bold text-navy-700 underline">report a new issue</Link>.</p>
    </div>
  );
}

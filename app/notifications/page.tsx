"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatDate } from "@/lib/utils";

export default function NotificationsPage() {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  function load() {
    fetch("/api/notifications").then((r) => { if (r.status === 401) { router.push("/auth/login"); return null; } return r.json(); }).then((d) => { if (d) { setList(d.notifications || []); setLoading(false); } });
  }
  useEffect(load, []);
  async function markAll() { await fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: "all" }) }); load(); }
  if (loading) return <p className="max-w-3xl mx-auto px-4 py-12">Loading notifications…</p>;
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center"><h1 className="text-2xl font-bold">Notifications</h1><button onClick={markAll} className="bg-white border px-3 py-1.5 rounded text-sm">Mark all as read</button></div>
      {list.length === 0 ? <div className="bg-white rounded-xl border p-6 mt-4">No notifications yet. You will be notified when a complaint you reported changes status.</div> : (
        <ul className="space-y-3 mt-4">{list.map((n) => (
          <li key={n.id} className={`bg-white rounded-xl border p-4 ${n.read ? "opacity-70" : "border-sky-400"}`}>
            <p className="font-semibold">{n.title}</p><p className="text-sm text-slate-600">{n.body}</p><p className="text-xs text-slate-400 mt-1">{formatDate(n.createdAt)}</p>
          </li>
        ))}</ul>
      )}
    </div>
  );
}

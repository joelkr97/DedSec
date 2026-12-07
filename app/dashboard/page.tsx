"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ComplaintCard from "@/components/ComplaintCard";

export default function DashboardPage() {
  const [me, setMe] = useState<any>(null);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => {
      if (!d.user) { router.push("/auth/login"); return; }
      setMe(d.user);
      fetch("/api/complaints?mine=1").then((r) => r.json()).then((x) => { setComplaints(x.complaints || []); setLoading(false); });
    });
  }, [router]);
  if (loading) return <p className="max-w-7xl mx-auto px-4 py-12">Loading your dashboard…</p>;
  const resolved = complaints.filter((c) => c.status === "Resolved").length;
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold">Welcome, {me?.name}</h1>
      <p className="text-slate-600">Track the issues you reported and raise new ones.</p>
      <div className="grid grid-cols-3 gap-4 mt-6 max-w-xl">
        {[["Your complaints", complaints.length], ["Resolved", resolved], ["In progress", complaints.length - resolved]].map(([l, v]) => (
          <div key={l as string} className="bg-white rounded-xl border p-4 text-center"><p className="text-2xl font-bold">{v}</p><p className="text-xs text-slate-500">{l}</p></div>
        ))}
      </div>
      <div className="mt-6 flex gap-3 flex-wrap">
        <Link href="/report" className="bg-sky-500 text-white px-4 py-2 rounded">Report a new issue</Link>
        <Link href="/issues" className="bg-white border px-4 py-2 rounded">Browse public issues</Link>
        <Link href="/notifications" className="bg-white border px-4 py-2 rounded">Notifications</Link>
      </div>
      <h2 className="text-xl font-bold mt-8">Your complaints</h2>
      {complaints.length === 0 ? (
        <div className="bg-white rounded-xl border p-6 mt-4"><p>You have not reported any issues yet.</p><Link href="/report" className="text-sky-600">Report your first issue →</Link></div>
      ) : (
        <div className="grid md:grid-cols-3 gap-4 mt-4">{complaints.map((c) => <ComplaintCard key={c.id} c={c} />)}</div>
      )}
    </div>
  );
}

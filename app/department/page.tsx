"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ComplaintCard from "@/components/ComplaintCard";

export default function DepartmentPage() {
  const [me, setMe] = useState<any>(null);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => {
      if (!d.user) { router.push("/auth/login"); return; }
      if (d.user.role !== "department_staff" && d.user.role !== "admin" && d.user.role !== "super_admin") { router.push("/dashboard"); return; }
      setMe(d.user);
      fetch("/api/complaints").then((r) => r.json()).then((x) => {
        const all = x.complaints || [];
        setComplaints(d.user.role === "department_staff" ? all.filter((c: any) => c.department === d.user.department) : all);
        setLoading(false);
      });
    });
  }, [router]);
  if (loading) return <p className="max-w-7xl mx-auto px-4 py-12">Loading department dashboard…</p>;
  const open = complaints.filter((c) => c.status !== "Resolved" && c.status !== "Rejected");
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-civic-text">Department Dashboard</h1>
      <p className="text-slate-600">{me?.department ? `Department: ${me.department}` : "All departments (admin view)"} — you only see complaints assigned to your department.</p>
      <div className="grid grid-cols-3 gap-4 mt-6 max-w-xl">
        {[["Assigned to you", complaints.length], ["Open", open.length], ["Resolved", complaints.length - open.length]].map(([l, v]) => (
          <div key={l as string} className="card p-4 text-center"><p className="text-2xl font-extrabold tracking-tight text-civic-text">{v}</p><p className="text-xs text-slate-500">{l}</p></div>
        ))}
      </div>
      <p className="text-sm text-slate-500 mt-4">To update a complaint (accept it, add a remark, upload resolution evidence, mark it completed), open it and use the controls on its tracking page — staff actions are checked server-side.</p>
      {complaints.length === 0 ? <div className="card p-6 mt-4">No complaints are assigned to your department yet.</div> : (
        <div className="grid md:grid-cols-3 gap-4 mt-4">{complaints.map((c) => <ComplaintCard key={c.id} c={c} />)}</div>
      )}
    </div>
  );
}

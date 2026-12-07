"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const isOwnerEmail = email.trim().toLowerCase() === "joelkazhudadiyil@gmail.com";

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setLoading(true);
    const r = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password }) });
    const d = await r.json();
    setLoading(false);
    if (!r.ok) { setError(d.error || "Registration failed."); return; }
    router.push(d.user.role === "super_admin" ? "/admin" : "/dashboard");
    router.refresh();
  }
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold">Create your CivicTrack account</h1>
      {isOwnerEmail && (
        <div className="bg-amber-50 border border-amber-300 rounded-lg p-4 mt-4 text-sm">
          <p className="font-semibold">Super Admin setup</p>
          <p className="mt-1">This is the owner email (joelkazhudadiyil@gmail.com). Registering with it will create the <strong>sole Super Admin</strong> account with the password you choose here. No password is pre-set anywhere.</p>
        </div>
      )}
      <form onSubmit={submit} className="bg-white rounded-xl border p-6 mt-4 space-y-4">
        {error && <p className="bg-red-50 text-red-700 p-3 rounded text-sm">{error}</p>}
        <div><label className="text-sm font-medium">Full name</label><input required value={name} onChange={(e) => setName(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" /></div>
        <div><label className="text-sm font-medium">Email</label><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" /></div>
        <div><label className="text-sm font-medium">Password (at least 8 characters)</label><input required type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" /></div>
        <button disabled={loading} className="w-full bg-navy-800 text-white py-2 rounded hover:bg-navy-900 disabled:opacity-50">{loading ? "Creating…" : isOwnerEmail ? "Claim Super Admin account" : "Create account"}</button>
        <p className="text-sm text-center">Already have an account? <Link href="/auth/login" className="text-sky-600">Sign in</Link></p>
      </form>
    </div>
  );
}

"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setLoading(true);
    const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const d = await r.json();
    setLoading(false);
    if (!r.ok) { setError(d.error || "Login failed."); return; }
    if (d.user.role === "super_admin" || d.user.role === "admin") router.push("/admin");
    else if (d.user.role === "department_staff") router.push("/department");
    else router.push("/dashboard");
    router.refresh();
  }
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold">Sign in to CivicTrack</h1>
      <div className="bg-sky-50 border border-sky-200 rounded-lg p-4 mt-4 text-sm">
        <p className="font-semibold">Super Admin setup</p>
        <p className="mt-1">If you are Joel, the owner (joelkazhudadiyil@gmail.com), and no Super Admin exists yet, <Link href="/auth/register" className="text-sky-700 underline">register with that email</Link> and choose your password — that one-time registration claims the Super Admin account. There is no demo admin account and no default password.</p>
      </div>
      <form onSubmit={submit} className="bg-white rounded-xl border p-6 mt-4 space-y-4">
        {error && <p className="bg-red-50 text-red-700 p-3 rounded text-sm">{error}</p>}
        <div><label className="text-sm font-medium">Email</label><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" /></div>
        <div><label className="text-sm font-medium">Password</label><input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" /></div>
        <button disabled={loading} className="w-full bg-navy-800 text-white py-2 rounded hover:bg-navy-900 disabled:opacity-50">{loading ? "Signing in…" : "Sign in"}</button>
        <p className="text-sm text-center"><Link href="/auth/forgot" className="text-sky-600">Forgot password?</Link> · <Link href="/auth/register" className="text-sky-600">Create an account</Link></p>
      </form>
    </div>
  );
}

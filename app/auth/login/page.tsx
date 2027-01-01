"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell, ErrorBox, PasswordField, useAuthStatus } from "@/components/AuthShell";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const status = useAuthStatus();

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setCode(""); setLoading(true);
    try {
      const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const d = await r.json();
      if (!r.ok) { setError(d.error || "Login failed. Please try again."); setCode(d.code || ""); return; }
      if (d.user.role === "super_admin" || d.user.role === "admin") router.push("/admin");
      else if (d.user.role === "department_staff") router.push("/department");
      else router.push("/dashboard");
      router.refresh();
    } catch { setError("Could not reach the server. Check your connection and try again."); }
    finally { setLoading(false); }
  }
  return (
    <AuthShell tab="login" title="Welcome back" subtitle="Sign in with your email and password. Citizens go to their dashboard; the admin goes straight to the Admin Dashboard.">
      {status && !status.adminClaimed && (
        <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
          <p className="font-bold">First time here, Joel? Admin setup is still open.</p>
          <p className="mt-1">Don&apos;t login yet — there is no admin password until you create it. Go to <Link href="/auth/register" className="font-bold underline">Register</Link>, enter <strong>joelkazhudadiyil@gmail.com</strong>, choose your password, and you will land directly in the Admin Dashboard.</p>
        </div>
      )}
      <form onSubmit={submit} className="space-y-4">
        <ErrorBox error={error} code={code} />
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="field" />
        </div>
        <PasswordField label="Password" value={password} onChange={setPassword} autoComplete="current-password" />
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">Stay signed in for 7 days</span>
          <Link href="/auth/forgot" className="font-bold text-navy-700 hover:underline">Forgot password?</Link>
        </div>
        <button disabled={loading} className="btn-primary w-full !py-3.5 text-base">{loading ? "Signing in…" : "Login →"}</button>
        <p className="text-center text-sm text-slate-600">New to CivicTrack? <Link href="/auth/register" className="font-bold text-navy-700 hover:underline">Create an account</Link></p>
      </form>
    </AuthShell>
  );
}

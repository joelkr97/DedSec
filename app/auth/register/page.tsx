"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell, ErrorBox, PasswordField, useAuthStatus } from "@/components/AuthShell";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const status = useAuthStatus();
  const isOwnerEmail = email.trim().toLowerCase() === "joelkazhudadiyil@gmail.com";
  const strength = password.length >= 12 ? "Strong" : password.length >= 8 ? "Good" : password ? "Too short — use at least 8 characters" : "";

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setCode("");
    if (password !== confirm) { setError("Passwords do not match. Type the same password in both boxes."); return; }
    setLoading(true);
    try {
      const r = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password }) });
      const d = await r.json();
      if (!r.ok) { setError(d.error || "Registration failed. Please try again."); setCode(d.code || ""); return; }
      router.push(d.user.role === "super_admin" ? "/admin" : "/dashboard");
      router.refresh();
    } catch { setError("Could not reach the server. Check your connection and try again."); }
    finally { setLoading(false); }
  }
  return (
    <AuthShell tab="register" title="Create your account" subtitle="Citizens register here to report and track issues. The owner email below creates the sole Super Admin — once only.">
      {status && !status.adminClaimed && (
        <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
          <p className="font-bold">Joel — this is your one-time Admin setup (under 1 minute).</p>
          <ol className="mt-1 list-decimal space-y-0.5 pl-5">
            <li>Name: <strong>Joel K R</strong></li>
            <li>Email: <strong>joelkazhudadiyil@gmail.com</strong></li>
            <li>Choose a password you will remember (at least 8 characters), type it twice.</li>
            <li>Tap the button — you land directly in the <strong>Admin Dashboard</strong>.</li>
          </ol>
        </div>
      )}
      {status && status.adminClaimed && (
        <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-relaxed text-emerald-900">
          <p className="font-bold">Admin account already exists.</p>
          <p className="mt-1">Registering here creates a <strong>citizen</strong> account. The admin signs in on the <Link href="/auth/login" className="font-bold underline">Login</Link> tab.</p>
        </div>
      )}
      <form onSubmit={submit} className="space-y-4">
        <ErrorBox error={error} code={code} />
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="field" />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="field" />
          {isOwnerEmail && status && !status.adminClaimed && <p className="mt-1.5 text-sm font-semibold text-amber-700">✓ Owner email recognised — this will create the Super Admin account.</p>}
          {isOwnerEmail && status && status.adminClaimed && <p className="mt-1.5 text-sm font-semibold text-red-700">This admin email is already registered. Use Login instead.</p>}
        </div>
        <div>
          <PasswordField label="Password (at least 8 characters)" value={password} onChange={setPassword} autoComplete="new-password" minLength={8} />
          {strength && <p className={`mt-1.5 text-sm font-semibold ${password.length >= 8 ? "text-emerald-700" : "text-red-600"}`}>{strength}</p>}
        </div>
        <PasswordField label="Confirm password" value={confirm} onChange={setConfirm} autoComplete="new-password" minLength={8} />
        <button disabled={loading} className="btn-accent w-full !py-3.5 text-base">
          {loading ? "Creating account…" : isOwnerEmail && status && !status.adminClaimed ? "Create Super Admin account →" : "Create citizen account →"}
        </button>
        <p className="text-center text-sm text-slate-600">Already have an account? <Link href="/auth/login" className="font-bold text-navy-700 hover:underline">Login</Link></p>
      </form>
    </AuthShell>
  );
}

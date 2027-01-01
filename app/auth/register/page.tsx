"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell, DemoCitizenCard, ErrorBox, PasswordField, SuperAdminSetupCard, useAuthStatus } from "@/components/AuthShell";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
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
      const r = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password, phone }) });
      const d = await r.json();
      if (!r.ok) { setError(d.error || "Registration failed. Please try again."); setCode(d.code || ""); return; }
      router.push(d.user.role === "super_admin" ? "/admin" : "/dashboard");
      router.refresh();
    } catch { setError("Could not reach the server. Check your connection and try again."); }
    finally { setLoading(false); }
  }
  return (
    <AuthShell tab="register" title="Create a Citizen Account">
      <SuperAdminSetupCard />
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
          <label className="label" htmlFor="phone">Phone</label>
          <input id="phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91…" className="field" />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="field" />
          {isOwnerEmail && status && !status.adminClaimed && <p className="mt-1.5 text-sm font-semibold text-amber-700">✓ Owner email recognised — this will create the Super Admin account.</p>}
          {isOwnerEmail && status && status.adminClaimed && <p className="mt-1.5 text-sm font-semibold text-red-700">This admin email is already registered. Use Login instead.</p>}
        </div>
        <div>
          <PasswordField label={isOwnerEmail ? "Create Super Admin password (at least 10 characters)" : "Password (at least 8 characters)"} value={password} onChange={setPassword} autoComplete="new-password" minLength={isOwnerEmail ? 10 : 8} />
          {strength && <p className={`mt-1.5 text-sm font-semibold ${password.length >= 8 ? "text-emerald-700" : "text-red-600"}`}>{strength}</p>}
        </div>
        <PasswordField label="Confirm password" value={confirm} onChange={setConfirm} autoComplete="new-password" minLength={8} />
        <button disabled={loading} className={isOwnerEmail && status && !status.adminClaimed ? "btn-navy w-full !py-3 text-base" : "btn-primary w-full !py-3 text-base"}>
          {loading ? "Creating account…" : isOwnerEmail && status && !status.adminClaimed ? "Activate Super Admin account" : "Register as citizen"}
        </button>
      </form>
      <DemoCitizenCard />
    </AuthShell>
  );
}

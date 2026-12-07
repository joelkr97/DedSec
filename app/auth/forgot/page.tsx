"use client";
import { useState } from "react";
import Link from "next/link";

export default function ForgotPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState(1);

  async function requestCode(e: React.FormEvent) {
    e.preventDefault(); setError(""); setMsg("");
    const r = await fetch("/api/auth/forgot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    const d = await r.json();
    if (!r.ok) { setError(d.error || "Request failed."); return; }
    setMsg(d.demoCode ? `${d.message} Your recovery code is: ${d.demoCode}` : d.message || "Check your email for a reset link.");
    setStep(2);
  }
  async function reset(e: React.FormEvent) {
    e.preventDefault(); setError("");
    const r = await fetch("/api/auth/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, code, password }) });
    const d = await r.json();
    if (!r.ok) { setError(d.error || "Reset failed."); return; }
    setMsg("Password reset. You can now sign in with your new password.");
    setStep(3);
  }
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold">Reset your password</h1>
      {msg && <p className="bg-green-50 text-green-800 p-3 rounded text-sm mt-4">{msg}</p>}
      {error && <p className="bg-red-50 text-red-700 p-3 rounded text-sm mt-4">{error}</p>}
      {step === 1 && (
        <form onSubmit={requestCode} className="bg-white rounded-xl border p-6 mt-4 space-y-4">
          <div><label className="text-sm font-medium">Email</label><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" /></div>
          <button className="w-full bg-navy-800 text-white py-2 rounded">Send recovery code</button>
        </form>
      )}
      {step === 2 && (
        <form onSubmit={reset} className="bg-white rounded-xl border p-6 mt-4 space-y-4">
          <div><label className="text-sm font-medium">Recovery code</label><input required value={code} onChange={(e) => setCode(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" /></div>
          <div><label className="text-sm font-medium">New password (at least 8 characters)</label><input required type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" /></div>
          <button className="w-full bg-navy-800 text-white py-2 rounded">Reset password</button>
        </form>
      )}
      {step === 3 && <p className="mt-4"><Link href="/auth/login" className="text-sky-600">Go to sign in →</Link></p>}
    </div>
  );
}

"use client";
import { useState } from "react";
import Link from "next/link";
import { AuthShell, ErrorBox, PasswordField } from "@/components/AuthShell";

export default function ForgotPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [errCode, setErrCode] = useState("");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  async function requestCode(e: React.FormEvent) {
    e.preventDefault(); setError(""); setErrCode(""); setMsg(""); setLoading(true);
    try {
      const r = await fetch("/api/auth/forgot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const d = await r.json();
      if (!r.ok) { setError(d.error || "Request failed."); setErrCode(d.code || ""); return; }
      setMsg(d.demoCode ? `${d.message} Your recovery code is: ${d.demoCode}` : d.message || "Check your email for a reset link.");
      setStep(2);
    } catch { setError("Could not reach the server. Try again."); }
    finally { setLoading(false); }
  }
  async function reset(e: React.FormEvent) {
    e.preventDefault(); setError(""); setErrCode("");
    if (password !== confirm) { setError("Passwords do not match. Type the same new password in both boxes."); return; }
    setLoading(true);
    try {
      const r = await fetch("/api/auth/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, code, password }) });
      const d = await r.json();
      if (!r.ok) { setError(d.error || "Reset failed."); return; }
      setMsg("Password reset successfully. Now login with your new password.");
      setStep(3);
    } catch { setError("Could not reach the server. Try again."); }
    finally { setLoading(false); }
  }
  return (
    <AuthShell tab="forgot" title="Forgot your password?" subtitle="No problem. Enter your account email, get a recovery code, and set a new password. In demo mode the code is shown on this screen.">
      <div className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
        <span className={`rounded-full px-3 py-1.5 ${step >= 1 ? "bg-ink-800 text-white" : "bg-slate-100"}`}>1 · Email</span>
        <span aria-hidden>→</span>
        <span className={`rounded-full px-3 py-1.5 ${step >= 2 ? "bg-ink-800 text-white" : "bg-slate-100"}`}>2 · Code + new password</span>
        <span aria-hidden>→</span>
        <span className={`rounded-full px-3 py-1.5 ${step >= 3 ? "bg-emerald-600 text-white" : "bg-slate-100"}`}>3 · Login</span>
      </div>
      {msg && <p role="status" className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold leading-relaxed text-emerald-900">{msg}</p>}
      <ErrorBox error={error} code={errCode} />
      {step === 1 && (
        <form onSubmit={requestCode} className="mt-4 space-y-4">
          <div>
            <label className="label" htmlFor="email">Account email</label>
            <input id="email" required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="field" />
          </div>
          <button disabled={loading} className="btn-primary w-full !py-3.5">{loading ? "Sending…" : "Get recovery code →"}</button>
        </form>
      )}
      {step === 2 && (
        <form onSubmit={reset} className="mt-4 space-y-4">
          <div>
            <label className="label" htmlFor="code">Recovery code</label>
            <input id="code" required inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} placeholder="6-digit code" className="field font-mono tracking-widest" />
          </div>
          <PasswordField label="New password (at least 8 characters)" value={password} onChange={setPassword} autoComplete="new-password" minLength={8} />
          <PasswordField label="Confirm new password" value={confirm} onChange={setConfirm} autoComplete="new-password" minLength={8} />
          <button disabled={loading} className="btn-primary w-full !py-3.5">{loading ? "Resetting…" : "Reset password →"}</button>
          <button type="button" onClick={() => { setStep(1); setMsg(""); }} className="w-full text-sm font-bold text-navy-700 hover:underline">← Use a different email / get a new code</button>
        </form>
      )}
      {step === 3 && <Link href="/auth/login" className="btn-accent mt-4 w-full !py-3.5">Go to Login →</Link>}
      <p className="mt-5 text-center text-sm text-slate-600">Remembered it? <Link href="/auth/login" className="font-bold text-navy-700 hover:underline">Back to Login</Link></p>
    </AuthShell>
  );
}

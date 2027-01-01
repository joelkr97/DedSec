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
    <AuthShell tab="forgot" title="Reset Password">
      {msg && <p role="status" className="mb-4 rounded-[14px] border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm font-semibold leading-relaxed text-emerald-200">{msg}</p>}
      <ErrorBox error={error} code={errCode} />
      {step === 1 && (
        <form onSubmit={requestCode} className="mt-4 space-y-4">
          <div>
            <label className="label" htmlFor="email">Email *</label>
            <input id="email" required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
          </div>
          <button disabled={loading} className="btn-primary w-full">{loading ? "Sending…" : "Get recovery code →"}</button>
        </form>
      )}
      {step === 2 && (
        <form onSubmit={reset} className="mt-4 space-y-4">
          <div>
            <label className="label" htmlFor="code">Recovery code *</label>
            <input id="code" required inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} placeholder="XXXX-XXXX-XXXX" className="field font-mono tracking-widest" />
          </div>
          <PasswordField label="New password *" hint="At least 8 characters." value={password} onChange={setPassword} autoComplete="new-password" minLength={8} />
          <PasswordField label="Confirm new password *" value={confirm} onChange={setConfirm} autoComplete="new-password" minLength={8} />
          <button disabled={loading} className="btn-primary w-full">{loading ? "Resetting…" : "Reset password"}</button>
          <button type="button" onClick={() => { setStep(1); setMsg(""); }} className="w-full text-sm font-bold text-civic-blue hover:underline">← Use a different email / get a new code</button>
        </form>
      )}
      {step === 3 && <Link href="/auth/login" className="btn-accent mt-4 w-full">Go to Login →</Link>}
      <p className="mt-5 text-sm text-civic-dim">Remembered it? <Link href="/auth/login" className="font-bold text-civic-blue hover:underline">Back to Login</Link></p>
    </AuthShell>
  );
}

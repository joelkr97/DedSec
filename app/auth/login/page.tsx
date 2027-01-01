"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthShell, DemoCitizenCard, ErrorBox, PasswordField, SuperAdminSetupCard } from "@/components/AuthShell";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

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
    <AuthShell tab="login" title="Welcome Back" after={<><SuperAdminSetupCard /><DemoCitizenCard /></>}>
      <form onSubmit={submit} className="space-y-4">
        <ErrorBox error={error} code={code} />
        <div>
          <label className="label" htmlFor="email">Email *</label>
          <input id="email" required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
        </div>
        <PasswordField label="Password *" value={password} onChange={setPassword} autoComplete="current-password" />
        <button disabled={loading} className="btn-primary w-full">{loading ? "Signing in…" : "Login"}</button>
      </form>
    </AuthShell>
  );
}

"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";

export function useAuthStatus() {
  const [status, setStatus] = useState<{ adminClaimed: boolean; adminEmail: string; mode: string } | null>(null);
  useEffect(() => {
    fetch("/api/auth/status").then((r) => r.json()).then(setStatus).catch(() => {});
  }, []);
  return status;
}

export function PasswordField({ label, value, onChange, autoComplete, placeholder, minLength, hint }: {
  label: string; value: string; onChange: (v: string) => void;
  autoComplete?: string; placeholder?: string; minLength?: number; hint?: string;
}) {
  const [show, setShow] = useState(false);
  const id = label.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <input id={id} required type={show ? "text" : "password"} value={value} minLength={minLength}
          autoComplete={autoComplete} placeholder={placeholder || ""}
          onChange={(e) => onChange(e.target.value)} className="field pr-11" />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-civic-dim hover:text-white">
          {show ? <EyeOff size={17} aria-hidden /> : <Eye size={17} aria-hidden />}
        </button>
      </div>
      {hint && <p className="mt-1.5 text-sm text-civic-dim">{hint}</p>}
    </div>
  );
}

// One-time Super Admin setup, shown only until Joel claims it — as in the
// original. Registering with the owner email creates the Super Admin account.
export function SuperAdminSetupCard() {
  const status = useAuthStatus();
  const router = useRouter();
  const [name, setName] = useState("Joel K R");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  if (!status || status.adminClaimed) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const r = await fetch("/api/auth/register", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email: "joelkazhudadiyil@gmail.com", password, phone }),
      });
      const d = await r.json();
      if (!r.ok) { setError(d.error || "Setup failed. Please try again."); return; }
      router.push("/admin"); router.refresh();
    } catch { setError("Could not reach the server. Check your connection and try again."); }
    finally { setLoading(false); }
  }

  return (
    <form onSubmit={submit} className="card mt-4 border-2 !border-civic-yellow p-6">
      <p className="flex items-center gap-2 font-bold text-white">
        <ShieldCheck size={19} className="text-civic-yellow" aria-hidden /> Super Admin setup — site owner
      </p>
      <p className="mt-2 text-sm leading-relaxed text-civic-dim">
        This one-time setup is for <strong className="text-white">joelkazhudadiyil@gmail.com</strong>, the sole
        Super Admin. Create your password here — you will land directly in the Super Admin Dashboard.
        This card never appears again after setup.
      </p>
      <div className="mt-4 space-y-4">
        <ErrorBox error={error} />
        <div>
          <label className="label" htmlFor="admin-name">Full name *</label>
          <input id="admin-name" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="admin-phone">Phone</label>
          <input id="admin-phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 …" className="field" />
        </div>
        <PasswordField label="Create Super Admin password *" value={password} onChange={setPassword}
          autoComplete="new-password" minLength={10} hint="At least 10 characters." />
        <button disabled={loading} className="btn-navy w-full">
          {loading ? "Activating…" : "Activate Super Admin account"}
        </button>
      </div>
    </form>
  );
}

export function DemoCitizenCard() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function demo() {
    setLoading(true);
    const r = await fetch("/api/auth/demo", { method: "POST" });
    setLoading(false);
    if (r.ok) { router.push("/dashboard"); router.refresh(); }
  }
  return (
    <div className="card mt-4 border-dashed p-6">
      <p className="font-bold text-white">
        Demonstration account{" "}
        <span className="chip bg-civic-navy text-civic-yellow">DEMO</span>
      </p>
      <p className="mt-2 text-sm leading-relaxed text-civic-dim">
        Explore as a demo citizen with labelled DEMO complaints. Administrator and department
        accounts are never publicly accessible — they require real credentials issued by the
        Super Admin from the dashboard.
      </p>
      <button onClick={demo} disabled={loading} className="btn-ghost mt-4 w-full">
        {loading ? "Signing in…" : "Continue as Demo Citizen"}
      </button>
    </div>
  );
}

// Centred 576px column, heading outside the card, three separate tab buttons —
// matched to the original login screen in Joel's screenshots.
export function AuthShell({ tab, title, children, after }: {
  tab: "login" | "register" | "forgot"; title: string; subtitle?: string;
  children: React.ReactNode; after?: React.ReactNode;
}) {
  const tabs: Array<["login" | "register" | "forgot", string, string]> = [
    ["login", "Login", "/auth/login"],
    ["register", "Register", "/auth/register"],
    ["forgot", "Forgot password", "/auth/forgot"],
  ];
  return (
    <div className="mx-auto max-w-xl px-4 py-8 md:py-12">
      <h1 className="text-2xl font-extrabold tracking-tight text-white">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-civic-dim">
        Citizens register here. Administrator and department roles are assigned only by an administrator.
      </p>
      <div className="card mt-6 p-6">
        <div className="mb-5 flex gap-2" role="tablist" aria-label="Account">
          {tabs.map(([id, label, href]) => (
            <Link key={id} href={href} role="tab" aria-selected={tab === id}
              className={`flex-1 rounded-[10px] px-2 py-[0.55rem] text-center text-[0.88rem] font-semibold transition ${
                tab === id
                  ? "bg-[#071c2f] text-white"
                  : "border border-civic-border text-white hover:border-civic-blue"
              }`}>{label}</Link>
          ))}
        </div>
        {children}
      </div>
      {after}
    </div>
  );
}

export function ErrorBox({ error, code }: { error: string; code?: string }) {
  if (!error) return null;
  return (
    <div role="alert" className="rounded-[14px] border border-red-500/40 bg-red-500/10 p-4 text-sm leading-relaxed text-red-300">
      <p className="font-semibold">{error}</p>
      {code === "admin_setup_needed" && (
        <Link href="/auth/register" className="btn-navy mt-2 !px-4 !py-2">Go to Register — set up Admin →</Link>
      )}
      {code === "no_account" && (
        <Link href="/auth/register" className="btn-navy mt-2 !px-4 !py-2">Create an account →</Link>
      )}
      {(code === "wrong_password" || code === "already_exists") && (
        <span className="mt-2 flex flex-wrap gap-2">
          <Link href="/auth/forgot" className="btn-navy !px-4 !py-2">Forgot password →</Link>
          {code === "already_exists" && <Link href="/auth/login" className="btn-ghost !px-4 !py-2">Go to Login →</Link>}
        </span>
      )}
    </div>
  );
}

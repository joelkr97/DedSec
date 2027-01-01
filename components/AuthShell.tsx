"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function useAuthStatus() {
  const [status, setStatus] = useState<{ adminClaimed: boolean; adminEmail: string; mode: string } | null>(null);
  useEffect(() => {
    fetch("/api/auth/status").then((r) => r.json()).then(setStatus).catch(() => {});
  }, []);
  return status;
}

export function PasswordField({ label, value, onChange, autoComplete, placeholder, minLength }: {
  label: string; value: string; onChange: (v: string) => void;
  autoComplete?: string; placeholder?: string; minLength?: number;
}) {
  const [show, setShow] = useState(false);
  const id = label.replace(/\s+/g, "-").toLowerCase();
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <input id={id} required type={show ? "text" : "password"} value={value} minLength={minLength}
          autoComplete={autoComplete} placeholder={placeholder || "••••••••"}
          onChange={(e) => onChange(e.target.value)} className="field pr-20" />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-civic-alt px-3 py-1.5 text-xs font-bold text-civic-navy hover:bg-civic-border">
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}

export function SuperAdminSetupCard() {
  const status = useAuthStatus();
  if (!status || status.adminClaimed) return null;
  return (
    <div className="mb-5 rounded-[14px] border-2 border-civic-yellow bg-[#fff8e1] p-5 text-sm leading-relaxed text-civic-text">
      <p className="text-base font-extrabold text-civic-navy">Super Admin setup — site owner</p>
      <p className="mt-1">Joel, this one-time setup is still open. On the <Link href="/auth/register" className="font-bold text-civic-blue underline">Register</Link> tab, use name <strong>Joel K R</strong> and email <strong>joelkazhudadiyil@gmail.com</strong>, create a Super Admin password (at least 10 characters) — you will land directly in the Admin Dashboard. This card never appears again after setup.</p>
    </div>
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
    <div className="mt-5 rounded-[14px] border border-dashed border-civic-border bg-civic-alt/60 p-5 text-center">
      <p className="text-sm font-bold text-civic-navy">Demonstration account <span className="chip bg-civic-navy text-civic-yellow">DEMO</span></p>
      <p className="mt-1 text-sm text-civic-dim">Explore as a citizen without registering. Administrator and staff accounts are never public demo accounts.</p>
      <button onClick={demo} disabled={loading} className="btn-ghost mt-3">{loading ? "Signing in…" : "Continue as Demo Citizen"}</button>
    </div>
  );
}

export function AuthShell({ tab, title, children }: {
  tab: "login" | "register" | "forgot"; title: string; subtitle?: string; children: React.ReactNode;
}) {
  const tabs: Array<["login" | "register" | "forgot", string, string]> = [
    ["login", "Login", "/auth/login"],
    ["register", "Register", "/auth/register"],
    ["forgot", "Forgot password", "/auth/forgot"],
  ];
  return (
    <div className="mx-auto max-w-xl px-4 py-8 md:py-12">
      <div className="card p-6 sm:p-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-civic-text">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-civic-dim">Citizens register here. Administrator and department roles are assigned only by an administrator.</p>
        <div className="mt-6 grid grid-cols-3 rounded-[10px] bg-civic-alt p-1 text-center text-sm font-bold" role="tablist" aria-label="Account">
          {tabs.map(([id, label, href]) => (
            <Link key={id} href={href} role="tab" aria-selected={tab === id}
              className={`rounded-[8px] py-2.5 ${tab === id ? "bg-civic-navy text-white shadow" : "text-civic-dim hover:text-civic-navy"}`}>{label}</Link>
          ))}
        </div>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}

export function ErrorBox({ error, code }: { error: string; code?: string }) {
  if (!error) return null;
  return (
    <div role="alert" className="rounded-[14px] border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-800">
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

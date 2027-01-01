"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export function useAuthStatus() {
  const [status, setStatus] = useState<{ adminClaimed: boolean; adminEmail: string; mode: string } | null>(null);
  useEffect(() => {
    fetch("/api/auth/status").then((r) => r.json()).then(setStatus).catch(() => {});
  }, []);
  return status;
}

export function PasswordField({
  label, value, onChange, autoComplete, placeholder, minLength,
}: {
  label: string; value: string; onChange: (v: string) => void;
  autoComplete?: string; placeholder?: string; minLength?: number;
}) {
  const [show, setShow] = useState(false);
  const id = label.replace(/\s+/g, "-").toLowerCase();
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <input
          id={id} required type={show ? "text" : "password"} value={value} minLength={minLength}
          autoComplete={autoComplete} placeholder={placeholder || "••••••••"}
          onChange={(e) => onChange(e.target.value)} className="field pr-20"
        />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-ink-800 hover:bg-slate-200">
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}

export function AuthShell({ tab, title, subtitle, children }: {
  tab: "login" | "register" | "forgot"; title: string; subtitle: string; children: React.ReactNode;
}) {
  const status = useAuthStatus();
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 md:py-14">
      <div className="grid overflow-hidden rounded-3xl border border-ink-900/10 bg-white shadow-lift md:grid-cols-[1fr_1.15fr]">
        <aside className="relative bg-ink-900 p-8 text-white md:p-10">
          <p className="eyebrow !text-accent-400">CivicTrack</p>
          <h2 className="mt-3 font-display text-3xl font-bold leading-tight md:text-4xl">Your city.<br />Your voice.<br /><span className="text-accent-400">A better tomorrow.</span></h2>
          <ul className="mt-8 space-y-4 text-sm leading-relaxed text-emerald-50/90">
            <li className="flex gap-3"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent-500 text-xs font-bold text-ink-900">1</span>Report an issue with a photo and location.</li>
            <li className="flex gap-3"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent-500 text-xs font-bold text-ink-900">2</span>Get a tracking ID and follow every status change.</li>
            <li className="flex gap-3"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent-500 text-xs font-bold text-ink-900">3</span>Departments act, and you are notified when it is resolved.</li>
          </ul>
          <div className="mt-10 rounded-2xl bg-white/10 p-4 text-sm">
            <p className="font-bold text-accent-400">Admin access</p>
            {status === null ? (
              <p className="mt-1 text-emerald-50/85">Checking admin setup status…</p>
            ) : status.adminClaimed ? (
              <p className="mt-1 text-emerald-50/85">The Super Admin account already exists. The admin signs in on the <strong className="text-white">Login</strong> tab with email + password. Forgot it? Use <strong className="text-white">Forgot password</strong>.</p>
            ) : (
              <p className="mt-1 text-emerald-50/85">First-time setup is open. The owner registers once on the <strong className="text-white">Register</strong> tab with the admin email, chooses a password, and lands directly in the Admin Dashboard.</p>
            )}
          </div>
          <p className="mt-6 text-xs text-emerald-50/60">Group 4 · Faculty Guide: Mrs. Nithyashree R. · Demo records are labelled DEMO.</p>
        </aside>
        <section className="p-6 sm:p-8 md:p-10">
          <div className="grid grid-cols-3 rounded-full bg-slate-100 p-1 text-center text-sm font-bold" role="tablist" aria-label="Account">
            <Link href="/auth/login" role="tab" aria-selected={tab === "login"} className={`rounded-full py-2.5 ${tab === "login" ? "bg-ink-800 text-white shadow" : "text-slate-600 hover:text-ink-900"}`}>Login</Link>
            <Link href="/auth/register" role="tab" aria-selected={tab === "register"} className={`rounded-full py-2.5 ${tab === "register" ? "bg-ink-800 text-white shadow" : "text-slate-600 hover:text-ink-900"}`}>Register</Link>
            <Link href="/auth/forgot" role="tab" aria-selected={tab === "forgot"} className={`rounded-full py-2.5 ${tab === "forgot" ? "bg-ink-800 text-white shadow" : "text-slate-600 hover:text-ink-900"}`}>Forgot</Link>
          </div>
          <h1 className="mt-7 text-3xl font-extrabold tracking-tight text-ink-900">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </section>
      </div>
    </div>
  );
}

export function ErrorBox({ error, code }: { error: string; code?: string }) {
  if (!error) return null;
  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-800">
      <p className="font-semibold">{error}</p>
      {code === "admin_setup_needed" && (
        <Link href="/auth/register" className="mt-2 inline-block rounded-full bg-ink-800 px-4 py-2 font-bold text-white">Go to Register — set up Admin →</Link>
      )}
      {code === "no_account" && (
        <Link href="/auth/register" className="mt-2 inline-block rounded-full bg-ink-800 px-4 py-2 font-bold text-white">Create an account →</Link>
      )}
      {(code === "wrong_password" || code === "already_exists") && (
        <span className="mt-2 flex flex-wrap gap-2">
          <Link href="/auth/forgot" className="inline-block rounded-full bg-ink-800 px-4 py-2 font-bold text-white">Forgot password →</Link>
          {code === "already_exists" && <Link href="/auth/login" className="inline-block rounded-full border border-ink-800 px-4 py-2 font-bold text-ink-900">Go to Login →</Link>}
        </span>
      )}
    </div>
  );
}

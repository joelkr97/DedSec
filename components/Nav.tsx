"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
type Me = { id: string; name: string; email: string; role: string; department?: string } | null;
export default function Nav() {
  const [me, setMe] = useState<Me>(null);
  const [mode, setMode] = useState("demo");
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    setOpen(false);
    fetch("/api/auth/me").then((r) => r.json()).then((d) => { setMe(d.user || null); setMode(d.mode || "demo"); }).catch(() => {});
  }, [pathname]);
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setMe(null); router.push("/"); router.refresh();
  }
  const linkCls = (href: string) => `rounded-full px-3.5 py-2 text-sm font-medium transition hover:bg-white/10 ${pathname === href ? "bg-white/15 text-white" : "text-emerald-50/85"}`;
  const links = (
    <>
      <Link href="/issues" className={linkCls("/issues")}>Public Issues</Link>
      <Link href="/track" className={linkCls("/track")}>Track</Link>
      <Link href="/about" className={linkCls("/about")}>About</Link>
      <Link href="/contact" className={linkCls("/contact")}>Contact</Link>
      {me && <Link href="/dashboard" className={linkCls("/dashboard")}>My Dashboard</Link>}
      {me && (me.role === "admin" || me.role === "super_admin") && (
        <Link href="/admin" className="rounded-full bg-accent-500 px-3.5 py-2 text-sm font-bold text-ink-900 hover:bg-accent-400">Admin Dashboard</Link>
      )}
      {me && me.role === "department_staff" && <Link href="/department" className={linkCls("/department")}>Department</Link>}
      {me && <Link href="/notifications" className={linkCls("/notifications")}>Notifications</Link>}
    </>
  );
  return (
    <header className="sticky top-0 z-50 bg-ink-900 text-white shadow-lift">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5" aria-label="CivicTrack home">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-500 font-display text-xl font-bold text-ink-900">C</span>
          <span className="leading-none">
            <span className="block text-xl font-extrabold tracking-tight">Civic<span className="text-accent-400">Track</span></span>
            <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-100/70">Your city · Your voice</span>
          </span>
        </Link>
        <span className={`hidden rounded-full px-2.5 py-1 text-[11px] font-bold sm:inline-block ${mode === "supabase" ? "bg-emerald-500 text-white" : "bg-white/10 text-amber-200"}`}>
          {mode === "supabase" ? "Live database" : "Demo data"}
        </span>
        <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Main">
          {links}
          {me ? (
            <>
              <span className="ml-2 hidden text-right leading-tight xl:block">
                <span className="block text-sm font-semibold">{me.name}</span>
                <span className="block text-[11px] uppercase tracking-wide text-accent-400">{me.role.replace("_", " ")}</span>
              </span>
              <Link href="/report" className="ml-2 rounded-full bg-accent-500 px-4 py-2 text-sm font-bold text-ink-900 hover:bg-accent-400">Report Issue</Link>
              <button onClick={logout} className="rounded-full border border-white/25 px-4 py-2 text-sm font-semibold hover:bg-white/10">Logout</button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="ml-2 rounded-full border border-white/30 px-5 py-2 text-sm font-bold hover:bg-white/10">Login</Link>
              <Link href="/auth/register" className="rounded-full bg-accent-500 px-5 py-2 text-sm font-bold text-ink-900 hover:bg-accent-400">Register</Link>
            </>
          )}
        </nav>
        <button className="ml-auto rounded-lg border border-white/25 px-3 py-2 text-sm font-bold lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
          {open ? "Close ✕" : "Menu ☰"}
        </button>
      </div>
      {open && (
        <nav className="border-t border-white/10 px-4 pb-5 pt-3 lg:hidden" aria-label="Mobile">
          <div className="flex flex-col items-stretch gap-1 [&>a]:px-3 [&>a]:py-2.5">
            {links}
            {me ? (
              <>
                <p className="px-3 pt-2 text-sm text-emerald-50/80">Signed in as <strong className="text-white">{me.name}</strong> ({me.role.replace("_", " ")})</p>
                <Link href="/report" className="rounded-full bg-accent-500 px-4 py-2.5 text-center font-bold text-ink-900">Report an Issue</Link>
                <button onClick={logout} className="rounded-full border border-white/25 px-4 py-2.5 font-semibold">Logout</button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link href="/auth/login" className="rounded-full border border-white/30 px-4 py-2.5 text-center font-bold">Login</Link>
                <Link href="/auth/register" className="rounded-full bg-accent-500 px-4 py-2.5 text-center font-bold text-ink-900">Register</Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

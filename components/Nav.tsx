"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

type Me = { id: string; name: string; email: string; role: string; department?: string } | null;

export default function Nav() {
  const [me, setMe] = useState<Me>(null);
  const [mode, setMode] = useState("demo");
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => { setMe(d.user || null); setMode(d.mode || "demo"); }).catch(() => {});
  }, [pathname]);
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setMe(null); router.push("/"); router.refresh();
  }
  return (
    <header className="bg-navy-900 text-white sticky top-0 z-50 shadow">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4 flex-wrap">
        <Link href="/" className="font-bold text-xl tracking-tight">Civic<span className="text-sky-400">Track</span></Link>
        <span className={`text-xs px-2 py-0.5 rounded-full ${mode === "supabase" ? "bg-green-600" : "bg-amber-500 text-navy-900"}`}>
          {mode === "supabase" ? "Supabase connected" : "Demo mode — no Supabase keys set"}
        </span>
        <nav className="flex gap-4 text-sm ml-auto flex-wrap items-center">
          <Link href="/issues">Public Issues</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          {me && <Link href="/dashboard">Dashboard</Link>}
          {me && <Link href="/report">Report an Issue</Link>}
          {me && (me.role === "admin" || me.role === "super_admin") && <Link href="/admin" className="font-semibold text-sky-300">Admin</Link>}
          {me && me.role === "department_staff" && <Link href="/department">Department</Link>}
          {me && <Link href="/notifications">Notifications</Link>}
          {me ? (
            <>
              <span className="text-slate-300 text-xs">{me.name} ({me.role.replace("_", " ")})</span>
              <button onClick={logout} className="bg-white/10 hover:bg-white/20 px-3 py-1 rounded">Logout</button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="bg-white/10 hover:bg-white/20 px-3 py-1 rounded">Login</Link>
              <Link href="/auth/register" className="bg-sky-500 hover:bg-sky-600 px-3 py-1 rounded">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

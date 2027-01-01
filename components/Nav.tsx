"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bell, ClipboardList, Home, LogOut, Menu, PlusCircle, Search, User, X } from "lucide-react";
import { LogoTile } from "./Icons";

type Me = { id: string; name: string; email: string; role: string; department?: string } | null;

// Sticky navy header matched to the original: yellow logo tile, centre nav,
// Track outline -> yellow Report -> plain Login -> blue Register.
export default function Nav() {
  const [me, setMe] = useState<Me>(null);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    setOpen(false);
    fetch("/api/auth/me").then((r) => r.json()).then((d) => {
      setMe(d.user || null);
      if (d.user) fetch("/api/notifications").then((r) => r.json()).then((n) => setUnread(n.unread || 0)).catch(() => {});
    }).catch(() => {});
  }, [pathname]);
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setMe(null); router.push("/"); router.refresh();
  }
  const dashHref = me && (me.role === "admin" || me.role === "super_admin") ? "/admin" : me && me.role === "department_staff" ? "/department" : "/dashboard";
  const dashLabel = me?.role === "super_admin" ? "Super Admin" : me?.role === "admin" ? "Admin" : me?.role === "department_staff" ? "Department" : "Dashboard";
  const linkCls = (href: string) => `rounded-lg px-3 py-2 text-sm font-semibold transition hover:bg-white/10 ${pathname === href ? "bg-white/15 text-white" : "text-[#d7e3f0]"}`;
  const bottom = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/issues", icon: ClipboardList, label: "Issues" },
    { href: "/report", icon: PlusCircle, label: "Report" },
    { href: "/track", icon: Search, label: "Track" },
    me ? { href: dashHref, icon: User, label: "Dashboard" } : { href: "/auth/login", icon: User, label: "Sign in" },
  ];
  return (
    <>
      <header className="sticky top-0 z-50 bg-civic-header text-white">
        <div className="mx-auto flex max-w-[1376px] items-center gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2.5" aria-label="CivicTrack home">
            <LogoTile size={38} />
            <span className="leading-none">
              <span className="block text-lg font-extrabold tracking-tight">Civic<span className="text-civic-yellow">Track</span></span>
              <span className="mt-0.5 block text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[#b9cadd]">Public Grievance System</span>
            </span>
          </Link>
          <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Main">
            <Link href="/" className={linkCls("/")}>Home</Link>
            <Link href="/issues" className={linkCls("/issues")}>Public Issues</Link>
            <Link href="/#how-it-works" className={linkCls("/#how-it-works")}>How It Works</Link>
            <Link href="/about" className={linkCls("/about")}>About</Link>
            <Link href="/contact" className={linkCls("/contact")}>Contact</Link>
          </nav>
          <div className="ml-auto hidden items-center gap-2 lg:flex">
            <Link href="/track" className="inline-flex items-center gap-1.5 rounded-[10px] border border-white/33 px-4 py-2 text-sm font-semibold hover:bg-white/10">
              <Search size={16} aria-hidden /> Track
            </Link>
            <Link href="/report" className="rounded-[10px] bg-civic-yellow px-4 py-2 text-sm font-bold text-civic-navy hover:brightness-95">+ Report an Issue</Link>
            {me ? (
              <>
                <Link href="/notifications" className="relative rounded-[10px] px-2.5 py-2 hover:bg-white/10" aria-label="Notifications">
                  <Bell size={18} aria-hidden />
                  {unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-civic-red px-1 text-[10px] font-bold">{unread}</span>}
                </Link>
                <Link href={dashHref} className="rounded-[10px] bg-[#1e6edf] px-4 py-2 text-sm font-bold hover:bg-[#1a5fc4]">{dashLabel}</Link>
                <button onClick={logout} className="rounded-[10px] px-2.5 py-2 hover:bg-white/10" aria-label="Sign out" title={`Sign out (${me.name})`}>
                  <LogOut size={18} aria-hidden />
                </button>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="rounded-[10px] px-3 py-2 text-sm font-semibold text-white hover:bg-white/10">Login</Link>
                <Link href="/auth/register" className="rounded-[10px] bg-[#1e6edf] px-4 py-2 text-sm font-bold hover:bg-[#1a5fc4]">Register</Link>
              </>
            )}
          </div>
          <div className="ml-auto flex items-center gap-2 lg:hidden">
            {!me && <Link href="/auth/register" className="rounded-[10px] bg-[#1e6edf] px-4 py-2 text-sm font-bold">Register</Link>}
            <button className="grid h-10 w-10 place-items-center rounded-[10px] bg-white/10" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
              {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
            </button>
          </div>
        </div>
        {open && (
          <nav className="border-t border-white/10 px-4 pb-5 pt-3 lg:hidden" aria-label="Mobile menu">
            <div className="flex flex-col gap-1">
              <Link href="/" className={linkCls("/")}>Home</Link>
              <Link href="/issues" className={linkCls("/issues")}>Public Issues</Link>
              <Link href="/#how-it-works" className={linkCls("/#how-it-works")}>How It Works</Link>
              <Link href="/about" className={linkCls("/about")}>About</Link>
              <Link href="/contact" className={linkCls("/contact")}>Contact</Link>
              <Link href="/track" className={linkCls("/track")}>Track a Complaint</Link>
              {me ? (
                <>
                  <Link href={dashHref} className={linkCls(dashHref)}>{dashLabel} Dashboard</Link>
                  <Link href="/notifications" className={linkCls("/notifications")}>Notifications{unread > 0 ? ` (${unread})` : ""}</Link>
                  <p className="px-3 pt-2 text-sm text-[#b9cadd]">Signed in as <strong className="text-white">{me.name}</strong> ({me.role.replace("_", " ")})</p>
                  <button onClick={logout} className="mt-1 rounded-[10px] border border-white/25 px-4 py-2.5 font-semibold">Sign out</button>
                </>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Link href="/auth/login" className="rounded-[10px] border border-white/30 px-4 py-2.5 text-center font-bold">Login</Link>
                  <Link href="/auth/register" className="rounded-[10px] bg-[#1e6edf] px-4 py-2.5 text-center font-bold">Register</Link>
                </div>
              )}
            </div>
          </nav>
        )}
      </header>
      {/* Mobile bottom bar, as in the original */}
      <nav className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 bg-civic-header text-center text-[11px] font-semibold text-[#b9cadd] md:hidden" aria-label="Mobile">
        {bottom.map(({ href, icon: Icon, label }) => (
          <Link key={label} href={href} className={`flex flex-col items-center gap-0.5 py-2.5 ${pathname === href ? "text-civic-yellow" : ""}`}>
            <Icon size={18} aria-hidden />{label}
          </Link>
        ))}
      </nav>
      <div className="h-14 md:hidden" aria-hidden />
    </>
  );
}

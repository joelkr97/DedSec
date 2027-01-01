import Link from "next/link";
import { getStore, stats } from "@/lib/store";
import { CATEGORIES } from "@/lib/types";
import ComplaintCard from "@/components/ComplaintCard";
import { supabaseMode } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default function Home() {
  const s = getStore();
  const st = stats();
  const recent = [...s.complaints].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6);
  const urgent = s.complaints.filter((c) => c.priority === "Urgent" && c.status !== "Resolved").slice(0, 3);
  const mode = supabaseMode();
  return (
    <div>
      <section className="bg-ink-900 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:py-20 lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow !text-accent-400">Public Grievance &amp; Civic Issue Reporting</p>
            <h1 className="mt-4 font-display text-5xl font-bold leading-[1.05] md:text-6xl">
              Your city.<br />Your voice.<br /><span className="text-accent-400">A better tomorrow.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-emerald-50/85">
              Pothole, broken streetlight, garbage, drainage, water — report it in a minute, get a tracking ID, and watch it move from <strong className="text-white">Submitted</strong> to <strong className="text-white">Resolved</strong> in public.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/report" className="btn-accent !px-7 !py-3.5 text-base">Report an Issue →</Link>
              <Link href="/issues" className="inline-flex items-center rounded-full border border-white/30 px-7 py-3.5 font-semibold hover:bg-white/10">Explore Public Issues</Link>
              <Link href="/track" className="inline-flex items-center rounded-full px-4 py-3.5 font-semibold text-accent-400 hover:underline">Track by ID</Link>
            </div>
            <p className="mt-6 text-xs leading-relaxed text-emerald-50/60">
              {mode === "supabase"
                ? "Connected to Supabase — live database."
                : "Presentation demo mode: seeded records are clearly labelled DEMO. Add Supabase keys (see README) for a live database."}
            </p>
          </div>
          <div className="rounded-3xl bg-white p-6 text-ink-900 shadow-lift md:p-7" aria-label="Live complaint statistics">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Live city pulse</p>
              <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-700"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> LIVE</span>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-4">
              {[["Total complaints", st.total], ["Resolved", st.resolved], ["In progress", st.inProgress], ["Resolution rate", `${st.resolutionRate}%`]].map(([label, value]) => (
                <div key={label as string} className="rounded-2xl bg-paper p-4">
                  <p className="font-display text-4xl font-bold">{value}</p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
                </div>
              ))}
            </div>
            <div className="mt-5">
              <div className="flex justify-between text-xs font-semibold text-slate-500"><span>Resolved share</span><span>{st.resolutionRate}%</span></div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-navy-600" style={{ width: `${st.resolutionRate}%` }} />
              </div>
            </div>
            {urgent.length > 0 && (
              <div className="mt-6 border-t border-dashed border-slate-200 pt-4">
                <p className="text-xs font-bold uppercase tracking-wide text-red-600">Needs attention now</p>
                <ul className="mt-2 space-y-2">
                  {urgent.map((c) => (
                    <li key={c.id}>
                      <Link href={`/track/${c.id}`} className="group flex items-baseline justify-between gap-3 text-sm">
                        <span className="font-semibold group-hover:text-navy-700 group-hover:underline">{c.title}</span>
                        <span className="shrink-0 font-mono text-xs text-slate-400">{c.id}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink-900">From complaint to fix, in the open</h2>
        <ol className="relative mt-8 grid gap-6 md:grid-cols-4">
          {[
            ["Report", "Describe the issue, add a photo and pin the location on the map."],
            ["Verify & assign", "The admin team verifies it and assigns the right department."],
            ["Department acts", "Staff update the status and add remarks as work progresses."],
            ["Resolved & notified", "You get notified, see the proof, and can reopen if it is not fixed."],
          ].map(([title, text], i) => (
            <li key={title} className="relative rounded-2xl border border-ink-900/10 bg-white p-5 shadow-card">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-ink-800 font-display text-lg font-bold text-accent-400">{i + 1}</span>
              <h3 className="mt-4 font-bold text-ink-900">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{text}</p>
              {i < 3 && <span className="absolute -right-4 top-8 hidden text-xl text-slate-300 md:block" aria-hidden>→</span>}
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-4">
        <p className="eyebrow">Categories</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink-900">What can you report?</h2>
        <div className="mt-6 flex flex-wrap gap-2.5">
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/issues?category=${encodeURIComponent(c)}`} className="rounded-full border border-ink-900/15 bg-white px-4 py-2.5 text-sm font-semibold shadow-card transition hover:border-navy-600 hover:text-navy-700">
              {c} <span className="ml-1 rounded-full bg-paper px-2 py-0.5 text-xs font-bold text-slate-500">{st.byCategory.find((x) => x.category === c)?.count || 0}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Public record</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink-900">Recent public complaints</h2>
            <p className="mt-1 text-sm text-slate-500">Demo records are labelled DEMO. Reporter contact details are never shown publicly.</p>
          </div>
          <Link href="/issues" className="btn-ghost">View all issues →</Link>
        </div>
        <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{recent.map((c) => <ComplaintCard key={c.id} c={c} />)}</div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-6">
        <div className="grid gap-6 rounded-3xl bg-ink-800 p-8 text-white md:grid-cols-[1.3fr_1fr] md:p-10">
          <div>
            <p className="eyebrow !text-accent-400">Why CivicTrack</p>
            <h2 className="mt-2 font-display text-3xl font-bold leading-tight">No complaint disappears into a file. Every ID has a public timeline.</h2>
            <p className="mt-3 leading-relaxed text-emerald-50/85">Citizens see exactly where their issue stands. Administrators see where work is stuck, by category, department and status — with analytics, notifications and a full audit log.</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-5 text-sm leading-relaxed">
            <p className="font-bold text-accent-400">Project Group 4</p>
            <p className="mt-2">Kishore MM · Jithesh Kumar · Joel K R · Jeevith AS · Ganesh Raj</p>
            <p className="mt-1">Faculty Guide: <strong className="text-white">Mrs. Nithyashree R.</strong></p>
            <p className="mt-1 text-emerald-50/70">Malnad College of Engineering, Hassan</p>
            <Link href="/about" className="mt-4 inline-block font-bold text-accent-400 hover:underline">About the project →</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

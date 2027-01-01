import Link from "next/link";
import { Building2, CheckCircle2, ClipboardList, Eye, MapPin, ShieldCheck } from "lucide-react";
import { getStore, stats } from "@/lib/store";
import { CATEGORIES, CATEGORY_META } from "@/lib/types";
import ComplaintCard from "@/components/ComplaintCard";
import { CategoryIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";

// Home matched section-by-section to the original in-app CivicTrack
// (the version in the PPT/report screenshots).
export default function Home() {
  const s = getStore();
  const st = stats();
  const recent = [...s.complaints].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6);
  const statCards: Array<[string, string]> = [
    [`${st.total}`, "Complaints filed"],
    [`${st.resolved}`, "Resolved"],
    [`${st.resolutionRate}%`, "Resolution rate"],
    [`${st.avgResolutionDays} days`, "Avg. resolution time"],
    [`${st.areasCovered}`, "Areas covered"],
    [`${st.departments}`, "Departments"],
  ];
  const steps = [
    { icon: ClipboardList, title: "Report the issue", text: "Describe the problem, add photographs, and pin the location with GPS or on the map." },
    { icon: ShieldCheck, title: "Verification & assignment", text: "Administrators verify the complaint and assign it to the right department." },
    { icon: Building2, title: "Department action", text: "Department staff accept the work, add remarks, and upload before/after evidence." },
    { icon: CheckCircle2, title: "Track to resolution", text: "Follow the tracking timeline and get notifications at every status change." },
  ];
  return (
    <div className="mx-auto max-w-[1376px] px-4 py-6 sm:py-8">
      {/* Hero: navy text left, aerial city photograph right, hard seam */}
      <section className="grid overflow-hidden rounded-3xl bg-civic-navy text-white lg:grid-cols-2">
        <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
          <span className="chip w-fit bg-civic-yellow text-[0.68rem] text-civic-navy">PUBLIC GRIEVANCE &amp; CIVIC ISSUE REPORTING</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight lg:text-5xl">
            Your City. Your Voice. <span className="text-civic-yellow">A Better Tomorrow.</span>
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-[#c3d4e6]">
            Report civic issues, track their progress and help build cleaner, safer and better communities.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/report" className="btn-accent !px-6 !py-[0.85rem] text-base">+ Report an Issue</Link>
            <Link href="/issues" className="inline-flex items-center gap-2 rounded-[10px] border border-white/40 px-6 py-[0.85rem] text-base font-semibold hover:bg-white/10">
              <Eye size={18} aria-hidden /> Explore Reported Issues
            </Link>
          </div>
          <p className="mt-5 text-sm text-[#93a9c0]">Potholes · Streetlights · Garbage · Drainage · Water supply · Traffic safety</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/hero-city.jpg" alt="Aerial view of a dense Indian city neighbourhood" className="h-full min-h-[260px] w-full object-cover" />
      </section>

      {/* Live stats */}
      <section className="mt-5" aria-label="Live statistics">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {statCards.map(([value, label]) => (
            <div key={label} className="card p-4 text-center">
              <p className="text-2xl font-extrabold tabular-nums text-[#16324d] lg:text-3xl">{value}</p>
              <p className="mt-1 text-[0.7rem] font-bold uppercase tracking-wide text-civic-dim">{label}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-civic-dim">Live counts computed from the complaint database, including labelled demonstration records.</p>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-extrabold tracking-tight text-civic-text">How It Works</h2>
        <p className="mt-1 text-sm text-civic-dim">From a photograph on your street to a verified resolution — with complete transparency.</p>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="card relative p-5">
              <span className="absolute right-5 top-4 text-3xl font-extrabold text-[#1e3a52]" aria-hidden>{i + 1}</span>
              <span className="grid h-[46px] w-[46px] place-items-center rounded-xl bg-civic-navy text-[#9db2c8]" aria-hidden>
                <Icon size={24} />
              </span>
              <h3 className="mt-3 font-bold text-civic-text">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-civic-dim">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Categories */}
      <section className="mt-14">
        <h2 className="text-2xl font-extrabold tracking-tight text-civic-text">Issue Categories</h2>
        <p className="mt-1 text-sm text-civic-dim">Choose a category to see live complaints, or start a report in that category.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c) => {
            const meta = CATEGORY_META[c];
            const count = st.byCategory.find((x) => x.category === c)?.count || 0;
            return (
              <div key={c} className="card flex flex-col p-5">
                <span className="grid h-[46px] w-[46px] place-items-center rounded-xl" style={{ background: `${meta.color}1a` }} aria-hidden>
                  <CategoryIcon name={meta.icon} size={24} color={meta.color} />
                </span>
                <h3 className="mt-3 font-bold text-civic-text">{c}</h3>
                <p className="mt-1 flex-1 text-sm leading-relaxed text-civic-dim">{meta.description}</p>
                <p className="mt-3 text-xs font-bold" style={{ color: meta.color }}>{count} {count === 1 ? "complaint" : "complaints"} filed</p>
                <div className="mt-3 flex gap-2">
                  <Link href={`/issues?category=${encodeURIComponent(c)}`} className="btn-ghost flex-1 !px-[0.6rem] !py-[0.45rem] text-[0.85rem]">View issues</Link>
                  <Link href={`/report?category=${encodeURIComponent(c)}`} className="btn-primary flex-1 !px-[0.6rem] !py-[0.45rem] text-[0.85rem]">Report</Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent */}
      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-civic-text">Recent Public Complaints</h2>
            <p className="mt-1 text-sm text-civic-dim">Demo records are labelled DEMO.</p>
          </div>
          <Link href="/issues" className="btn-ghost !px-4 !py-2 text-sm">View all issues</Link>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{recent.map((c) => <ComplaintCard key={c.id} c={c} />)}</div>
      </section>

      {/* Why + impact */}
      <section className="mt-14 grid gap-5 lg:grid-cols-2">
        <div className="card p-6 sm:p-8">
          <h2 className="text-2xl font-extrabold tracking-tight text-civic-text">Why CivicTrack?</h2>
          <ul className="mt-5 space-y-3.5">
            {[
              ["Transparent tracking", "Every complaint gets a unique ID and a public status timeline."],
              ["Evidence-based", "Photographs before and after, with GPS location on the map."],
              ["Right department, first time", "AI category suggestion routes the issue to the correct department."],
              ["Measured performance", "Resolution rates and department performance, computed live."],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-3">
                <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-civic-green" aria-hidden />
                <span><strong className="text-civic-text">{t}.</strong> <span className="text-civic-dim">{d}</span></span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-civic-navy p-6 text-white sm:p-8">
          <h2 className="text-2xl font-extrabold tracking-tight">Public impact so far</h2>
          <div className="mt-6 grid grid-cols-3 gap-4 text-center">
            <div><p className="text-3xl font-extrabold">{st.resolved}</p><p className="mt-1 text-xs font-bold uppercase tracking-wide text-[#93a9c0]">Issues resolved</p></div>
            <div><p className="text-3xl font-extrabold">{st.beingAddressed}</p><p className="mt-1 text-xs font-bold uppercase tracking-wide text-[#93a9c0]">Being addressed</p></div>
            <div><p className="text-3xl font-extrabold text-civic-yellow">{st.resolutionRate}%</p><p className="mt-1 text-xs font-bold uppercase tracking-wide text-[#93a9c0]">Resolution rate</p></div>
          </div>
          <p className="mt-6 text-sm leading-relaxed text-[#d7e3f0]">In traditional systems, complaints disappear into files with no visibility. CivicTrack keeps every issue public, tracked and accountable until it is resolved.</p>
          <Link href="/report" className="btn-accent mt-6">
            <MapPin size={16} aria-hidden /> Report an issue near you
          </Link>
        </div>
      </section>
    </div>
  );
}

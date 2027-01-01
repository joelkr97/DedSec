import Link from "next/link";
import { getStore, stats } from "@/lib/store";
import { CATEGORIES, CATEGORY_META } from "@/lib/types";
import ComplaintCard from "@/components/ComplaintCard";

export const dynamic = "force-dynamic";

function CityArt() {
  // Stand-in for the original aerial city photo: layered skyline in brand colours.
  const buildings = [70,110,85,140,95,160,80,125,100,150,75,120,90,135,105,80];
  return (
    <svg viewBox="0 0 640 520" className="h-full w-full" role="img" aria-label="City skyline">
      <rect width="640" height="520" fill="#0e3a5f" />
      <circle cx="520" cy="90" r="46" fill="#ffd166" opacity="0.9" />
      {buildings.map((h, i) => (
        <g key={i}>
          <rect x={i * 40 + 4} y={520 - h * 2.2} width="32" height={h * 2.2} rx="3" fill={i % 3 === 0 ? "#155bb8" : i % 3 === 1 ? "#1d6fe0" : "#123f68"} />
          {Array.from({ length: 6 }).map((_, r) => (
            <rect key={r} x={i * 40 + 10 + (r % 2) * 12} y={520 - h * 2.2 + 14 + Math.floor(r / 2) * 34} width="7" height="10" fill="#ffd166" opacity={0.55 + ((i + r) % 3) * 0.2} />
          ))}
        </g>
      ))}
      <rect y="492" width="640" height="28" fill="#082a45" />
      <path d="M0 506 H640" stroke="#ffd166" strokeWidth="3" strokeDasharray="26 18" />
    </svg>
  );
}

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
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      {/* Hero */}
      <section className="grid overflow-hidden rounded-3xl bg-civic-navy text-white lg:grid-cols-2">
        <div className="p-8 md:p-12">
          <span className="chip bg-civic-yellow text-civic-navy">PUBLIC GRIEVANCE &amp; CIVIC ISSUE REPORTING</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight md:text-5xl">
            Your City. Your Voice.<br /><span className="text-civic-yellow">A Better Tomorrow.</span>
          </h1>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-[#c3d4e6]">
            Report civic issues, track their progress and help build cleaner, safer and better communities.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/report" className="btn-accent !px-6 !py-3">+ Report an Issue</Link>
            <Link href="/issues" className="inline-flex items-center gap-2 rounded-[10px] border border-white/40 px-6 py-3 font-semibold hover:bg-white/10">👁 Explore Reported Issues</Link>
          </div>
          <p className="mt-6 text-sm text-[#b9cadd]">Potholes · Streetlights · Garbage · Drainage · Water supply · Traffic safety</p>
        </div>
        <div className="min-h-[260px] lg:min-h-full"><CityArt /></div>
      </section>

      {/* Live stats */}
      <section className="mt-8" aria-label="Live statistics">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {statCards.map(([value, label]) => (
            <div key={label} className="card p-5 text-center">
              <p className="text-3xl font-extrabold text-civic-navy">{value}</p>
              <p className="mt-1 text-sm font-medium text-civic-dim">{label}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-civic-dim">Live counts computed from the complaint database, including labelled demonstration records.</p>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mt-14 scroll-mt-24">
        <h2 className="text-3xl font-extrabold tracking-tight text-civic-text">How It Works</h2>
        <p className="mt-2 text-civic-dim">From a photograph on your street to a verified resolution — with complete transparency.</p>
        <ol className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            ["📸", "Report the issue", "Describe the problem, add photographs, and pin the location with GPS or on the map."],
            ["✅", "Verification & assignment", "Administrators verify the complaint and assign it to the right department."],
            ["🛠️", "Department action", "Department staff accept the work, add remarks, and upload before/after evidence."],
            ["📍", "Track to resolution", "Follow the tracking timeline and get notifications at every status change."],
          ].map(([icon, title, text], i) => (
            <li key={title} className="card relative overflow-hidden p-5">
              <span className="absolute right-4 top-2 text-5xl font-extrabold text-civic-alt" aria-hidden>{i + 1}</span>
              <span className="grid h-12 w-12 place-items-center rounded-[12px] bg-civic-alt text-2xl" aria-hidden>{icon}</span>
              <h3 className="mt-4 font-bold text-civic-text">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-civic-dim">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Categories */}
      <section className="mt-14">
        <h2 className="text-3xl font-extrabold tracking-tight text-civic-text">Issue Categories</h2>
        <p className="mt-2 text-civic-dim">Choose a category to see live complaints, or start a report in that category.</p>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {CATEGORIES.map((c) => {
            const meta = CATEGORY_META[c];
            const count = st.byCategory.find((x) => x.category === c)?.count || 0;
            return (
              <div key={c} className="card flex flex-col p-5">
                <span className="grid h-12 w-12 place-items-center rounded-[12px] text-2xl" style={{ background: `${meta.color}1f` }} aria-hidden>{meta.icon}</span>
                <h3 className="mt-4 font-bold text-civic-text">{c}</h3>
                <p className="mt-1 flex-1 text-sm leading-relaxed text-civic-dim">{meta.description}</p>
                <p className="mt-3 text-sm font-bold" style={{ color: meta.color }}>{count} complaints filed</p>
                <div className="mt-3 flex gap-2">
                  <Link href={`/issues?category=${encodeURIComponent(c)}`} className="btn-ghost flex-1 !px-3 !py-2 text-sm">View issues</Link>
                  <Link href={`/report?category=${encodeURIComponent(c)}`} className="btn-primary flex-1 !px-3 !py-2 text-sm">Report</Link>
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
            <h2 className="text-3xl font-extrabold tracking-tight text-civic-text">Recent Public Complaints</h2>
            <p className="mt-1 text-sm text-civic-dim">Demo records are labelled DEMO.</p>
          </div>
          <Link href="/issues" className="font-bold text-civic-blue hover:underline">View all issues →</Link>
        </div>
        <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{recent.map((c) => <ComplaintCard key={c.id} c={c} />)}</div>
      </section>

      {/* Why + impact */}
      <section className="mt-14 grid gap-4 lg:grid-cols-2">
        <div className="card p-7">
          <h2 className="text-2xl font-extrabold text-civic-text">Why CivicTrack?</h2>
          <ul className="mt-5 space-y-4">
            {[
              ["Transparent tracking", "Every complaint gets a unique ID and a public status timeline."],
              ["Evidence-based", "Photographs before and after, with GPS location on the map."],
              ["Right department, first time", "AI category suggestion routes the issue to the correct department."],
              ["Measured performance", "Resolution rates and department performance, computed live."],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-3">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-civic-green text-xs font-bold text-white" aria-hidden>✓</span>
                <span><strong className="text-civic-text">{t}.</strong> <span className="text-civic-dim">{d}</span></span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[14px] bg-civic-navy p-7 text-white">
          <h2 className="text-2xl font-extrabold">Public impact so far</h2>
          <div className="mt-6 grid grid-cols-3 gap-4 text-center">
            <div><p className="text-4xl font-extrabold">{st.resolved}</p><p className="mt-1 text-sm text-[#b9cadd]">Issues resolved</p></div>
            <div><p className="text-4xl font-extrabold">{st.beingAddressed}</p><p className="mt-1 text-sm text-[#b9cadd]">Being addressed</p></div>
            <div><p className="text-4xl font-extrabold text-civic-yellow">{st.resolutionRate}%</p><p className="mt-1 text-sm text-[#b9cadd]">Resolution rate</p></div>
          </div>
          <p className="mt-6 leading-relaxed text-[#c3d4e6]">In traditional systems, complaints disappear into files with no visibility. CivicTrack keeps every issue public, tracked and accountable until it is resolved.</p>
          <Link href="/report" className="btn-accent mt-6">Report an issue near you</Link>
        </div>
      </section>
    </div>
  );
}

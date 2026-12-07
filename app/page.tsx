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
  const mode = supabaseMode();
  return (
    <div>
      <section className="bg-navy-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-24 text-center">
          <h1 className="text-4xl md:text-5xl font-bold">Your City. Your Voice. A Better Tomorrow.</h1>
          <p className="mt-4 text-lg text-slate-300 max-w-2xl mx-auto">Report civic issues, track their progress and help build cleaner, safer and better communities.</p>
          <div className="mt-8 flex gap-3 justify-center flex-wrap">
            <Link href="/report" className="bg-sky-500 hover:bg-sky-600 px-6 py-3 rounded-lg font-semibold">Report an Issue</Link>
            <Link href="/issues" className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-lg font-semibold">Explore Reported Issues</Link>
          </div>
          <p className="mt-4 text-xs text-slate-400">
            {mode === "supabase" ? "Connected to Supabase — live data." : "Demo mode: running on seeded demo data (clearly labelled DEMO). Set Supabase keys in .env.local to use a live database — see README."}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[["Total complaints", st.total], ["Resolved", st.resolved], ["In progress", st.inProgress], ["Resolution rate", `${st.resolutionRate}%`]].map(([label, value]) => (
            <div key={label} className="bg-white rounded-xl shadow-sm border p-5 text-center">
              <p className="text-3xl font-bold text-navy-800">{value}</p>
              <p className="text-sm text-slate-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400 mt-2">Stats are computed live from the current complaint data — they are not hardcoded.</p>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-6">
        <h2 className="text-2xl font-bold">How It Works</h2>
        <div className="grid md:grid-cols-4 gap-4 mt-4">
          {["Report the issue with a photo and location", "The team verifies it and assigns a department", "Department staff work on the fix", "You get notified when it is resolved"].map((t, i) => (
            <div key={t} className="bg-white rounded-xl border p-4"><p className="text-sky-600 font-bold text-xl">{i + 1}</p><p className="mt-2 text-sm">{t}</p></div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-6">
        <h2 className="text-2xl font-bold">Categories</h2>
        <div className="flex flex-wrap gap-2 mt-4">
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/issues?category=${encodeURIComponent(c)}`} className="bg-white border rounded-full px-4 py-2 text-sm hover:border-sky-500">{c} ({st.byCategory.find((x) => x.category === c)?.count || 0})</Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-6">
        <h2 className="text-2xl font-bold">Recent Public Complaints</h2>
        <p className="text-xs text-slate-500 mt-1">Demo records are labelled DEMO.</p>
        <div className="grid md:grid-cols-3 gap-4 mt-4">{recent.map((c) => <ComplaintCard key={c.id} c={c} />)}</div>
        <Link href="/issues" className="inline-block mt-4 text-sky-600 font-medium">View all public issues →</Link>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-2xl font-bold">Why CivicTrack</h2>
          <p className="text-slate-600 mt-2">Every complaint gets a unique tracking ID, a visible status timeline, and notifications at each step. Citizens can see what is happening in their city — and administrators can see exactly where work is stuck.</p>
        </div>
      </section>
    </div>
  );
}

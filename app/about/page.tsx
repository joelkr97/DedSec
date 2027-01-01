import Link from "next/link";
import { getStore, stats } from "@/lib/store";

export const dynamic = "force-dynamic";

// About page matched to the original: workflow card, Team — Group 4 and
// Faculty Guide cards with initial avatars.
export default function AboutPage() {
  const st = stats();
  void getStore();
  const team: Array<[string, string]> = [
    ["KM", "Kishore MM"], ["JK", "Jithesh Kumar"], ["JK", "Joel K R"],
    ["JA", "Jeevith AS"], ["GR", "Ganesh Raj"],
  ];
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-extrabold tracking-tight text-white">About CivicTrack</h1>
      <p className="mt-2 text-sm text-civic-dim">
        A public grievance and civic issue reporting system built by Group 4.
      </p>

      <div className="card mt-6 p-6 sm:p-8">
        <h2 className="text-lg font-bold text-white">How CivicTrack works</h2>
        <p className="mt-3 leading-relaxed text-[#c3d4e6]">
          A citizen submits a complaint and receives an ID such as CT-2026-0001. Administrators
          verify it, set priority and assign a department and staff member. Department staff accept
          the work, post remarks and upload before/after photographs. The citizen follows the
          timeline — Submitted → Under Review → Verified → Assigned → In Progress → Resolved — and
          can add information or reopen the complaint if the problem returns. Duplicate detection
          and AI classification assist at submission time.
        </p>
        <p className="mt-4 text-sm text-civic-dim">
          Currently tracking <strong className="text-white">{st.total} complaints</strong> across{" "}
          {st.areasCovered} areas and {st.departments} departments, with a {st.resolutionRate}% resolution rate.
        </p>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div className="card p-6 sm:p-8">
          <h2 className="text-lg font-bold text-white">Team — Group 4</h2>
          <ul className="mt-5 space-y-4">
            {team.map(([initials, name]) => (
              <li key={name} className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-civic-navy text-xs font-bold text-civic-dim" aria-hidden>
                  {initials}
                </span>
                <span className="font-semibold text-white">{name}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-6 sm:p-8">
          <h2 className="text-lg font-bold text-white">Faculty Guide</h2>
          <p className="mt-5 flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-civic-yellow text-xs font-bold text-[#0b2c4a]" aria-hidden>NR</span>
            <span className="font-semibold text-white">Mrs. Nithyashree R.</span>
          </p>
          <p className="mt-4 leading-relaxed text-[#c3d4e6]">
            Built as a complete working system: authentication with role-based access, a relational
            database, image uploads, complaint management, notifications, maps and analytics —
            every number on this page is computed from live records.
          </p>
          <Link href="/contact" className="btn-primary mt-6">Contact the team</Link>
        </div>
      </div>
    </div>
  );
}

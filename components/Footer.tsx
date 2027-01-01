import Link from "next/link";
export default function Footer() {
  return (
    <footer className="mt-20 bg-ink-900 text-emerald-50/85">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 text-sm md:grid-cols-3">
        <div>
          <p className="flex items-center gap-2.5 text-lg font-extrabold text-white">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent-500 font-display text-ink-900">C</span>
            <span>Civic<span className="text-accent-400">Track</span></span>
          </p>
          <p className="mt-3 max-w-xs leading-relaxed">Report civic issues, track their progress and help build cleaner, safer and better communities.</p>
          <p className="mt-3 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-amber-200">Demo records are labelled DEMO</p>
        </div>
        <div>
          <p className="font-bold uppercase tracking-wider text-white">Project Group 4</p>
          <p className="mt-3 leading-relaxed">Kishore MM · Jithesh Kumar · Joel K R · Jeevith AS · Ganesh Raj</p>
          <p className="mt-1">Faculty Guide: <span className="font-semibold text-white">Mrs. Nithyashree R.</span></p>
          <p className="mt-1">Malnad College of Engineering, Hassan</p>
        </div>
        <div>
          <p className="font-bold uppercase tracking-wider text-white">Explore</p>
          <ul className="mt-3 space-y-2">
            <li><Link href="/issues" className="hover:text-accent-400">Public Issues</Link></li>
            <li><Link href="/report" className="hover:text-accent-400">Report an Issue</Link></li>
            <li><Link href="/track" className="hover:text-accent-400">Track a Complaint</Link></li>
            <li><Link href="/auth/login" className="hover:text-accent-400">Login</Link></li>
            <li><Link href="/about" className="hover:text-accent-400">About CivicTrack</Link></li>
            <li><Link href="/contact" className="hover:text-accent-400">Contact</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-emerald-50/60">© 2026 CivicTrack — Group 4 · Public Grievance and Civic Issue Reporting System</div>
    </footer>
  );
}

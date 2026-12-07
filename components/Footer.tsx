import Link from "next/link";
export default function Footer() {
  return (
    <footer className="bg-navy-900 text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10 grid md:grid-cols-3 gap-8 text-sm">
        <div>
          <p className="font-bold text-white text-lg">CivicTrack</p>
          <p className="mt-2">Report civic issues, track their progress and help build cleaner, safer and better communities.</p>
        </div>
        <div>
          <p className="font-semibold text-white">Project Group 4</p>
          <p className="mt-2">Kishore MM · Jithesh Kumar · Joel K R · Jeevith AS · Ganesh Raj</p>
          <p className="mt-1">Faculty Guide: Mrs. Nithyashree R.</p>
        </div>
        <div>
          <p className="font-semibold text-white">Explore</p>
          <ul className="mt-2 space-y-1">
            <li><Link href="/issues" className="hover:text-white">Public Issues</Link></li>
            <li><Link href="/report" className="hover:text-white">Report an Issue</Link></li>
            <li><Link href="/about" className="hover:text-white">About CivicTrack</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">© 2026 CivicTrack — Group 4. Demo data is clearly labelled DEMO.</div>
    </footer>
  );
}

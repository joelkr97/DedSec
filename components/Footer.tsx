import Link from "next/link";
export default function Footer() {
  return (
    <footer className="mt-16 bg-civic-navy text-[#b9cadd]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 text-sm md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="flex items-center gap-2.5 text-lg font-extrabold text-white">
            <span className="grid h-[38px] w-[38px] place-items-center rounded-[10px] bg-civic-yellow text-civic-navy" aria-hidden>🏛️</span>
            <span>Civic<span className="text-civic-yellow">Track</span></span>
          </p>
          <p className="mt-3 font-semibold text-white">Public Grievance and Civic Issue Reporting System.</p>
          <p className="mt-2 leading-relaxed">Report civic issues, track their progress and help build cleaner, safer and better communities.</p>
        </div>
        <div>
          <p className="font-bold uppercase tracking-wider text-white">Explore</p>
          <ul className="mt-3 space-y-2">
            <li><Link href="/issues" className="hover:text-civic-yellow">Public Issues</Link></li>
            <li><Link href="/report" className="hover:text-civic-yellow">Report an Issue</Link></li>
            <li><Link href="/track" className="hover:text-civic-yellow">Track a Complaint</Link></li>
            <li><Link href="/about" className="hover:text-civic-yellow">About the Project</Link></li>
            <li><Link href="/contact" className="hover:text-civic-yellow">Contact</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-bold uppercase tracking-wider text-white">Project Group 4</p>
          <ul className="mt-3 space-y-1.5">
            <li>Kishore MM</li><li>Jithesh Kumar</li><li>Joel K R</li><li>Jeevith AS</li><li>Ganesh Raj</li>
          </ul>
        </div>
        <div>
          <p className="font-bold uppercase tracking-wider text-white">Faculty Guide</p>
          <p className="mt-3 text-base font-bold text-white">Mrs. Nithyashree R.</p>
          <p className="mt-3 leading-relaxed">Demonstration records are seeded for presentation and clearly labelled <span className="rounded bg-civic-yellow px-1.5 py-0.5 text-[11px] font-bold text-civic-navy">DEMO</span> — they are not real citizen complaints.</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">
        CivicTrack — Group 4 college project <span className="mx-2" aria-hidden>|</span> Your City. Your Voice. A Better Tomorrow.
      </div>
    </footer>
  );
}

import Link from "next/link";
import { LogoTile } from "./Icons";

// 4-column navy footer, matched to the original in-app CivicTrack.
export default function Footer() {
  return (
    <footer className="mt-16 bg-civic-header text-[#d7e3f0]">
      <div className="mx-auto grid max-w-[1376px] gap-8 px-4 py-10 text-sm md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-white">
            <LogoTile size={36} />
            <span>Civic<span className="text-civic-yellow">Track</span></span>
          </p>
          <p className="mt-3 leading-relaxed">
            Public Grievance and Civic Issue Reporting System. Report civic issues, track their
            progress and help build cleaner, safer and better communities.
          </p>
        </div>
        <div>
          <p className="font-bold text-white">Explore</p>
          <ul className="mt-3 space-y-2">
            <li><Link href="/issues" className="hover:text-civic-yellow">Public Issues</Link></li>
            <li><Link href="/report" className="hover:text-civic-yellow">Report an Issue</Link></li>
            <li><Link href="/track" className="hover:text-civic-yellow">Track a Complaint</Link></li>
            <li><Link href="/about" className="hover:text-civic-yellow">About the Project</Link></li>
            <li><Link href="/contact" className="hover:text-civic-yellow">Contact</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-bold text-white">Project Group 4</p>
          <ul className="mt-3 space-y-2">
            <li>Kishore MM</li>
            <li>Jithesh Kumar</li>
            <li>Joel K R</li>
            <li>Jeevith AS</li>
            <li>Ganesh Raj</li>
          </ul>
        </div>
        <div>
          <p className="font-bold text-white">Faculty Guide</p>
          <p className="mt-3">Mrs. Nithyashree R.</p>
          <p className="mt-3 leading-relaxed">
            Demonstration records are seeded for presentation and clearly labelled{" "}
            <strong className="text-civic-yellow">DEMO</strong> — they are not real citizen complaints.
          </p>
        </div>
      </div>
      <div className="border-t border-white/[0.13]">
        <div className="mx-auto flex max-w-[1376px] flex-wrap justify-between gap-2 px-4 py-4 text-xs">
          <span>CivicTrack — Group 4 college project</span>
          <span>Your City. Your Voice. A Better Tomorrow.</span>
        </div>
      </div>
    </footer>
  );
}

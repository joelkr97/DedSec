export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight text-civic-text">About CivicTrack</h1>
      <p className="mt-4 text-slate-700">CivicTrack is a public grievance and civic issue reporting system. Citizens face difficulties reporting potholes, damaged streetlights, garbage, blocked drainage and water supply issues, and traditional systems lack transparency and tracking. CivicTrack is a centralised platform where citizens report an issue, upload photo evidence, share a location and track resolution — while administrators manage complaints, assign departments, update statuses and monitor performance.</p>
      <h2 className="text-xl font-bold mt-8">Objectives</h2>
      <ul className="list-disc pl-6 mt-2 space-y-1 text-slate-700">
        <li>Make reporting a civic issue quick, with a unique tracking ID for every complaint.</li>
        <li>Give citizens a visible timeline from Submitted to Resolved.</li>
        <li>Give departments only the complaints assigned to them.</li>
        <li>Give administrators real analytics from real data — no fake statistics.</li>
      </ul>
      <h2 className="text-xl font-bold mt-8">Project Group 4</h2>
      <p className="mt-2 text-slate-700">Team members: Kishore MM, Jithesh Kumar, Joel K R, Jeevith AS, Ganesh Raj.</p>
      <p className="mt-1 text-slate-700">Faculty Guide: Mrs. Nithyashree R.</p>
      <h2 className="text-xl font-bold mt-8">How it works</h2>
      <p className="mt-2 text-slate-700">Citizens register and report. The admin team verifies the complaint, assigns a department and a priority. Department staff accept it, update progress with remarks and before-and-after photos, and mark it completed. The citizen is notified at every step.</p>
    </div>
  );
}

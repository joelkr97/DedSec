"use client";
import { useState } from "react";

// Contact page matched to the original: form card left, Project team and
// emergency cards right.
export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    const res = await fetch("/api/contact", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, message: subject ? `[${subject}] ${message}` : message }),
    });
    const d = await res.json();
    if (!res.ok) { setError(d.error || "Could not send your message."); return; }
    setDone(true);
  }
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-extrabold tracking-tight text-white">Contact</h1>
      <p className="mt-2 text-sm text-civic-dim">
        Questions about the project, or feedback on CivicTrack? Message the Group 4 team.
      </p>
      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        {done ? (
          <div className="card border-emerald-500/40 bg-emerald-500/10 p-6">
            <p className="font-semibold text-emerald-200">Thank you — your message was received.</p>
            <p className="mt-1 text-sm text-civic-dim">We will get back to you at the email you provided.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="card space-y-4 p-6">
            {error && <p role="alert" className="rounded-[10px] bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
            <div>
              <label className="label" htmlFor="c-name">Your name *</label>
              <input id="c-name" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="field" />
            </div>
            <div>
              <label className="label" htmlFor="c-email">Email *</label>
              <input id="c-email" required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
            </div>
            <div>
              <label className="label" htmlFor="c-subject">Subject *</label>
              <input id="c-subject" required value={subject} onChange={(e) => setSubject(e.target.value)} className="field" />
            </div>
            <div>
              <label className="label" htmlFor="c-message">Message *</label>
              <textarea id="c-message" required rows={6} value={message} onChange={(e) => setMessage(e.target.value)} className="field" />
            </div>
            <button className="btn-primary w-full">Send message</button>
          </form>
        )}
        <div className="space-y-5">
          <div className="card p-6">
            <h2 className="font-bold text-white">Project team</h2>
            <p className="mt-2 text-sm leading-relaxed text-civic-dim">
              Group 4 — Kishore MM, Jithesh Kumar, Joel K R, Jeevith AS, Ganesh Raj.
            </p>
            <p className="mt-2 text-sm text-civic-dim">Faculty Guide: Mrs. Nithyashree R.</p>
          </div>
          <div className="card p-6">
            <h2 className="font-bold text-white">Reporting an emergency?</h2>
            <p className="mt-2 text-sm leading-relaxed text-civic-dim">
              CivicTrack is for civic infrastructure issues. For immediate danger to life, contact
              your local emergency services first, then file a complaint here so the hazard is fixed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

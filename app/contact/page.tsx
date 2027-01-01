"use client";
import { useState } from "react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, message }) });
    const d = await res.json();
    if (!res.ok) { setError(d.error || "Could not send your message."); return; }
    setDone(true);
  }
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight text-civic-text">Contact CivicTrack</h1>
      <p className="mt-2 text-slate-600">Questions about the project, or a problem with the website? Send us a message — the admin team can read it in the admin dashboard under Contact messages.</p>
      {done ? (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6 mt-6"><p className="font-semibold">Thank you — your message was received.</p><p className="text-sm text-slate-600 mt-1">We will get back to you at the email you provided.</p></div>
      ) : (
        <form onSubmit={submit} className="card p-6 mt-6 space-y-4">
          {error && <p className="bg-red-50 text-red-700 p-3 rounded text-sm">{error}</p>}
          <div><label className="text-sm font-medium">Name</label><input required value={name} onChange={(e) => setName(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" /></div>
          <div><label className="text-sm font-medium">Email</label><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" /></div>
          <div><label className="text-sm font-medium">Message</label><textarea required rows={5} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" /></div>
          <button className="bg-navy-800 text-white px-6 py-2 rounded">Send message</button>
        </form>
      )}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { CATEGORIES, DEPARTMENTS } from "@/lib/types";

const LocationPicker = dynamic(() => import("@/components/LocationPicker"), { ssr: false });

export default function ReportPage() {
  const [me, setMe] = useState<any>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [priority, setPriority] = useState("Medium");
  const [address, setAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [lat, setLat] = useState<number | undefined>(undefined);
  const [lng, setLng] = useState<number | undefined>(undefined);
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => { if (!d.user) router.push("/auth/login"); else setMe(d.user); });
  }, [router]);

  function useGPS() {
    if (!navigator.geolocation) { setError("GPS is not available in this browser."); return; }
    navigator.geolocation.getCurrentPosition((p) => { setLat(p.coords.latitude); setLng(p.coords.longitude); }, () => setError("Could not get your location. Please allow location access or click the map."));
  }
  function onImage(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 500000) { setError("Image is too large in demo mode (max ~500 KB). Use a smaller image or configure Supabase Storage."); return; }
    const reader = new FileReader();
    reader.onload = () => setImageUrl(String(reader.result));
    reader.readAsDataURL(f);
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setWarning(""); setLoading(true);
    const r = await fetch("/api/complaints", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, description, category, priority, address, landmark, lat, lng, images: imageUrl ? [imageUrl] : [] }) });
    const d = await r.json();
    setLoading(false);
    if (!r.ok) { setError(d.error || "Could not submit the complaint."); return; }
    if (d.duplicateWarning) setWarning(d.duplicateWarning);
    router.push(`/track/${d.complaint.id}`);
  }
  if (!me) return <p className="max-w-3xl mx-auto px-4 py-12">Checking sign-in…</p>;
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold">Report an Issue</h1>
      <p className="text-slate-600">Describe the problem, add a photo if you can, and share the location. You will get a unique complaint ID to track it.</p>
      <form onSubmit={submit} className="bg-white rounded-xl border p-6 mt-4 space-y-4">
        {error && <p className="bg-red-50 text-red-700 p-3 rounded text-sm">{error}</p>}
        {warning && <p className="bg-amber-50 text-amber-800 p-3 rounded text-sm">{warning}</p>}
        <div><label className="text-sm font-medium">Title *</label><input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" placeholder="e.g. Large pothole near MG Road junction" /></div>
        <div><label className="text-sm font-medium">Description *</label><textarea required rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" placeholder="What is the problem, where exactly, and how long has it been there?" /></div>
        <div className="grid md:grid-cols-2 gap-4">
          <div><label className="text-sm font-medium">Category *</label><select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border rounded px-3 py-2 mt-1">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className="text-sm font-medium">Priority</label><select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full border rounded px-3 py-2 mt-1">{["Low", "Medium", "High", "Urgent"].map((p) => <option key={p}>{p}</option>)}</select></div>
        </div>
        <div><label className="text-sm font-medium">Address *</label><input required value={address} onChange={(e) => setAddress(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" /></div>
        <div><label className="text-sm font-medium">Landmark (optional)</label><input value={landmark} onChange={(e) => setLandmark(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" /></div>
        <div>
          <label className="text-sm font-medium">Location</label>
          <LocationPicker lat={lat} lng={lng} onPick={(a, b) => { setLat(a); setLng(b); }} />
          <button type="button" onClick={useGPS} className="mt-2 bg-white border px-3 py-1.5 rounded text-sm">Use my GPS location</button>
        </div>
        <div>
          <label className="text-sm font-medium">Photo (optional, max ~500 KB in demo mode)</label>
          <input type="file" accept="image/*" onChange={onImage} className="w-full border rounded px-3 py-2 mt-1" />
          {imageUrl && <img src={imageUrl} alt="Preview" className="mt-2 max-h-48 rounded" />}
        </div>
        <p className="text-xs text-slate-500">Departments: {DEPARTMENTS.join(", ")}. The team assigns the right department after verification.</p>
        <button disabled={loading} className="w-full bg-navy-800 text-white py-2.5 rounded hover:bg-navy-900 disabled:opacity-50">{loading ? "Submitting…" : "Submit complaint"}</button>
      </form>
    </div>
  );
}

"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AREAS, CATEGORIES, CATEGORY_META } from "@/lib/types";
import { Camera, MapPin, Sparkles } from "lucide-react";
const LocationPicker = dynamic(() => import("@/components/LocationPicker"), { ssr: false });

const KEYWORDS: Array<[RegExp, string, string]> = [
  [/pothole|road|footpath/i, "Roads and Potholes", "High"],
  [/street ?light|light|dark|pole/i, "Streetlight Problems", "Medium"],
  [/garbage|waste|bin|dump/i, "Garbage and Sanitation", "Medium"],
  [/drain|sewage|manhole|flood|waterlog/i, "Drainage and Sewage", "High"],
  [/water|pipe|leak|pressure/i, "Water Supply", "High"],
  [/park|bench|fence|wall/i, "Public Property Damage", "Low"],
  [/traffic|signal|crossing|speed/i, "Traffic and Road Safety", "High"],
];

function ReportInner() {
  const params = useSearchParams();
  const [me, setMe] = useState<any>(null);
  const [checked, setChecked] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(params.get("category") || CATEGORIES[0]);
  const [subcategory, setSubcategory] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [area, setArea] = useState(AREAS[0]);
  const [address, setAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [lat, setLat] = useState<number | undefined>(undefined);
  const [lng, setLng] = useState<number | undefined>(undefined);
  const [imageUrl, setImageUrl] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => { setMe(d.user || null); setChecked(true); }).catch(() => setChecked(true));
  }, []);
  useEffect(() => { setSubcategory(CATEGORY_META[category]?.subcategories[0] || ""); }, [category]);

  function suggest() {
    const text = `${title} ${description}`;
    const hit = KEYWORDS.find(([re]) => re.test(text));
    if (!hit) { setSuggestion("No clear suggestion from your words yet — add a little more detail, or choose the category yourself below."); return; }
    const [, cat, pri] = hit;
    setSuggestion(`Suggested category: ${cat} · priority ${pri} · department ${CATEGORY_META[cat].department} (keyword match).`);
    setCategory(cat); setPriority(pri);
  }
  function useGPS() {
    if (!navigator.geolocation) { setError("GPS is not available in this browser."); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => { setLat(p.coords.latitude); setLng(p.coords.longitude); },
      () => setError("Could not get your location. Please allow location access or click the map."));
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
    e.preventDefault(); setError(""); setWarning("");
    if (title.trim().length < 8) { setError("Title is too short — use at least 8 characters."); return; }
    if (description.trim().length < 20) { setError("Description is too short — use at least 20 characters so the department understands the problem."); return; }
    if (address.trim().length < 8) { setError("Address is too short — use at least 8 characters."); return; }
    setLoading(true);
    try {
      const r = await fetch("/api/complaints", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, category, subcategory, priority, area, address, landmark, lat, lng, images: imageUrl ? [imageUrl] : [] }) });
      const d = await r.json();
      if (!r.ok) { setError(d.error || "Could not submit the complaint."); return; }
      if (d.duplicateWarning) setWarning(d.duplicateWarning);
      router.push(`/track/${d.complaint.id}`);
    } catch { setError("Could not reach the server. Try again."); }
    finally { setLoading(false); }
  }
  if (!checked) return <p className="mx-auto max-w-3xl px-4 py-12">Checking sign-in…</p>;
  if (!me) return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <div className="card p-8 text-center">
        <h1 className="text-2xl font-extrabold text-civic-text">Sign in to report an issue</h1>
        <p className="mt-2 text-civic-dim">So we can notify you as your complaint moves to resolution.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/auth/login" className="btn-primary">Sign in</Link>
          <Link href="/auth/register" className="btn-ghost">Register</Link>
        </div>
      </div>
    </div>
  );
  const section = "card p-6";
  const head = "flex items-center gap-3 text-lg font-bold text-white";
  const num = "grid h-8 w-8 shrink-0 place-items-center rounded-full bg-civic-navy text-sm font-bold text-civic-yellow";
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-civic-text">Report an Issue</h1>
      <p className="mt-1 text-civic-dim">Describe the problem, add photographs and the location. You will get a unique complaint ID to track it.</p>
      <form onSubmit={submit} className="mt-6 space-y-5">
        {error && <p role="alert" className="rounded-[14px] border border-red-500/40 bg-red-500/10 p-4 text-sm font-semibold text-red-300">{error}</p>}
        {warning && <p className="rounded-[14px] border border-amber-500/40 bg-amber-500/10 p-4 text-sm font-semibold text-amber-200">{warning}</p>}

        <section className={section}>
          <h2 className={head}><span className={num}>1</span>What is the problem?</h2>
          <div className="mt-5 space-y-4">
            <div><label className="label" htmlFor="title">Title *</label>
              <input id="title" required value={title} onChange={(e) => setTitle(e.target.value)} className="field" placeholder="e.g. Deep pothole near school gate" /></div>
            <div><label className="label" htmlFor="desc">Description *</label>
              <textarea id="desc" required rows={4} maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} className="field" placeholder="What is wrong, since when, and who is affected?" />
              <p className="mt-1 text-right text-xs text-civic-dim">{description.length} / 2000</p></div>
            <div>
              <button type="button" onClick={suggest} className="btn-ghost !py-2 text-sm"><Sparkles size={15} aria-hidden /> AI suggest category</button>
              {suggestion && <p className="mt-2 rounded-[10px] bg-civic-navy p-3 text-sm font-medium text-[#c3d4e6]">{suggestion}</p>}
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div><label className="label" htmlFor="cat">Category *</label>
                <select id="cat" value={category} onChange={(e) => setCategory(e.target.value)} className="field">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
              <div><label className="label" htmlFor="sub">Subcategory</label>
                <select id="sub" value={subcategory} onChange={(e) => setSubcategory(e.target.value)} className="field">
                  {(CATEGORY_META[category]?.subcategories || []).map((s) => <option key={s}>{s}</option>)}
                </select></div>
            </div>
            <div>
              <span className="label">Priority</span>
              <div className="grid grid-cols-4 gap-2">
                {["Low", "Medium", "High", "Urgent"].map((p) => (
                  <button key={p} type="button" onClick={() => setPriority(p)} aria-pressed={priority === p}
                    className={`rounded-[10px] border px-3 py-2.5 text-sm font-bold ${priority === p ? "border-civic-navy bg-civic-navy text-white" : "border-civic-border bg-civic-card text-civic-dim hover:border-civic-blue"}`}>{p}</button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className={section}>
          <h2 className={head}><span className={num}>2</span>Photographic evidence</h2>
          <label className="mt-5 block cursor-pointer rounded-[14px] border-2 border-dashed border-civic-border bg-civic-alt/50 p-6 text-center hover:border-civic-blue">
            <Camera size={30} className="mx-auto text-civic-dim" aria-hidden />
            <span className="mt-2 block font-bold text-white">Add photographs</span>
            <span className="mt-1 block text-sm text-civic-dim">JPEG / PNG / WebP · max ~500 KB in demo mode</span>
            <input type="file" accept="image/*" onChange={onImage} className="sr-only" />
          </label>
          {imageUrl && (
            <div className="relative mt-4 inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl} alt="Complaint evidence preview" className="max-h-52 rounded-[14px]" />
              <button type="button" onClick={() => setImageUrl("")} className="absolute right-2 top-2 rounded-full bg-civic-navy px-3 py-1 text-xs font-bold text-white">Remove</button>
            </div>
          )}
        </section>

        <section className={section}>
          <h2 className={head}><span className={num}>3</span>Where is it?</h2>
          <div className="mt-5 space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div><label className="label" htmlFor="area">Area</label>
                <select id="area" value={area} onChange={(e) => setArea(e.target.value)} className="field">{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
              <div className="flex items-end"><button type="button" onClick={useGPS} className="btn-ghost w-full"><MapPin size={15} aria-hidden /> Use my device GPS</button></div>
            </div>
            <div><label className="label" htmlFor="address">Address *</label>
              <input id="address" required value={address} onChange={(e) => setAddress(e.target.value)} className="field" placeholder="e.g. 80 Feet Road near Sony World" /></div>
            <div><label className="label" htmlFor="landmark">Landmark (optional)</label>
              <input id="landmark" value={landmark} onChange={(e) => setLandmark(e.target.value)} className="field" /></div>
            <div className="grid gap-4 md:grid-cols-2">
              <div><label className="label" htmlFor="lat">Latitude</label>
                <input id="lat" type="number" step="any" value={lat ?? ""} onChange={(e) => setLat(e.target.value ? Number(e.target.value) : undefined)} className="field" placeholder="12.9716" /></div>
              <div><label className="label" htmlFor="lng">Longitude</label>
                <input id="lng" type="number" step="any" value={lng ?? ""} onChange={(e) => setLng(e.target.value ? Number(e.target.value) : undefined)} className="field" placeholder="77.5946" /></div>
            </div>
            <LocationPicker lat={lat} lng={lng} onPick={(a, b) => { setLat(a); setLng(b); }} />
            <p className="text-xs text-civic-dim">Click the map to pin the exact location (Bengaluru).</p>
          </div>
        </section>

        <section className={section}>
          <h2 className={head}><span className={num}>4</span>Contact</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div><label className="label">Name</label><input value={me.name} readOnly className="field bg-civic-alt/60" /></div>
            <div><label className="label">Phone</label><input value={me.phone || "—"} readOnly className="field bg-civic-alt/60" /></div>
            <div><label className="label">Email</label><input value={me.email} readOnly className="field bg-civic-alt/60" /></div>
          </div>
          <p className="mt-3 text-xs text-civic-dim">Your contact details stay private — they are never shown on the public complaint.</p>
        </section>

        <button disabled={loading} className="btn-accent w-full">{loading ? "Submitting…" : "Submit complaint"}</button>
      </form>
    </div>
  );
}
export default function ReportPage() {
  return <Suspense fallback={<p className="mx-auto max-w-3xl px-4 py-12">Loading…</p>}><ReportInner /></Suspense>;
}

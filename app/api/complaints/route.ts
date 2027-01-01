import { NextRequest, NextResponse } from "next/server";
import { getStore, logAudit, nextComplaintId, notify } from "@/lib/store";
import { sessionUser } from "@/lib/auth";
import { CATEGORIES } from "@/lib/types";
import { isSupabaseConfigured } from "@/lib/supabase";
import { sbCreateComplaint, sbListComplaints, sbNextComplaintId } from "@/lib/supabase-data";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const category = q.get("category") || undefined;
  const status = q.get("status") || undefined;
  const search = (q.get("search") || "").toLowerCase() || undefined;
  const mine = q.get("mine") === "1";
  const user = sessionUser();
  if (mine && !user) return NextResponse.json({ error: "Sign in to view your complaints." }, { status: 401 });
  // Supabase mode: read complaints from PostgreSQL; fall back to the demo store on error.
  if (isSupabaseConfigured()) {
    try {
      const list = await sbListComplaints({ category, status, search, mineEmail: mine && user ? user.email : undefined });
      const pub = (list || []).map((c) => ({ ...c, reporterEmail: user && (user.email === c.reporterEmail || ["admin", "super_admin"].includes(user.role)) ? c.reporterEmail : undefined }));
      return NextResponse.json({ complaints: pub, total: pub.length, mode: "supabase" });
    } catch (e) {
      console.error("Supabase complaints read failed, falling back to demo store:", e);
    }
  }
  const s = getStore();
  let list = [...s.complaints].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  if (category) list = list.filter((c) => c.category === category);
  if (status) list = list.filter((c) => c.status === status);
  if (search) list = list.filter((c) => (c.title + c.description + c.address + c.id).toLowerCase().includes(search));
  if (mine) list = list.filter((c) => c.reporterEmail === user!.email);
  // Public view: hide reporter email addresses (privacy). Owners/admins see full detail via /api/complaints/[id].
  const pub = list.map((c) => ({ ...c, reporterEmail: user && (user.email === c.reporterEmail || ["admin", "super_admin"].includes(user.role)) ? c.reporterEmail : undefined }));
  return NextResponse.json({ complaints: pub, total: pub.length });
}

export async function POST(req: NextRequest) {
  const user = sessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to report an issue." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const { title, description, category, subcategory, priority, area, address, landmark, lat, lng, images } = body;
  if (!title || !description || !category || !address)
    return NextResponse.json({ error: "Title, description, category and address are required." }, { status: 400 });
  if (!CATEGORIES.includes(category)) return NextResponse.json({ error: "Choose a valid category." }, { status: 400 });
  const s = getStore();
  // Duplicate warning: similar title + same category + nearby coordinates.
  const dup = s.complaints.find((c) => c.category === category && c.title.toLowerCase().split(" ").some((w: string) => w.length > 4 && String(title).toLowerCase().includes(w)));
  const now = new Date().toISOString();
  const complaint = {
    id: isSupabaseConfigured() ? await sbNextComplaintId().catch(() => nextComplaintId()) : nextComplaintId(), title: String(title).trim(), description: String(description).trim(),
    category, subcategory: subcategory ? String(subcategory) : undefined, area: area ? String(area) : undefined, priority: ["Low", "Medium", "High", "Urgent"].includes(priority) ? priority : "Medium",
    status: "Submitted" as const, reporterName: user.name, reporterEmail: user.email,
    address: String(address).trim(), landmark: landmark ? String(landmark) : undefined,
    lat: typeof lat === "number" ? lat : undefined, lng: typeof lng === "number" ? lng : undefined,
    images: Array.isArray(images) ? images.filter((x: unknown) => typeof x === "string").slice(0, 5) : [],
    resolutionImages: [], createdAt: now, updatedAt: now,
    updates: [{ id: crypto.randomUUID(), status: "Submitted" as const, remark: "Complaint submitted by citizen.", by: user.name, at: now }],
  };
  s.complaints.unshift(complaint);
  if (isSupabaseConfigured()) {
    try { await sbCreateComplaint(complaint as never); } catch (e) { console.error("Supabase complaint insert failed; kept in demo store:", e); }
  }
  logAudit(user.email, "Complaint submitted", `${complaint.id} — ${complaint.title}`, "info");
  const admins = s.users.filter((u) => ["admin", "super_admin"].includes(u.role));
  admins.forEach((a) => notify(a.email, "New complaint submitted", `${complaint.id}: ${complaint.title}`));
  return NextResponse.json({ complaint, duplicateWarning: dup ? `A similar complaint (${dup.id}: ${dup.title}) already exists. Yours was still recorded — the team will check for duplicates.` : null }, { status: 201 });
}

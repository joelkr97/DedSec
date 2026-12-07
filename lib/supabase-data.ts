import { getSupabaseServer, STORAGE_BUCKET } from "./supabase";
import { Complaint, ComplaintUpdate } from "./types";

/** Supabase-backed complaint persistence (used when Supabase env vars are set).
 *  Rows use snake_case; the app uses camelCase. Demo mode (no env vars) uses
 *  the in-memory store in lib/store.ts instead. */

function toComplaint(row: Record<string, unknown>, updates: ComplaintUpdate[] = []): Complaint {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description),
    category: String(row.category),
    priority: (row.priority as Complaint["priority"]) || "Medium",
    status: (row.status as Complaint["status"]) || "Submitted",
    reporterName: String(row.reporter_name),
    reporterEmail: String(row.reporter_email),
    address: String(row.address),
    landmark: (row.landmark as string) || undefined,
    lat: (row.lat as number) ?? undefined,
    lng: (row.lng as number) ?? undefined,
    department: (row.department as string) || undefined,
    assignedTo: (row.assigned_to as string) || undefined,
    images: (row.images as string[]) || [],
    resolutionImages: (row.resolution_images as string[]) || [],
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    updates,
  };
}

export async function sbListComplaints(filters: { category?: string; status?: string; search?: string; mineEmail?: string }): Promise<Complaint[] | null> {
  const sb = getSupabaseServer();
  if (!sb) return null;
  let q = sb.from("complaints").select("*").order("created_at", { ascending: false });
  if (filters.category) q = q.eq("category", filters.category);
  if (filters.status) q = q.eq("status", filters.status);
  if (filters.mineEmail) q = q.eq("reporter_email", filters.mineEmail);
  const { data, error } = await q;
  if (error) throw error;
  let list = (data || []).map((r) => toComplaint(r as Record<string, unknown>));
  if (filters.search) {
    const s = filters.search.toLowerCase();
    list = list.filter((c) => (c.title + c.description + c.address + c.id).toLowerCase().includes(s));
  }
  return list;
}

export async function sbGetComplaint(id: string): Promise<Complaint | null> {
  const sb = getSupabaseServer();
  if (!sb) return null;
  const { data, error } = await sb.from("complaints").select("*").eq("id", id).single();
  if (error || !data) return null;
  const { data: ups } = await sb.from("complaint_updates").select("*").eq("complaint_id", id).order("created_at", { ascending: true });
  const updates: ComplaintUpdate[] = (ups || []).map((u: Record<string, unknown>) => ({
    id: String(u.id), status: u.status as Complaint["status"], remark: String(u.remark || ""), by: String(u.by_name), at: String(u.created_at),
  }));
  return toComplaint(data as Record<string, unknown>, updates);
}

export async function sbCreateComplaint(c: Complaint): Promise<Complaint> {
  const sb = getSupabaseServer();
  if (!sb) throw new Error("Supabase not configured");
  const { error } = await sb.from("complaints").insert({
    id: c.id, title: c.title, description: c.description, category: c.category, priority: c.priority,
    status: c.status, reporter_name: c.reporterName, reporter_email: c.reporterEmail,
    address: c.address, landmark: c.landmark || null, lat: c.lat ?? null, lng: c.lng ?? null,
    department: c.department || null, assigned_to: c.assignedTo || null, images: c.images, resolution_images: [],
  });
  if (error) throw error;
  await sb.from("complaint_updates").insert({ complaint_id: c.id, status: "Submitted", remark: "Complaint submitted by citizen.", by_name: c.reporterName });
  return c;
}

export async function sbUpdateComplaint(id: string, patch: Partial<Complaint>, update?: { status: string; remark: string; by: string }): Promise<Complaint | null> {
  const sb = getSupabaseServer();
  if (!sb) return null;
  const dbPatch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (patch.status) dbPatch.status = patch.status;
  if (patch.department) dbPatch.department = patch.department;
  if (patch.assignedTo !== undefined) dbPatch.assigned_to = patch.assignedTo;
  if (patch.resolutionImages) dbPatch.resolution_images = patch.resolutionImages;
  const { error } = await sb.from("complaints").update(dbPatch).eq("id", id);
  if (error) throw error;
  if (update) await sb.from("complaint_updates").insert({ complaint_id: id, status: update.status, remark: update.remark, by_name: update.by });
  return sbGetComplaint(id);
}

export async function sbNextComplaintId(): Promise<string> {
  const sb = getSupabaseServer();
  if (!sb) throw new Error("Supabase not configured");
  const { count } = await sb.from("complaints").select("id", { count: "exact", head: true });
  return `CT-2026-${String((count || 0) + 1).padStart(4, "0")}`;
}

/** Upload a data-URL image to Supabase Storage; returns the public URL, or null. */
export async function sbUploadImage(name: string, dataUrl: string): Promise<string | null> {
  const sb = getSupabaseServer();
  if (!sb) return null;
  const m = dataUrl.match(/^data:(image\/[a-z]+);base64,(.+)$/);
  if (!m) return null;
  const ext = m[1].split("/")[1] || "png";
  const path = `${Date.now()}-${name.replace(/[^a-zA-Z0-9.-]/g, "_")}.${ext}`;
  const buf = Buffer.from(m[2], "base64");
  const { error } = await sb.storage.from(STORAGE_BUCKET).upload(path, buf, { contentType: m[1], upsert: false });
  if (error) return null;
  return sb.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}

import { NextRequest, NextResponse } from "next/server";
import { getStore, logAudit, notify } from "@/lib/store";
import { sessionUser } from "@/lib/auth";
import { STATUS_FLOW } from "@/lib/types";
import { isSupabaseConfigured } from "@/lib/supabase";
import { sbGetComplaint, sbUpdateComplaint } from "@/lib/supabase-data";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = sessionUser();
  if (isSupabaseConfigured()) {
    try {
      const c = await sbGetComplaint(params.id);
      if (c) {
        const canSeeContact = !!user && (user.email === c.reporterEmail || ["admin", "super_admin"].includes(user.role) || (user.role === "department_staff" && user.department === c.department));
        return NextResponse.json({ complaint: canSeeContact ? c : { ...c, reporterEmail: undefined } });
      }
    } catch (e) { console.error("Supabase complaint read failed:", e); }
  }
  const s = getStore();
  const c = s.complaints.find((x) => x.id.toLowerCase() === params.id.toLowerCase());
  if (!c) return NextResponse.json({ error: "Complaint not found. Check the ID and try again." }, { status: 404 });
  const canSeeContact = !!user && (user.email === c.reporterEmail || ["admin", "super_admin"].includes(user.role) || (user.role === "department_staff" && user.department === c.department));
  return NextResponse.json({ complaint: canSeeContact ? c : { ...c, reporterEmail: undefined } });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = sessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const s = getStore();
  const c = s.complaints.find((x) => x.id.toLowerCase() === params.id.toLowerCase());
  if (!c) return NextResponse.json({ error: "Complaint not found." }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const { status, remark, department, assignedTo, resolutionImages } = body;
  const isStaff = ["admin", "super_admin", "department_staff"].includes(user.role);
  // Citizens may only reopen their own resolved complaint.
  if (!isStaff) {
    if (user.email !== c.reporterEmail || status !== "Reopened" || c.status !== "Resolved")
      return NextResponse.json({ error: "You do not have permission to change this complaint." }, { status: 403 });
  } else if (user.role === "department_staff" && user.department !== c.department) {
    return NextResponse.json({ error: "Department staff can only update complaints assigned to their department." }, { status: 403 });
  }
  if (status && ![...STATUS_FLOW, "Rejected", "Reopened"].includes(status))
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  const now = new Date().toISOString();
  if (status) {
    c.status = status;
    c.updates.push({ id: crypto.randomUUID(), status, remark: remark ? String(remark) : `Status updated to ${status}.`, by: user.name, at: now });
    notify(c.reporterEmail, `Your complaint ${c.id} is now ${status}`, remark ? String(remark) : c.title);
  }
  if (department) c.department = String(department);
  if (assignedTo !== undefined) c.assignedTo = String(assignedTo);
  if (Array.isArray(resolutionImages)) c.resolutionImages = resolutionImages.filter((x: unknown) => typeof x === "string").slice(0, 5);
  c.updatedAt = now;
  if (isSupabaseConfigured()) {
    try {
      const updated = await sbUpdateComplaint(c.id, { status: status || c.status, department: c.department, assignedTo: c.assignedTo, resolutionImages: c.resolutionImages }, status ? { status, remark: remark ? String(remark) : `Status updated to ${status}.`, by: user.name } : undefined);
      if (updated) return NextResponse.json({ complaint: updated });
    } catch (e) { console.error("Supabase complaint update failed; demo store kept the change:", e); }
  }
  logAudit(user.email, "Complaint updated", `${c.id} → ${status || c.status}${department ? `, department ${department}` : ""}`, "info");
  return NextResponse.json({ complaint: c });
}

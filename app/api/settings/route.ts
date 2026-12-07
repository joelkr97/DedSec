import { NextRequest, NextResponse } from "next/server";
import { getStore, logAudit } from "@/lib/store";
import { sessionUser } from "@/lib/auth";
export async function GET() { return NextResponse.json({ settings: getStore().settings }); }
export async function PATCH(req: NextRequest) {
  const user = sessionUser();
  if (!user || !["admin", "super_admin"].includes(user.role)) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const s = getStore();
  for (const k of ["siteName", "tagline", "announcement", "contactEmail", "contactPhone"]) if (typeof body[k] === "string") (s.settings as unknown as Record<string, unknown>)[k] = body[k];
  if (typeof body.maintenanceMode === "boolean") s.settings.maintenanceMode = body.maintenanceMode;
  logAudit(user.email, "Settings updated", "Website settings were updated.", "info");
  return NextResponse.json({ settings: s.settings });
}

import { NextRequest, NextResponse } from "next/server";
import { getStore, logAudit, publicUser, revokeSessionsForUser } from "@/lib/store";
import { guardUserChange, sessionUser } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const actor = sessionUser();
  if (!actor || !["admin", "super_admin"].includes(actor.role)) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const s = getStore();
  const target = s.users.find((u) => u.id === params.id);
  if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const err = guardUserChange(actor, publicUser(target), { role: body.role, suspended: body.suspended });
  if (err) return NextResponse.json({ error: err }, { status: 403 });
  if (body.role) target.role = body.role;
  if (typeof body.suspended === "boolean") target.suspended = body.suspended;
  if (body.name) target.name = String(body.name);
  if (body.department !== undefined) target.department = body.department || undefined;
  if (body.revokeSessions) revokeSessionsForUser(target.id);
  if (target.suspended) revokeSessionsForUser(target.id);
  logAudit(actor.email, "User updated", `${target.email} updated${body.role ? ` → role ${body.role}` : ""}${body.suspended ? " (suspended)" : ""}.`, "info");
  return NextResponse.json({ user: publicUser(target) });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const actor = sessionUser();
  if (!actor || !["admin", "super_admin"].includes(actor.role)) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const s = getStore();
  const target = s.users.find((u) => u.id === params.id);
  if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });
  const err = guardUserChange(actor, publicUser(target), { delete: true });
  if (err) return NextResponse.json({ error: err }, { status: 403 });
  s.users = s.users.filter((u) => u.id !== params.id);
  revokeSessionsForUser(params.id);
  logAudit(actor.email, "User deleted", `${target.email} was deleted.`, "warn");
  return NextResponse.json({ ok: true });
}

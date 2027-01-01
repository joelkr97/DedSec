import { NextRequest, NextResponse } from "next/server";
import { getStore, hashPassword, logAudit, newSalt, publicUser } from "@/lib/store";
import { sessionUser } from "@/lib/auth";
import { isSuperAdminEmail } from "@/lib/types";

export async function GET() {
  const user = sessionUser();
  if (!user || !["admin", "super_admin"].includes(user.role)) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const s = getStore();
  return NextResponse.json({ users: s.users.map(publicUser), sessions: s.sessions.map((x) => ({ userId: x.userId, createdAt: x.createdAt })) });
}

export async function POST(req: NextRequest) {
  const actor = sessionUser();
  if (!actor || !["admin", "super_admin"].includes(actor.role)) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const { name, email, password, role, department } = await req.json().catch(() => ({}));
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!name || !cleanEmail || !password || String(password).length < 8) return NextResponse.json({ error: "Name, email and a password of at least 8 characters are required." }, { status: 400 });
  if (role === "super_admin") {
    if (actor.role !== "super_admin" || !isSuperAdminEmail(cleanEmail))
      return NextResponse.json({ error: "Super Admin can only be the verified owner email, and only the Super Admin can grant it." }, { status: 403 });
    if (getStore().users.some((u) => u.role === "super_admin")) return NextResponse.json({ error: "A Super Admin already exists." }, { status: 409 });
  }
  const s = getStore();
  if (s.users.some((u) => u.email === cleanEmail)) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  const salt = newSalt();
  const u = { id: crypto.randomUUID(), name: String(name).trim(), email: cleanEmail, role: role || "citizen", department: department || undefined, createdAt: new Date().toISOString(), passwordHash: hashPassword(String(password), salt), salt };
  s.users.push(u);
  logAudit(actor.email, "User created", `${u.name} (${u.email}) created as ${u.role}.`, "info");
  return NextResponse.json({ user: publicUser(u) }, { status: 201 });
}

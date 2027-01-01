import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createSession, getStore, hashPassword, logAudit, newSalt, publicUser } from "@/lib/store";
import { isSuperAdminEmail, Role } from "@/lib/types";
import { SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { name, email, password, phone } = await req.json().catch(() => ({}));
  if (!name || !email || !password || String(password).length < 8)
    return NextResponse.json({ error: "Name, a valid email and a password of at least 8 characters are required." }, { status: 400 });
  const cleanEmail = String(email).trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  const s = getStore();
  if (s.users.some((u) => u.email === cleanEmail))
    return NextResponse.json({ error: isSuperAdminEmail(cleanEmail) ? "The Super Admin account already exists. Use Login with your email and password — or Forgot password if you forgot it." : "An account with this email already exists. Use Login instead, or Forgot password if you forgot it.", code: "already_exists" }, { status: 409 });
  // Super Admin claim: the owner email gets super_admin ONCE, only by registering
  // here with a password they choose. No other email can ever be granted super_admin
  // through registration, and there is no hardcoded password anywhere.
  let role: Role = "citizen";
  if (isSuperAdminEmail(cleanEmail) && String(password).length < 10)
    return NextResponse.json({ error: "Super Admin password must be at least 10 characters.", code: "weak_password" }, { status: 400 });
  if (isSuperAdminEmail(cleanEmail)) {
    if (s.users.some((u) => u.role === "super_admin"))
      return NextResponse.json({ error: "The Super Admin account already exists. Use Login with your email and password — or Forgot password if you forgot it.", code: "already_exists" }, { status: 409 });
    role = "super_admin";
  }
  const salt = newSalt();
  const user = { id: crypto.randomUUID(), name: String(name).trim(), email: cleanEmail, role, phone: phone ? String(phone).trim() : undefined, createdAt: new Date().toISOString(), passwordHash: hashPassword(String(password), salt), salt };
  s.users.push(user);
  const session = createSession(user.id);
  cookies().set(SESSION_COOKIE, session.token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
  logAudit(cleanEmail, role === "super_admin" ? "Super Admin account claimed" : "User registered", `${user.name} registered as ${role}.`, "info");
  return NextResponse.json({ user: publicUser(user) }, { status: 201 });
}

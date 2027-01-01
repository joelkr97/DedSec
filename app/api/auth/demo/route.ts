import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createSession, getStore, hashPassword, logAudit, newSalt, publicUser } from "@/lib/store";
import { SESSION_COOKIE } from "@/lib/auth";
// One-click demonstration citizen (as in the original). Never admin/staff.
export async function POST() {
  const s = getStore();
  let user = s.users.find((u) => u.email === "demo.citizen@civictrack.demo");
  if (!user) {
    const salt = newSalt();
    user = { id: crypto.randomUUID(), name: "Demo Citizen", email: "demo.citizen@civictrack.demo", role: "citizen", createdAt: new Date().toISOString(), passwordHash: hashPassword(crypto.randomUUID(), salt), salt };
    s.users.push(user);
  }
  if (user.suspended) return NextResponse.json({ error: "Demo account is suspended." }, { status: 403 });
  const session = createSession(user.id);
  cookies().set(SESSION_COOKIE, session.token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
  logAudit(user.email, "Demo citizen signed in", "Demonstration account used.", "info");
  return NextResponse.json({ user: publicUser(user) });
}

import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createSession, getStore, hashPassword, logAudit, publicUser } from "@/lib/store";
import { SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json().catch(() => ({}));
  const cleanEmail = String(email || "").trim().toLowerCase();
  const s = getStore();
  const user = s.users.find((u) => u.email === cleanEmail);
  if (!user || user.passwordHash !== hashPassword(String(password || ""), user.salt))
    return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
  if (user.suspended) return NextResponse.json({ error: "This account has been suspended. Contact the CivicTrack administrator." }, { status: 403 });
  const session = createSession(user.id);
  cookies().set(SESSION_COOKIE, session.token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  logAudit(cleanEmail, "User signed in", `${user.name} (${user.role}) signed in.`, "info");
  return NextResponse.json({ user: publicUser(user) });
}

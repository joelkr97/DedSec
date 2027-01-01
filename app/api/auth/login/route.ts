import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createSession, getStore, logAudit, publicUser, superAdminClaimed, verifyPassword } from "@/lib/store";
import { isSuperAdminEmail } from "@/lib/types";
import { SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json().catch(() => ({}));
  const cleanEmail = String(email || "").trim().toLowerCase();
  const s = getStore();
  const user = s.users.find((u) => u.email === cleanEmail);
  if (!user) {
    if (isSuperAdminEmail(cleanEmail) && !superAdminClaimed())
      return NextResponse.json({ error: "Admin account not set up yet. Go to Register, use this email, choose your password — you will land directly in the Admin Dashboard.", code: "admin_setup_needed" }, { status: 401 });
    return NextResponse.json({ error: "No account found with this email. Check the spelling, or create an account with Register.", code: "no_account" }, { status: 401 });
  }
  if (!verifyPassword(String(password || ""), user.salt, user.passwordHash))
    return NextResponse.json({ error: "Wrong password for this email. Try again, or use Forgot password to reset it.", code: "wrong_password" }, { status: 401 });
  if (user.suspended) return NextResponse.json({ error: "This account has been suspended. Contact the CivicTrack administrator." }, { status: 403 });
  const session = createSession(user.id);
  cookies().set(SESSION_COOKIE, session.token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
  logAudit(cleanEmail, "User signed in", `${user.name} (${user.role}) signed in.`, "info");
  return NextResponse.json({ user: publicUser(user) });
}

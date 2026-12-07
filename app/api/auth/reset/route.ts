import { NextRequest, NextResponse } from "next/server";
import { getStore, hashPassword, logAudit, newSalt } from "@/lib/store";
export async function POST(req: NextRequest) {
  const { email, code, password } = await req.json().catch(() => ({}));
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!password || String(password).length < 8) return NextResponse.json({ error: "New password must be at least 8 characters." }, { status: 400 });
  const s = getStore();
  const rec = s.recoveryCodes[cleanEmail];
  if (!rec || rec.code !== String(code) || rec.expiresAt < Date.now())
    return NextResponse.json({ error: "Invalid or expired recovery code." }, { status: 400 });
  const user = s.users.find((u) => u.email === cleanEmail);
  if (!user) return NextResponse.json({ error: "No account found." }, { status: 404 });
  const salt = newSalt();
  user.passwordHash = hashPassword(String(password), salt);
  user.salt = salt;
  delete s.recoveryCodes[cleanEmail];
  logAudit(cleanEmail, "Password reset", "Password was reset with a recovery code.", "info");
  return NextResponse.json({ ok: true });
}

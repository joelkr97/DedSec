import { NextRequest, NextResponse } from "next/server";
import { getStore, logAudit } from "@/lib/store";
import { supabaseMode } from "@/lib/supabase";
export async function POST(req: NextRequest) {
  const { email } = await req.json().catch(() => ({}));
  const cleanEmail = String(email || "").trim().toLowerCase();
  const s = getStore();
  const user = s.users.find((u) => u.email === cleanEmail);
  if (!user) return NextResponse.json({ error: "No account found with this email, so there is no password to reset. If this is the admin email and setup was never done, use Register to create the Super Admin account.", code: "no_account" }, { status: 404 });
  const code = String(Math.floor(100000 + Math.random() * 900000));
  s.recoveryCodes[cleanEmail] = { code, expiresAt: Date.now() + 15 * 60 * 1000 };
  logAudit(cleanEmail, "Password reset requested", "A recovery code was generated.", "info");
  if (supabaseMode() === "supabase") {
    return NextResponse.json({ ok: true, message: "If email is configured in Supabase Auth, a reset link has been sent. In demo mode the code is shown on screen instead." });
  }
  // Demo mode: no email provider is configured, so the code is returned to the
  // requester on screen (clearly labelled). In production with Supabase, use email.
  return NextResponse.json({ ok: true, demoCode: code, message: "Demo mode: no email provider is configured, so your recovery code is shown here. It expires in 15 minutes." });
}

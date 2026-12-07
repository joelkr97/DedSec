import { NextRequest, NextResponse } from "next/server";
import { getStore, logAudit } from "@/lib/store";
import { sessionUser } from "@/lib/auth";
export async function POST(req: NextRequest) {
  const { name, email, message } = await req.json().catch(() => ({}));
  if (!name || !email || !message) return NextResponse.json({ error: "Name, email and message are required." }, { status: 400 });
  const s = getStore();
  s.contacts.unshift({ id: crypto.randomUUID(), name: String(name), email: String(email), message: String(message), createdAt: new Date().toISOString() });
  logAudit(String(email), "Contact message received", `Message from ${name}.`, "info");
  return NextResponse.json({ ok: true }, { status: 201 });
}
export async function GET() {
  const user = sessionUser();
  if (!user || !["admin", "super_admin"].includes(user.role)) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  return NextResponse.json({ messages: getStore().contacts });
}

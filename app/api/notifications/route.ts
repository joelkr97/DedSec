import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { sessionUser } from "@/lib/auth";
export async function GET() {
  const user = sessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const s = getStore();
  const list = s.notifications.filter((n) => n.userEmail === user.email).slice(0, 50);
  return NextResponse.json({ notifications: list, unread: list.filter((n) => !n.read).length });
}
export async function PATCH(req: NextRequest) {
  const user = sessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await req.json().catch(() => ({}));
  const s = getStore();
  if (id === "all") s.notifications.forEach((n) => { if (n.userEmail === user.email) n.read = true; });
  else { const n = s.notifications.find((x) => x.id === id && x.userEmail === user.email); if (n) n.read = true; }
  return NextResponse.json({ ok: true });
}

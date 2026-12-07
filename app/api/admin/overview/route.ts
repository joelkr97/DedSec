import { NextResponse } from "next/server";
import { getStore, stats } from "@/lib/store";
import { sessionUser } from "@/lib/auth";
export async function GET() {
  const user = sessionUser();
  if (!user || !["admin", "super_admin"].includes(user.role)) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const s = getStore();
  return NextResponse.json({ stats: stats(), recent: [...s.complaints].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 8), audit: s.audit.slice(0, 10), users: s.users.length, sessions: s.sessions.length });
}

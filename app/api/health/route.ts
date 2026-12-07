import { NextResponse } from "next/server";
import { getStore, stats } from "@/lib/store";
import { sessionUser } from "@/lib/auth";
import { supabaseMode } from "@/lib/supabase";
export async function GET() {
  const user = sessionUser();
  const s = getStore();
  const base = { status: "ok", mode: supabaseMode(), uptimeSeconds: Math.round(process.uptime()), complaints: s.complaints.length, users: s.users.length, timestamp: new Date().toISOString() };
  if (user && ["admin", "super_admin"].includes(user.role)) {
    return NextResponse.json({ ...base, memoryMB: Math.round(process.memoryUsage().heapUsed / 1048576), sessions: s.sessions.length, auditEntries: s.audit.length, stats: stats(), recentErrors: s.audit.filter((a) => a.level === "error").slice(0, 10) });
  }
  return NextResponse.json(base);
}

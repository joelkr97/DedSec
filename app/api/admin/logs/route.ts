import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { sessionUser } from "@/lib/auth";
export async function GET() {
  const user = sessionUser();
  if (!user || !["admin", "super_admin"].includes(user.role)) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  return NextResponse.json({ logs: getStore().audit });
}

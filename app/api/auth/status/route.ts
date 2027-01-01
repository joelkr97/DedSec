import { NextResponse } from "next/server";
import { superAdminClaimed } from "@/lib/store";
import { SUPER_ADMIN_EMAIL } from "@/lib/types";
import { supabaseMode } from "@/lib/supabase";
export const dynamic = "force-dynamic";
// Lets the login/register screens show the correct next step:
// admin setup still open, or admin already exists (use Login / Forgot).
export async function GET() {
  return NextResponse.json({ adminClaimed: superAdminClaimed(), adminEmail: SUPER_ADMIN_EMAIL, mode: supabaseMode() });
}

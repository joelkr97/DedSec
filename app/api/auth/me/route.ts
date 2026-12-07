import { NextResponse } from "next/server";
import { sessionUser } from "@/lib/auth";
import { supabaseMode } from "@/lib/supabase";
export async function GET() {
  const user = sessionUser();
  return NextResponse.json({ user, mode: supabaseMode() });
}

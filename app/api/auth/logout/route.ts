import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revokeSession } from "@/lib/store";
import { SESSION_COOKIE } from "@/lib/auth";
export async function POST() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (token) revokeSession(token);
  cookies().set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return NextResponse.json({ ok: true });
}

import { NextRequest, NextResponse } from "next/server";
import { getStore, logAudit } from "@/lib/store";
import { sessionUser } from "@/lib/auth";
export async function GET() { return NextResponse.json({ media: getStore().media.filter((m) => m.published) }); }
export async function POST(req: NextRequest) {
  const user = sessionUser();
  if (!user || !["admin", "super_admin"].includes(user.role)) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const { name, url, kind } = await req.json().catch(() => ({}));
  if (!name || !url) return NextResponse.json({ error: "Name and URL are required." }, { status: 400 });
  if (String(url).length > 500000) return NextResponse.json({ error: "Image is too large. Use an image under ~500 KB in demo mode, or configure Supabase Storage." }, { status: 400 });
  const s = getStore();
  const item = { id: crypto.randomUUID(), name: String(name), url: String(url), kind: kind === "video" ? "video" as const : "image" as const, uploadedBy: user.email, createdAt: new Date().toISOString(), published: true };
  s.media.unshift(item);
  logAudit(user.email, "Media uploaded", `${item.name} added to the media library.`, "info");
  return NextResponse.json({ media: item }, { status: 201 });
}
export async function DELETE(req: NextRequest) {
  const user = sessionUser();
  if (!user || !["admin", "super_admin"].includes(user.role)) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const id = req.nextUrl.searchParams.get("id");
  const s = getStore();
  s.media = s.media.filter((m) => m.id !== id);
  logAudit(user.email, "Media deleted", `Media item ${id} was deleted.`, "warn");
  return NextResponse.json({ ok: true });
}

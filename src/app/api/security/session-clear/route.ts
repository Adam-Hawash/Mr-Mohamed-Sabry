import { NextResponse } from "next/server";
import { clearSessionCookieHeader } from "@/lib/security/session";
import { slog } from "@/lib/security/logger";
export const runtime = "nodejs";
export async function POST() {
  var res = NextResponse.json({ ok: true });
  res.headers.append("Set-Cookie", clearSessionCookieHeader("student"));
  res.headers.append("Set-Cookie", clearSessionCookieHeader("parent"));
  res.headers.append("Set-Cookie", clearSessionCookieHeader("admin"));
  res.headers.set("Cache-Control", "no-store");
  slog("security/session-clear", "sessions_cleared", { status: 200 });
  return res;
}

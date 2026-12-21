// @ts-nocheck
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { readSessions } from "@/lib/security/session";
export const dynamic = "force-dynamic";
/* (و150 التحصين) بوابة هوية الأدمن (whoami) — التحقق الحقيقي من الكوكي الموقّع
   (mg_sess_admin — HMAC من lib/security/session) مش مجرد وجود الكوكي:
   على النجاح JSON بيانات الأدمن من غير أي حقول باسورد، وبـ no-store،
   وعلى الفشل 401 unauthorized. البوابة دي اللي AdminGate بيتأكد بيها
   إن لوحة الأدمن عمرها ما بتتفتح من الكونسول/Fiber/Zustand. */
export async function GET(request) {
  try {
    var sessions = await readSessions(request);
    var adminId = "";
    for (var i = 0; i < sessions.length; i++) {
      if (sessions[i] && sessions[i].role === "admin" && sessions[i].id) {
        adminId = String(sessions[i].id);
        break;
      }
    }
    if (!adminId) {
      var deny = NextResponse.json({ error: "unauthorized" }, { status: 401 });
      deny.headers.set("Cache-Control", "no-store");
      return deny;
    }
    var a = await db.admin.findUnique({ where: { id: adminId } });
    if (!a) {
      var deny2 = NextResponse.json({ error: "unauthorized" }, { status: 401 });
      deny2.headers.set("Cache-Control", "no-store");
      return deny2;
    }
    var res = NextResponse.json({ admin: { id: a.id, email: a.email, name: a.name } });
    res.headers.set("Cache-Control", "no-store");
    return res;
  } catch (e) {
    console.error("whoami error:", e && e.message || e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

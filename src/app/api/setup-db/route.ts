import { NextResponse } from "next/server";
import { makeLibsqlClient, ensureSchema } from "@/lib/ensure-schema";
import { hasAdminSession } from "@/lib/security/session";
export async function GET(request) {
  try {
    /* (و150 التحصين) بوابة الأدمن — العملية دي إدارية: من غير جلسة أدمن حقيقية (كوكي موقّع) مرفوضة فورًا. كانت مفتوحة وقت البوتستراب لحد ما المستر بلّغ إن صاحبه فتح لوحة الأدمن من الكونسول */
    var _aidAdmin = false;
    try {
      _aidAdmin = await hasAdminSession(request);
    } catch (_eGate) {
      _aidAdmin = false;
    }
    if (!_aidAdmin) return NextResponse.json({ error: "غير مصرح — تسجيل دخول الأدمن مطلوب", code: "session" }, { status: 401 });
    var client = makeLibsqlClient();
    if (!client) return NextResponse.json({ ok: false, error: "DATABASE_URL not set" }, { status: 500 });
    var outcome = await ensureSchema(client, { force: true });
    try {
      await client.close();
    } catch (e) {
    }
    return NextResponse.json({ ok: true, missing: outcome.missing, results: outcome.results });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error.message || String(error) }, { status: 500 });
  }
}
export async function POST(request) {
  try {
    /* (و150 التحصين) بوابة الأدمن — العملية دي إدارية: من غير جلسة أدمن حقيقية (كوكي موقّع) مرفوضة فورًا */
    var _aidSetupAdmin = false;
    try {
      _aidSetupAdmin = await hasAdminSession(request);
    } catch (_eGate) {
      _aidSetupAdmin = false;
    }
    if (!_aidSetupAdmin) return NextResponse.json({ error: "غير مصرح — تسجيل دخول الأدمن مطلوب", code: "session" }, { status: 401 });
    return GET(request);
  } catch (eP) {
    return NextResponse.json({ ok: false, error: eP && eP.message ? String(eP.message) : "setup failed" }, { status: 500 });
  }
}

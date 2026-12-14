// @ts-nocheck
import { NextResponse } from "next/server";
import { rateLimitRequest, clientIp } from "@/lib/rate-limit";

/* بوابة دخول المشرفين (الخطوة الأولى) — بقى سيرفرية بالكامل.
   قبل كده الفحص كان في كود المتصفح والرقم الخاص كان في الـ bundle
   لأي حد يقرأه — دلوقتي الفحص على السيرفر بس، والعميل بيبعت الرقم
   وبياخد ok/401. متغير البيئة ADMIN_PHONE بيفضل الرقم، ومن غيره
   القيمة الأصلية بتشتغل زي ما هي. بعد نجاح البوابة العميل بيكمل
   الخطوة التانية /api/admin/login زي ما هو. */

var GATE_PHONE = String(process.env.ADMIN_PHONE || "").trim() || "55555555555";

function squash(v) {
  return String(v || "").replace(/\s+/g, "").toLowerCase();
}

export async function POST(request) {
  try {
    var blocked = rateLimitRequest(request, {
      key: "admin-gate:ip:" + clientIp(request),
      limit: 10,
      message: "محاولات كتيرة — استنى دقيقة"
    });
    if (blocked) return blocked;
    var body = {};
    try {
      body = await request.json();
    } catch (e) {
      return NextResponse.json({ ok: false, error: "طلب غير صالح" }, { status: 400 });
    }
    var phone = String(body.phone || "");
    if (!phone) {
      return NextResponse.json({ ok: false, error: "الرقم مطلوب" }, { status: 400 });
    }
    var ok = squash(phone) === squash(GATE_PHONE);
    if (!ok) {
      return NextResponse.json({ ok: false, error: "بيانات البوابة غلط" }, { status: 401 });
    }
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ ok: false, error: "خطأ في السيرفر" }, { status: 500 });
  }
}

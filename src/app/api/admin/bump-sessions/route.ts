// @ts-nocheck
import { NextResponse } from "next/server";
import { requireAdmin, bumpAdminEpoch } from "@/lib/security/session";
import { rateLimitRequest } from "@/lib/rate-limit";

export var maxDuration = 10;
export var dynamic = "force-dynamic";

/* (و140) طرد كل جلسات الأدمن فورًا — للأدمن نفسه بس:
   العصر بيزوّد واحد فأي كوكي قديم على أي جهاز بيموت في نفس اللحظة.
   ده الحل التاني لـ«حافظة الأدمن على الجهاز»: لو في شك إن جهاز تاني
   لسه فاتح لوحة الأدمن — زرار واحد وكل الجلسات ماتت. */
export async function POST(request) {
  try {
    var denied = await requireAdmin(request);
    if (denied) return denied;
    var blocked = rateLimitRequest(request, {
      key: "bump-sessions:" + "sa",
      limit: 5,
      windowMs: 60 * 1e3,
      message: "طلبات كتير أوي"
    });
    if (blocked) return blocked;
    var next = await bumpAdminEpoch();
    return NextResponse.json({
      ok: true,
      message: "كل جلسات الأدمن اتطردت — هتحتاج تسجل دخول من جديد",
      epoch: next
    });
  } catch (e) {
    return NextResponse.json({ error: "خطأ في السيرفر" }, { status: 500 });
  }
}

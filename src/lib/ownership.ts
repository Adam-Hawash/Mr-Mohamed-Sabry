// @ts-nocheck
import { db } from "@/lib/db";
import { hasAdminSession, hasStudentSession } from "@/lib/security/session";
import { normPhone } from "@/lib/validate";

/* التحصين v3 (الملكية): هوية الطالب تتقرر على السيرفر — مين مسموح له
   يقرأ/يكتب بيانات الطالب ده؟
   1) جلسة أدمن موقعة من السيرفر = مسموح (المستر بيفتح بيانات أي طالب
      من لوحة التحكم).
   2) جلسة طالب موقعة لنفس الطالب = مسموح (الطالب المسجل دخوله على
      حسابه — نفس قاعدة homework/submit و homework/result في المنصة).
   3) رقم تليفون مطابق لسجل الطالب نفسه = مسموح (الطالب بيبعت رقمه
       مع الطلب زي قاعدة /api/payments — الطالب عارف رقمه، وحد تاني
       مش هيلاقي رقم الطالب التاني مع الـ studentId بتاعه).
   غير كده = مرفوض 403. الرقم وحده أو الـ studentId وحده مش كفاية. */

export async function isOwnedStudent(request, studentId, phone) {
  try {
    if (await hasAdminSession(request)) return true;
  } catch (eA) {
    /* مش أدمن — نكمل بفحص الملكية */
  }
  var sid = String(studentId || "").slice(0, 64);
  if (sid) {
    try {
      if (await hasStudentSession(request, sid)) return true;
    } catch (eS) {
    }
  }
  var ownPhone = normPhone(phone || "");
  if (!sid || !ownPhone) return false;
  try {
    var st = await db.student.findUnique({
      where: { id: sid },
      select: { phone: true }
    });
    if (!st || !st.phone) return false;
    return normPhone(st.phone) === ownPhone;
  } catch (e) {
    return false;
  }
}

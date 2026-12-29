import { NextResponse } from "next/server";
import { storeGrade } from "@/lib/grade-names";
import { db } from "@/lib/db";
import { studentRegisterSchema, parseWith, readJson } from "@/lib/security/validate";
import { enforceRate } from "@/lib/security/rate-limit";
import { storePassword, hashPassword } from "@/lib/student-auth";
import { encPw } from "@/lib/password-vault";
export const dynamic = "force-dynamic";
export async function POST(req) {
  try {
    var rateLimited = enforceRate(req, "student-register-api", 10, 6e4);
    if (rateLimited) return rateLimited;
    var parsed = await readJson(req, 1e5);
    if (!parsed.ok) {
      return NextResponse.json({ error: "\u0637\u0644\u0628 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D" }, { status: 400 });
    }
    var check = parseWith(studentRegisterSchema, parsed.data);
    if (!check.ok) return check.res;
    var v = check.data;
    var name = v.name;
    var phone = v.phone;
    var password = v.password;
    var grade = v.grade;
    var parentName = v.parentName;
    var parentPhone = v.parentPhone;
    const cleanPhone = String(phone).trim();
    const existing = await db.student.findUnique({
      where: { phone: cleanPhone }
    });
    if (existing) {
      return NextResponse.json(
        { error: "\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062A\u0641 \u0645\u0633\u062C\u0644 \u0645\u0633\u0628\u0642\u0627\u064B\u060C \u064A\u0645\u0643\u0646\u0643 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u0628\u0627\u0634\u0631\u0629" },
        { status: 400 }
      );
    }
    const student = await db.student.create({
      data: {
        name: String(name).trim(),
        phone: cleanPhone,
        /* (و150 التحصين) تخزين صريح منسّق — كلمة السر بتظهر للمستر زي ما
           الطالب كتبها (المقارنة عند الدخول تطبيعية فأي شكل بيدخل) */
        /* (و140) bcrypt + نسخة الخزنة */
        password: hashPassword(password),
        passwordEnc: await encPw(storePassword(password)),
        /* (S-4a — توحيد الصفوف) الكتابة دايمًا بالاسم المعتمد الكامل */
        grade: storeGrade(grade || "\u062A\u0627\u0644\u062A\u0629 \u0625\u0639\u062F\u0627\u062F\u064A"),
        parentName: parentName ? String(parentName).trim() : "",
        parentPhone: parentPhone ? String(parentPhone).trim() : "",
        status: "active",
        isPaidAccess: false,
        loginCount: 1,
        lastLogin: /* @__PURE__ */ new Date()
      }
    });
    return NextResponse.json({
      success: true,
      student: {
        id: student.id,
        name: student.name,
        phone: student.phone,
        grade: student.grade,
        status: student.status,
        isPaidAccess: student.isPaidAccess
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "\u062D\u062F\u062B \u062E\u0637\u0623 \u0623\u062B\u0646\u0627\u0621 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u062D\u0633\u0627\u0628" },
      { status: 500 }
    );
  }
}

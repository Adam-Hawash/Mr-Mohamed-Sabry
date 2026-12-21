import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { notifyStudents } from "@/lib/notify";
import { gradeWhere, storeGrade } from "@/lib/grade-names";
import { hasAdminSession } from "@/lib/security/session";
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const grade = searchParams.get("grade");
    const keyword = searchParams.get("keyword");
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "20");
    const where = {};
    if (grade) where.grade = gradeWhere(grade);
    if (keyword) {
      where.OR = [
        { title: { contains: keyword } }
      ];
    }
    const [announcements, total] = await Promise.all([
      db.announcement.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize
      }),
      db.announcement.count({ where })
    ]);
    return NextResponse.json({
      announcements,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    });
  } catch (error) {
    console.error("\u0641\u0634\u0644 \u062C\u0644\u0628 \u0627\u0644\u0625\u0639\u0644\u0627\u0646\u0627\u062A:", error);
    return NextResponse.json({ error: "\u062D\u062F\u062B \u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u0633\u064A\u0631\u0641\u0631" }, { status: 500 });
  }
}
export async function POST(request) {
  try {
    /* (و150 التحصين) بوابة الأدمن — العملية دي إدارية: من غير جلسة أدمن حقيقية مرفوضة فورًا */
    var _aidAdmin = false;
    try {
      _aidAdmin = await hasAdminSession(request);
    } catch (_eGate) {
      _aidAdmin = false;
    }
    if (!_aidAdmin) return NextResponse.json({ error: "غير مصرح — تسجيل دخول الأدمن مطلوب" }, { status: 401 });
    const body = await request.json();
    const { title, content, grade } = body;
    if (!title || !content || !grade) {
      return NextResponse.json({ error: "\u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0648\u0627\u0644\u0645\u062D\u062A\u0648\u0649 \u0648\u0627\u0644\u0635\u0641 \u0645\u0637\u0644\u0648\u0628\u064A\u0646" }, { status: 400 });
    }
    const announcement = await db.announcement.create({
      /* (S-4a — توحيد الصفوف) الكتابة دايمًا بالاسم المعتمد الكامل */
      data: { title, content, grade: storeGrade(grade) }
    });
    try {
      await notifyStudents({ grade: storeGrade(String(grade || "")), type: "announcement", title: "\u{1F4E3} \u0625\u0639\u0644\u0627\u0646 \u062C\u062F\u064A\u062F: " + String(title), body: String(content || "").slice(0, 200) });
    } catch (nE) {
    }
    return NextResponse.json({ message: "\u062A\u0645 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0625\u0639\u0644\u0627\u0646 \u0628\u0646\u062C\u0627\u062D", announcement }, { status: 201 });
  } catch (error) {
    console.error("\u0641\u0634\u0644 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0625\u0639\u0644\u0627\u0646:", error);
    return NextResponse.json({ error: "\u062D\u062F\u062B \u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u0633\u064A\u0631\u0641\u0631" }, { status: 500 });
  }
}

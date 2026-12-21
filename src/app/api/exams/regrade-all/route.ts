// @ts-nocheck
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { regradeExamResult } from "@/lib/regrade-core";
import { hasAdminSession } from "@/lib/security/session";
export const runtime = "nodejs";
export const maxDuration = 300;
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
    var body = await request.json();
    var examId = body.examId;
    if (!examId) {
      return NextResponse.json({ error: "\u0645\u0641\u064A\u0634 examId" }, { status: 400 });
    }
    var limit = parseInt(String(body.limit ?? "6"), 10);
    if (isNaN(limit) || limit < 1) limit = 6;
    if (limit > 12) limit = 12;
    var rows = [];
    try {
      rows = await db.$queryRawUnsafe(
        "SELECT id FROM ExamResult WHERE examId = ? ORDER BY submittedAt ASC",
        examId
      );
    } catch (e) {
      try {
        rows = await db.$queryRawUnsafe(
          "SELECT id FROM ExamResult WHERE examId = ? ORDER BY id ASC",
          examId
        );
      } catch (e2) {
        rows = [];
      }
    }
    var total = (rows || []).length;
    var batch = (rows || []).slice(0, limit);
    var fixed = 0;
    for (var i = 0; i < batch.length; i++) {
      try {
        var outcome = await regradeExamResult(batch[i].id);
        if (outcome) fixed++;
      } catch (e) {
        console.error("[EXAM regrade-all] failed for", batch[i].id, e);
      }
    }
    return NextResponse.json({
      success: true,
      fixed,
      processed: batch.length,
      remaining: Math.max(0, total - batch.length),
      total
    });
  } catch (error) {
    console.error("Exam regrade-all error:", error);
    return NextResponse.json({ error: "Error: " + (error.message || "Unknown") }, { status: 500 });
  }
}

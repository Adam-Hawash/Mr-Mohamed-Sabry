import { NextResponse } from "next/server";
import { storePassword, hashPassword } from "@/lib/student-auth";
import { encPw } from "@/lib/password-vault";
import { storeGrade } from "@/lib/grade-names";
import { db } from "@/lib/db";
import { requireAdmin, hasAdminSession, hasStudentSession } from "@/lib/security/session";
import { slog, shortId } from "@/lib/security/logger";
export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    var selfOk = await hasStudentSession(_request, id);
    var adminOk = selfOk ? false : await hasAdminSession(_request);
    if (!selfOk && !adminOk) {
      slog("students/[id]", "deny_get_student", { status: 401, userId: shortId(id) });
      return NextResponse.json({ error: "\u0627\u0646\u062A\u0647\u062A \u0627\u0644\u062C\u0644\u0633\u0629 \u2014 \u0633\u062C\u0651\u0644 \u062F\u062E\u0648\u0644\u0643 \u0645\u0646 \u062C\u062F\u064A\u062F", code: "session" }, { status: 401 });
    }
    const student = await db.student.findUnique({
      where: { id },
      include: {
        _count: { select: { activities: true } },
        activities: {
          where: { action: "watched_video" },
          select: { details: true, createdAt: true },
          orderBy: { createdAt: "desc" },
          take: 50
        }
      }
    });
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    var safeStudent = Object.assign({}, student);
    if (!adminOk) delete safeStudent.password;
    return NextResponse.json({ student: safeStudent });
  } catch (error) {
    console.error("Student detail error:", error);
    return NextResponse.json({ error: "Failed to fetch student" }, { status: 500 });
  }
}
export async function PUT(request, { params }) {
  try {
    var putDenied = await requireAdmin(request);
    if (putDenied) return putDenied;
    const { id } = await params;
    const body = await request.json();
    const { name, phone, grade, status, isPaidAccess } = body;
    const existing = await db.student.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    const updateData = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (grade) updateData.grade = storeGrade(grade);
    if (status) updateData.status = status;
    if (typeof isPaidAccess === "boolean") updateData.isPaidAccess = isPaidAccess;
    if (typeof body.allowAllDevices === "boolean") updateData.allowAllDevices = body.allowAllDevices;
        /* (و158) تغيير كلمة السر من اللوحة — نمط ماث جينيس بطلب المستر
       «انا عاوز كل الباسوردات مظبوطة زي في ماث جينيس»: الأدمن يحط كلمة
       جديدة للطالب اللي كلمته متخزنة حاش من نسخة قديمة — بتتخزن حاش
       bcrypt للتحقق + نسخة AES للعرض فتظهر في اللوحة فورًا وتتنسخ عادي */
    /* (و159) تصليح و158 — نمط ماث جينيس بالحرف زي منصة مستر شريف:
       حاش bcrypt للمقارنة (hashPassword) + نسخة AES للنص المنسّق
       (storePassword) — عمود password مفيهوش نص صريح أبدًا */
    if (typeof body.password === "string" && body.password.trim()) {
      var newPw = String(body.password).trim();
      if (newPw.length < 4) {
        return NextResponse.json({ error: "\u0643\u0644\u0645\u0629 \u0627\u0644\u0633\u0631 \u0644\u0627\u0632\u0645 4 \u062D\u0631\u0648\u0641 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644" }, { status: 400 });
      }
      updateData.password = hashPassword(newPw);
      updateData.passwordEnc = await encPw(storePassword(newPw));
    }
if (body.resetDevice === true) {
      updateData.deviceId = "";
      updateData.deviceFp = "";
      updateData.deviceTraits = "";
      updateData.creationDeviceId = "";
      updateData.creationDeviceFp = "";
    }
    if (typeof body.bindDevice === "string" && body.bindDevice) {
      updateData.deviceId = body.bindDevice;
      updateData.creationDeviceId = body.bindDevice;
      if (typeof body.bindDeviceFp === "string" && body.bindDeviceFp) {
        updateData.deviceFp = body.bindDeviceFp;
        updateData.creationDeviceFp = body.bindDeviceFp;
      }
      if (typeof body.bindDeviceTraits === "string" && body.bindDeviceTraits.length <= 4e3) {
        updateData.deviceTraits = body.bindDeviceTraits;
      }
      if (typeof body.bindDeviceType === "string" && ["mobile", "tablet", "computer"].indexOf(body.bindDeviceType) !== -1) {
        updateData.deviceType = body.bindDeviceType;
      }
      if (existing.allowAllDevices === true) updateData.allowAllDevices = false;
    }
    const student = await db.student.update({
      where: { id },
      data: updateData
    });
    if (status && status !== existing.status) {
      await db.studentActivity.create({
        data: { studentId: id, action: "status_changed_to_" + status, details: "Status changed from " + existing.status + " to " + status }
      });
    }
    if (updateData.creationDeviceId && updateData.creationDeviceId !== existing.creationDeviceId) {
      try {
        await db.studentActivity.create({
          data: { studentId: id, action: "device_manual_bind", details: "\u0627\u0644\u0645\u0633\u062A\u0631 \u0631\u0628\u0637 \u0627\u0644\u062D\u0633\u0627\u0628 \u064A\u062F\u0648\u064A\u064B\u0627 \u0628\u062C\u0647\u0627\u0632 \u062C\u062F\u064A\u062F \u0645\u0646 \u0644\u0648\u062D\u0629 \u0627\u0644\u062A\u062D\u0643\u0645 \u2014 \u0627\u0644\u062C\u0647\u0627\u0632 \u062F\u0647 \u0628\u0642\u0649 \u062C\u0647\u0627\u0632 \u0627\u0644\u062D\u0633\u0627\u0628" }
        });
      } catch (e) {
      }
    } else if (body.resetDevice === true) {
      try {
        await db.studentActivity.create({
          data: { studentId: id, action: "device_unlinked", details: "\u0627\u0644\u0645\u0633\u062A\u0631 \u0641\u0643 \u0631\u0628\u0637 \u0627\u0644\u062C\u0647\u0627\u0632 \u2014 \u0623\u0648\u0644 \u062C\u0647\u0627\u0632 \u064A\u0633\u062C\u0644 \u062F\u062E\u0648\u0644 \u0628\u0639\u062F \u0643\u062F\u0647 \u0647\u064A\u0628\u0642\u0649 \u0647\u0648 \u062C\u0647\u0627\u0632 \u0627\u0644\u062D\u0633\u0627\u0628" }
        });
      } catch (e) {
      }
    }
    return NextResponse.json({ message: "Student updated", student });
  } catch (error) {
    console.error("Student update error:", error);
    return NextResponse.json({ error: "Failed to update student" }, { status: 500 });
  }
}
export async function DELETE(request, { params }) {
  try {
    var delDenied = await requireAdmin(request);
    if (delDenied) return delDenied;
    const { id } = await params;
    const existing = await db.student.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    var studentTables = [
      "StudentActivity",
      "ExamResult",
      "HomeworkResult",
      "VideoProgress",
      "VideoAccess",
      "Payment",
      "Notification",
      "Discussion",
      "Complaint",
      "ChallengeEntry",
      "ChallengeAttempt",
      "FlashcardScore",
      "BattlePlayer"
    ];
    for (var ti = 0; ti < studentTables.length; ti++) {
      try {
        await db.$executeRawUnsafe("DELETE FROM " + studentTables[ti] + " WHERE studentId = ?", id);
      } catch (e) {
        console.error("Cascade cleanup on student delete (" + studentTables[ti] + "):", e);
      }
    }
    try {
      await db.$executeRawUnsafe("DELETE FROM PlayTicket WHERE studentId = ?", id);
    } catch (e) {
      console.error("Cascade cleanup on student delete (PlayTicket):", e);
    }
    var parentIds = [];
    try {
      var pRows = await db.$queryRawUnsafe("SELECT id FROM Parent WHERE studentId = ?", id);
      parentIds = (pRows || []).map(function(r) {
        return String(r.id);
      }).filter(Boolean);
    } catch (e) {
      console.error("Cascade cleanup on student delete (Parent lookup):", e);
    }
    try {
      if (parentIds.length > 0) {
        var ph = parentIds.map(function() {
          return "?";
        }).join(",");
        await db.$executeRawUnsafe.apply(db, ["DELETE FROM ParentStudent WHERE studentId = ? OR parentId IN (" + ph + ")", id].concat(parentIds));
      } else {
        await db.$executeRawUnsafe("DELETE FROM ParentStudent WHERE studentId = ?", id);
      }
    } catch (e) {
      console.error("Cascade cleanup on student delete (ParentStudent):", e);
    }
    try {
      await db.$executeRawUnsafe("DELETE FROM Parent WHERE studentId = ?", id);
    } catch (e) {
      console.error("Cascade cleanup on student delete (Parent):", e);
    }
    await db.student.delete({ where: { id } });
    return NextResponse.json({ message: "Student deleted" });
  } catch (error) {
    console.error("Student delete error:", error);
    return NextResponse.json({ error: "Failed to delete student" }, { status: 500 });
  }
}

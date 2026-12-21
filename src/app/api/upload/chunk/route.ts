// @ts-nocheck
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hasAdminSession, readSessions } from "@/lib/security/session";
import { enforceRate } from "@/lib/security/rate-limit";
export const runtime = "nodejs";
export const maxDuration = 120;
var MAX_CHUNK_BYTES = 5 * 1024 * 1024;
var MAX_TOTAL_BYTES = 120 * 1024 * 1024;
var MAX_CHUNKS = 150;
var _tableReady = null;
/* (و150 التحصين) بصمة خبيثة — HTML/SVG/تنفيذيات مرفوضة مهما ادّعى المُرسل،
   عشان ملف الواجب/الصورة ما يبقاش وسيلة كود في المنصة */
function looksDangerous(buf, declaredType) {
  try {
    var t = String(declaredType || "").toLowerCase();
    if (t.indexOf("image/svg") !== -1 || t.indexOf("text/html") !== -1 || t.indexOf("application/xhtml") !== -1) return true;
    if (!buf || buf.length < 4) return false;
    var head = buf.subarray ? buf.subarray(0, 300).toString("latin1").toLowerCase() : Buffer.from(buf).subarray(0, 300).toString("latin1").toLowerCase();
    if (head.indexOf("<svg") !== -1) return true;
    if (head.indexOf("<!doctype html") !== -1 || head.indexOf("<html") !== -1) return true;
    if (head.indexOf("<?php") !== -1) return true;
    if (head.charCodeAt(0) === 0x4d && head.charCodeAt(1) === 0x5a) return true; /* MZ — PE/EXE */
    if (head.charCodeAt(0) === 0x7f && head.charCodeAt(1) === 0x45 && head.charCodeAt(2) === 0x4c && head.charCodeAt(3) === 0x46) return true; /* ELF */
    if (head.indexOf("#!/") === 0) return true; /* shebang script */
  } catch (e) {
  }
  return false;
}
/* (و150 التحصين) بوابة التصريح للرفع: التصنيفات الإدارية (صور/أشكال امتحانات/
   فيديوهات/كتب/أي حاجة تانية) = جلسة أدمن حقيقية موقّعة، وحل الواجبات
   (homework-answers) = رقم طالب مسجل في الهيدر X-My-Phone — الرفع كان
   مفتوح لأي حد من غير أي تسجيل دخول وده كان أهم ثغرة بلّغ عنها المستر */
async function authorizeUpload(category, request) {
  var cat = String(category || "general").toLowerCase();
  if (cat === "homework-answers") {
    /* (و150 التحصين) جلسة الطالب الموقّعة أولًا — تسجيل الدخول بيبعت كوكي موقّع */
    try {
      var sessions = await readSessions(request);
      for (var i = 0; i < sessions.length; i++) {
        if (sessions[i] && sessions[i].role === "student" && sessions[i].id) return null;
      }
    } catch (eS) {
    }
    /* الاحتياط: رقم الطالب المسجل في الهيدر X-My-Phone (عملاء قديمة) */
    var ph = "";
    try {
      ph = String(request.headers.get("x-my-phone") || "").trim();
    } catch (eH) {
    }
    if (!ph) {
      return NextResponse.json({ error: "غير مصرح — تسجيل دخول الطالب مطلوب لحل الواجبات" }, { status: 403 });
    }
    try {
      var st = await db.student.findFirst({ where: { phone: ph } });
      if (!st) {
        return NextResponse.json({ error: "غير مصرح — رقم الطالب مش مسجل في المنصة" }, { status: 403 });
      }
    } catch (eDb) {
      return NextResponse.json({ error: "غير مصرح — تعذّر التحقق من هوية الطالب" }, { status: 403 });
    }
    return null;
  }
  var adminOk = false;
  try {
    adminOk = await hasAdminSession(request);
  } catch (eA) {
    adminOk = false;
  }
  if (!adminOk) {
    return NextResponse.json({ error: "غير مصرح — تسجيل دخول الأدمن مطلوب" }, { status: 401 });
  }
  return null;
}
function ensureChunkTable() {
  if (!_tableReady) {
    _tableReady = (async function() {
      try {
        await db.$executeRawUnsafe(
          `CREATE TABLE IF NOT EXISTS UploadChunk (id TEXT PRIMARY KEY, "uploadId" TEXT NOT NULL, "chunkIndex" INTEGER NOT NULL, "totalChunks" INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL DEFAULT '', "fileName" TEXT NOT NULL DEFAULT '', category TEXT NOT NULL DEFAULT 'general', "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)`
        );
      } catch (e) {
      }
      try {
        await db.$executeRawUnsafe('CREATE UNIQUE INDEX IF NOT EXISTS UploadChunk_uploadId_chunkIndex_key ON UploadChunk ("uploadId", "chunkIndex")');
      } catch (e) {
      }
      try {
        await db.$executeRawUnsafe('CREATE INDEX IF NOT EXISTS UploadChunk_uploadId_idx ON UploadChunk ("uploadId")');
      } catch (e) {
      }
    })();
  }
  return _tableReady;
}
var _lastCleanup = 0;
async function cleanupStale() {
  var now = Date.now();
  if (now - _lastCleanup < 10 * 60 * 1e3) return;
  _lastCleanup = now;
  try {
    await db.$executeRawUnsafe("DELETE FROM UploadChunk WHERE createdAt < datetime('now', '-3 hours')");
  } catch (e) {
  }
}
function guessMime(fileName, fallback) {
  var f = String(fileName || "").toLowerCase();
  if (f.indexOf(".pdf") !== -1) return "application/pdf";
  if (f.indexOf(".png") !== -1) return "image/png";
  if (f.indexOf(".webp") !== -1) return "image/webp";
  if (f.indexOf(".gif") !== -1) return "image/gif";
  if (f.indexOf(".jpg") !== -1 || f.indexOf(".jpeg") !== -1) return "image/jpeg";
  if (f.indexOf(".webm") !== -1) return "video/webm";
  if (f.indexOf(".mp4") !== -1) return "video/mp4";
  if (f.indexOf(".mov") !== -1) return "video/quicktime";
  if (f.indexOf(".m4a") !== -1) return "audio/mp4";
  if (f.indexOf(".mp3") !== -1) return "audio/mpeg";
  if (f.indexOf(".wav") !== -1) return "audio/wav";
  if (f.indexOf(".doc") !== -1) return "application/msword";
  if (f.indexOf(".docx") !== -1) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  return fallback || "application/octet-stream";
}
var _assembling = {};
async function tryAssemble(uploadId, fileName, category) {
  if (_assembling[uploadId]) return null;
  _assembling[uploadId] = true;
  try {
    var rows = await db.$queryRawUnsafe(
      'SELECT "chunkIndex", data, "totalChunks", "fileName" FROM UploadChunk WHERE "uploadId" = ? ORDER BY "chunkIndex" ASC',
      uploadId
    );
    if (!rows || rows.length === 0) return { error: "\u0645\u0641\u064A\u0634 \u0623\u062C\u0632\u0627\u0621 \u0645\u062D\u0641\u0648\u0638\u0629 \u0644\u0644\u0631\u0641\u0639 \u062F\u0647 \u2014 \u0627\u0628\u062F\u0623 \u0645\u0646 \u0627\u0644\u0623\u0648\u0644" };
    var total = parseInt(String(rows[0].totalChunks || 0), 10) || rows.length;
    if (rows.length < total) return null;
    var have = {};
    for (var i = 0; i < rows.length; i++) {
      have[parseInt(String(rows[i].chunkIndex), 10)] = String(rows[i].data || "");
    }
    var b64Parts = [];
    for (var ci = 0; ci < total; ci++) {
      var p = have[ci];
      if (p == null) return null;
      b64Parts.push(p);
    }
    var b64 = b64Parts.join("");
    var safeName = String(fileName || rows[0].fileName || "upload");
    var mime = guessMime(safeName, "");
    var buf;
    try {
      buf = Buffer.from(b64, "base64");
    } catch (e) {
      try {
        await db.$executeRawUnsafe('DELETE FROM UploadChunk WHERE "uploadId" = ?', uploadId);
      } catch (e2) {
      }
      return { error: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u0644\u0641 \u062A\u0627\u0644\u0641\u0629 \u2014 \u062C\u0631\u0628 \u062A\u0627\u0646\u064A" };
    }
    var sizeTotal = buf.length;
    if (sizeTotal <= 0) {
      try {
        await db.$executeRawUnsafe('DELETE FROM UploadChunk WHERE "uploadId" = ?', uploadId);
      } catch (e2) {
      }
      return { error: "\u0627\u0644\u0645\u0644\u0641 \u0641\u0627\u0636\u064A \u2014 \u062C\u0631\u0628 \u062A\u0627\u0646\u064A" };
    }
    if (sizeTotal > MAX_TOTAL_BYTES) {
      try {
        await db.$executeRawUnsafe('DELETE FROM UploadChunk WHERE "uploadId" = ?', uploadId);
      } catch (e) {
      }
      return { error: "\u0627\u0644\u0645\u0644\u0641 \u0623\u0643\u0628\u0631 \u0645\u0646 \u0627\u0644\u062D\u062F \u0627\u0644\u0645\u0633\u0645\u0648\u062D (" + Math.round(MAX_TOTAL_BYTES / 1024 / 1024) + " \u0645\u064A\u062C\u0627)" };
    }
    var mediaId = crypto.randomUUID().replace(/[^a-zA-Z0-9-]/g, "");
    await db.media.create({
      data: {
        id: mediaId,
        filename: safeName,
        filePath: "/api/files/" + mediaId,
        fileType: mime,
        fileSize: String(sizeTotal),
        data: b64,
        category: String(category || "general").substring(0, 32)
      }
    });
    try {
      await db.$executeRawUnsafe('DELETE FROM UploadChunk WHERE "uploadId" = ?', uploadId);
    } catch (e) {
    }
    return {
      done: true,
      filePath: "/api/files/" + mediaId,
      fileType: mime,
      filename: safeName,
      size: sizeTotal
    };
  } catch (e) {
    console.error("[upload/chunk] assemble error:", e && e.message);
    return { error: "\u0641\u0634\u0644 \u062A\u062C\u0645\u064A\u0639 \u0627\u0644\u0645\u0644\u0641: " + String(e && e.message || e) };
  } finally {
    delete _assembling[uploadId];
  }
}
export async function POST(request) {
  try {
    /* (و150 التحصين) حد معدل على الرفع — 300 نداء/دقيقة لكل IP */
    var _upBlocked = enforceRate(request, "upload-ip", 300, 60000);
    if (_upBlocked) return _upBlocked;
    await ensureChunkTable();
    cleanupStale();
    var contentType = request.headers.get("content-type") || "";
    if (contentType.indexOf("application/json") !== -1) {
      var jbody = await request.json().catch(function() {
        return null;
      });
      if (jbody && jbody.finalize) {
        var fUp = String(jbody.uploadId || "").substring(0, 80);
        if (!fUp) return NextResponse.json({ error: "uploadId \u0645\u0637\u0644\u0648\u0628" }, { status: 400 });
        var fRows = await db.$queryRawUnsafe(
          'SELECT "fileName", category FROM UploadChunk WHERE "uploadId" = ? LIMIT 1',
          fUp
        );
        var fCat = String(jbody.category || fRows[0] && fRows[0].category || "general");
        /* (و150 التحصين) التصريح قبل الإتمام — الجلسة الموقعة أو هوية الطالب */
        var fAuthErr = await authorizeUpload(fCat, request);
        if (fAuthErr) return fAuthErr;
        var fRes = await tryAssemble(fUp, String(jbody.fileName || fRows[0] && fRows[0].fileName || ""), fCat);
        if (!fRes) return NextResponse.json({ done: false, received: 0, message: "\u0627\u0644\u0623\u062C\u0632\u0627\u0621 \u0644\u0633\u0647 \u0646\u0627\u0642\u0635\u0629" });
        if (fRes.error) return NextResponse.json({ error: fRes.error }, { status: 400 });
        return NextResponse.json(fRes);
      }
      return NextResponse.json({ error: "\u0637\u0644\u0628 \u063A\u064A\u0631 \u0645\u0641\u0647\u0648\u0645" }, { status: 400 });
    }
    var fd = await request.formData();
    var file = fd.get("file");
    var uploadId = String(fd.get("uploadId") || "").substring(0, 80);
    var chunkIndex = parseInt(String(fd.get("chunkIndex") || "0"), 10);
    var totalChunks = parseInt(String(fd.get("totalChunks") || "1"), 10);
    var fileName = String(fd.get("fileName") || file && file.name || "upload");
    var category = String(fd.get("category") || "general").substring(0, 32);
    /* (و150 التحصين) بوابة التصريح قبل تخزين أي بايت — جلسة أدمن للتصنيفات
       الإدارية، وهوية الطالب المسجل لحل الواجبات */
    var _authErr = await authorizeUpload(category, request);
    if (_authErr) return _authErr;
    if (!uploadId || !/^[\w-]{6,80}$/.test(uploadId)) {
      return NextResponse.json({ error: "uploadId \u063A\u064A\u0631 \u0635\u0627\u0644\u062D" }, { status: 400 });
    }
    if (isNaN(chunkIndex) || chunkIndex < 0 || chunkIndex >= MAX_CHUNKS) {
      return NextResponse.json({ error: "\u0631\u0642\u0645 \u0627\u0644\u062C\u0632\u0621 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D" }, { status: 400 });
    }
    if (isNaN(totalChunks) || totalChunks < 1 || totalChunks > MAX_CHUNKS) {
      return NextResponse.json({ error: "\u0639\u062F\u062F \u0627\u0644\u0623\u062C\u0632\u0627\u0621 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D" }, { status: 400 });
    }
    if (chunkIndex >= totalChunks) {
      return NextResponse.json({ error: "\u0631\u0642\u0645 \u0627\u0644\u062C\u0632\u0621 \u0623\u0643\u0628\u0631 \u0645\u0646 \u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0623\u062C\u0632\u0627\u0621" }, { status: 400 });
    }
    if (!file || !(file.size > 0)) {
      return NextResponse.json({ error: "\u0627\u0644\u062C\u0632\u0621 \u0641\u0627\u0636\u064A \u2014 \u062C\u0631\u0628 \u062A\u0627\u0646\u064A" }, { status: 400 });
    }
    if (file.size > MAX_CHUNK_BYTES) {
      return NextResponse.json({ error: "\u0627\u0644\u062C\u0632\u0621 \u0623\u0643\u0628\u0631 \u0645\u0646 \u0627\u0644\u062D\u062F \u0627\u0644\u0645\u0633\u0645\u0648\u062D \u2014 \u0642\u0644\u0651\u0644 \u062D\u062C\u0645 \u0627\u0644\u062C\u0632\u0621" }, { status: 400 });
    }
    var ab = await file.arrayBuffer();
    var u8 = new Uint8Array(ab);
    var rawBuf = Buffer.from(u8);
    /* (و150 التحصين) بصمة خبيثة على أول جزء — HTML/SVG/تنفيذيات مرفوضة */
    if (chunkIndex === 0 && looksDangerous(rawBuf, String(file.type || ""))) {
      try {
        await db.$executeRawUnsafe('DELETE FROM UploadChunk WHERE "uploadId" = ?', uploadId);
      } catch (eDel) {
      }
      return NextResponse.json({ error: "الملف مرفوض — نوع الملف ده مسموحوش لأمان المنصة" }, { status: 400 });
    }
    var b64 = rawBuf.toString("base64");
    await db.$executeRawUnsafe(
      'INSERT INTO UploadChunk (id, "uploadId", "chunkIndex", "totalChunks", data, "fileName", category, "createdAt") VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP) ON CONFLICT("uploadId", "chunkIndex") DO UPDATE SET data = excluded.data, "totalChunks" = excluded."totalChunks", "fileName" = excluded."fileName", category = excluded.category',
      crypto.randomUUID(),
      uploadId,
      chunkIndex,
      totalChunks,
      b64,
      fileName,
      category
    );
    var countRows = await db.$queryRawUnsafe(
      'SELECT COUNT(*) AS n FROM UploadChunk WHERE "uploadId" = ?',
      uploadId
    );
    var received = parseInt(String(countRows[0] && countRows[0].n || 0), 10);
    if (received < totalChunks) {
      return NextResponse.json({ done: false, received, totalChunks });
    }
    var res = await tryAssemble(uploadId, fileName, category);
    if (!res) {
      return NextResponse.json({ done: false, received, totalChunks });
    }
    if (res.error) return NextResponse.json({ error: res.error }, { status: 400 });
    return NextResponse.json(res);
  } catch (error) {
    console.error("[upload/chunk] error:", error);
    return NextResponse.json({ error: "Error: " + (error && error.message ? error.message : "Unknown") }, { status: 500 });
  }
}

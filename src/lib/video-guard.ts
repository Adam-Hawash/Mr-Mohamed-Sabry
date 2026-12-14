import crypto from "crypto";
import { db } from "@/lib/db";

/* سر توقيع توكنات الفيديو — بقى من متغير البيئة VIDEO_TOKEN_SECRET لو
   متضبط، وإلا بيتولّد عشوائي قوي (32 bytes) ويتخزن في قاعدة البيانات
   (siteConfig) — مفيش أي سر مكتوب في الكود (الكود عمومي على GitHub).
   أول مرة بعد النشر بيتم دوران السر: التوكنات القديمة (عمرها ساعتين
   كحد أقصى) بتقع والمستخدم يظبط نفسه بتحديث الصفحة — تأثير لحظي فقط. */

var _videoSecretCache = "";
var _videoSecretChecked = false;

export async function getVideoTokenSecret() {
  if (_videoSecretChecked && _videoSecretCache) return _videoSecretCache;
  var envSecret = String(process.env.VIDEO_TOKEN_SECRET || "");
  if (envSecret.length >= 32) {
    _videoSecretCache = envSecret;
    _videoSecretChecked = true;
    return envSecret;
  }
  try {
    var row = null;
    try {
      row = await db.siteConfig.findUnique({ where: { key: "video_token_secret" } });
    } catch (e0) {}
    if (row && row.value && String(row.value).length >= 32) {
      _videoSecretCache = String(row.value);
      _videoSecretChecked = true;
      return _videoSecretCache;
    }
    var rnd = crypto.randomBytes(32).toString("hex");
    try {
      await db.siteConfig.upsert({
        where: { key: "video_token_secret" },
        update: { value: rnd },
        create: { key: "video_token_secret", value: rnd },
      });
      _videoSecretCache = rnd;
    } catch (e1) {
      try {
        var row2 = await db.siteConfig.findUnique({ where: { key: "video_token_secret" } });
        if (row2 && row2.value) _videoSecretCache = String(row2.value);
        else _videoSecretCache = rnd;
      } catch (e2) {
        _videoSecretCache = rnd;
      }
    }
  } catch (e) {
    _videoSecretCache = crypto.randomBytes(32).toString("hex");
  }
  _videoSecretChecked = true;
  return _videoSecretCache;
}

export async function signVideoToken(mediaId, requesterId, ttlSeconds = 60 * 60 * 2) {
  const secret = await getVideoTokenSecret();
  const payload = { f: mediaId, s: requesterId, exp: Date.now() + ttlSeconds * 1e3 };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  return body + "." + sig;
}

export async function verifyVideoToken(token, mediaId, requesterId) {
  if (!token) return false;
  const parts = String(token).split(".");
  if (parts.length !== 2) return false;
  const [body, sig] = parts;
  const secret = await getVideoTokenSecret();
  const expected = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  if (sig.length !== expected.length) return false;
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
    const payload = JSON.parse(Buffer.from(body, "base64url").toString());
    return payload.f === mediaId && payload.s === requesterId && payload.exp > Date.now();
  } catch {
    return false;
  }
}
export function getYouTubeId(url) {
  if (!url) return null;
  const m = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/|live\/))([\w-]{11})/);
  return m ? m[1] : null;
}
export function mediaIdFromPath(filePath) {
  const m = String(filePath || "").match(/\/api\/files\/([\w-]+)/);
  return m ? m[1] : "";
}
export async function isAdmin(adminId) {
  if (!adminId) return false;
  try {
    const a = await db.admin.findUnique({ where: { id: String(adminId) } });
    return Boolean(a);
  } catch {
    return false;
  }
}
var _ticketTableReady = false;
export async function ensurePlayTicketTable(force = false) {
  if (_ticketTableReady && !force) return;
  try {
    await db.$executeRawUnsafe(
      'CREATE TABLE IF NOT EXISTS PlayTicket (id TEXT PRIMARY KEY, videoId TEXT NOT NULL, studentId TEXT DEFAULT "", createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, expiresAt DATETIME NOT NULL, consumed INTEGER NOT NULL DEFAULT 0)'
    );
    _ticketTableReady = true;
  } catch (e) {
    console.error("ensurePlayTicketTable error:", e);
  }
}
var _videoTableReady = false;
export async function ensureVideoTable(force = false) {
  if (_videoTableReady && !force) return;
  try {
    await db.$executeRawUnsafe(
      'CREATE TABLE IF NOT EXISTS Video (id TEXT PRIMARY KEY, title TEXT NOT NULL, url TEXT DEFAULT "", filePath TEXT DEFAULT "", fileType TEXT DEFAULT "", thumbnail TEXT DEFAULT "", grade TEXT NOT NULL, price REAL DEFAULT 0, createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)'
    );
    var cols = [
      ["url", "TEXT", "DEFAULT ''"],
      ["filePath", "TEXT", "DEFAULT ''"],
      ["fileType", "TEXT", "DEFAULT ''"],
      ["thumbnail", "TEXT", "DEFAULT ''"],
      ["price", "REAL", "DEFAULT 0"],
      // (2026-و106) الدرس متعدد الفيديوهات — ترميم ترميمي لنفس السبب
      ["groupKey", "TEXT", "DEFAULT ''"],
      ["orderIndex", "INTEGER", "DEFAULT 0"],
      // (2026-د) مدة الفيديو بالثواني — بادج ⏱ على كروت الفيديوهات
      ["durationSec", "INTEGER", "DEFAULT 0"],
      // (2026-ص) ترتيب الدروس اليدوي — المستر يرتب ب▲▼ من لوحة التحكم
      ["sortIndex", "INTEGER", "DEFAULT 0"]
    ];
    for (var i = 0; i < cols.length; i++) {
      try {
        await db.$executeRawUnsafe("ALTER TABLE Video ADD COLUMN " + cols[i][0] + " " + cols[i][1] + " " + cols[i][2]);
      } catch (eCol) {
      }
    }
    _videoTableReady = true;
  } catch (e) {
    console.error("ensureVideoTable error:", e);
  }
}
export async function getStudentAnyStatus(studentId) {
  if (!studentId) return null;
  try {
    return await db.student.findUnique({ where: { id: String(studentId) } });
  } catch {
    return null;
  }
}
export async function getActiveStudent(studentId) {
  const s = await getStudentAnyStatus(studentId);
  return s && (s.status === "approved" || s.status === "paid" || s.status === "active") ? s : null;
}
export async function computePlayback(videoId, studentId) {
  const video = await db.video.findUnique({ where: { id: videoId } });
  if (!video) return { ok: false, code: 404, reason: "\u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F" };
  const isFree = !video.price || Number(video.price) <= 0;
  if (isFree) return { ok: true, code: 200, reason: "free", video };
  if (!studentId) return { ok: false, code: 401, reason: "\u0633\u062C\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0627\u0644\u0623\u0648\u0644" };
  const student = await getActiveStudent(studentId);
  if (!student) return { ok: false, code: 401, reason: "\u0627\u0644\u062D\u0633\u0627\u0628 \u063A\u064A\u0631 \u0645\u0641\u0639\u0644" };
  try {
    const access = await db.videoAccess.findUnique({
      where: { videoId_studentId: { videoId, studentId } }
    });
    if (access) return { ok: true, code: 200, reason: "granted", video };
    const payment = await db.payment.findFirst({
      where: { studentId, videoId, status: "approved" }
    });
    if (payment) return { ok: true, code: 200, reason: "paid", video };
  } catch {
  }
  return { ok: false, code: 402, reason: "\u0645\u062D\u062A\u0627\u062C \u062A\u0633\u062F\u064A\u062F \u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u062F\u0647 \u0627\u0644\u0623\u0648\u0644" };
}
export const SEQ_UNLOCK_RATIO = 0.97;
export async function isSequenceLockEnabled() {
  try {
    const row = await db.siteConfig.findUnique({ where: { key: "video_sequence_lock" } });
    return String(row && row.value || "1") !== "0";
  } catch (e) {
    return true;
  }
}
export async function checkSequentialUnlock(videoId, studentId) {
  if (!studentId) return { ok: true };
  try {
    if (!await isSequenceLockEnabled()) return { ok: true };
  } catch (e) {
  }
  try {
    const video = await db.video.findUnique({ where: { id: videoId } });
    if (!video) return { ok: true };
    const gradeVideos = await db.video.findMany({
      where: { grade: video.grade },
      orderBy: [{ sortIndex: "asc" }, { createdAt: "desc" }],
      select: { id: true, title: true, url: true, filePath: true, fileType: true, price: true, groupKey: true, orderIndex: true }
    });
    var gkOf = function(v) {
      return String(v && v.groupKey || "");
    };
    var plansByVideo = {};
    var myGroup = "";
    try {
      var sgRows = await db.$queryRawUnsafe("SELECT groupId FROM Student WHERE id = ? LIMIT 1", studentId);
      if (sgRows && sgRows.length > 0) myGroup = String(sgRows[0].groupId || "");
    } catch (e) {
    }
    try {
      var schedRows = await db.$queryRawUnsafe("SELECT videoId, groupId, unlockAt FROM VideoGroupSchedule");
      for (var ri = 0; ri < (schedRows || []).length; ri++) {
        var sRow = schedRows[ri];
        var sVid = String(sRow.videoId || "");
        if (!plansByVideo[sVid]) plansByVideo[sVid] = [];
        plansByVideo[sVid].push({ groupId: String(sRow.groupId || ""), unlockAt: sRow.unlockAt ? String(sRow.unlockAt) : null });
      }
    } catch (e) {
    }
    var groupVisible = function(vid) {
      var plans = plansByVideo[vid];
      if (!plans || plans.length === 0) return true;
      if (!myGroup) return false;
      for (var pi = 0; pi < plans.length; pi++) {
        if (plans[pi].groupId !== myGroup) continue;
        if (!plans[pi].unlockAt) return true;
        var t = new Date(plans[pi].unlockAt).getTime();
        if (isNaN(t)) return true;
        return Date.now() >= t;
      }
      return false;
    };
    var hiddenBySchedule = {};
    try {
      var vsRows = await db.$queryRawUnsafe("SELECT videoId, hiddenStudentIds FROM VideoSchedule");
      for (var vi = 0; vi < (vsRows || []).length; vi++) {
        var vRow = vsRows[vi];
        var hiddenIds = [];
        try {
          hiddenIds = JSON.parse(String(vRow.hiddenStudentIds || "[]"));
        } catch (e) {
        }
        if (hiddenIds.indexOf(String(studentId)) !== -1) hiddenBySchedule[String(vRow.videoId || "")] = true;
      }
    } catch (e) {
    }
    var hiddenByLesson = {};
    try {
      var lhRows = await db.$queryRawUnsafe("SELECT groupKey, studentIds FROM LessonHide");
      for (var li = 0; li < (lhRows || []).length; li++) {
        var lRow = lhRows[li];
        var lIds = [];
        try {
          lIds = JSON.parse(String(lRow.studentIds || "[]"));
        } catch (e) {
        }
        if (lIds.indexOf(String(studentId)) !== -1) hiddenByLesson[String(lRow.groupKey || "")] = true;
      }
    } catch (e) {
    }
    var visibleToStudent = function(vid) {
      if (hiddenBySchedule[vid]) return false;
      return groupVisible(vid);
    };
    var visibleVideo = function(v) {
      if (!visibleToStudent(v.id)) return false;
      var k = gkOf(v);
      if (k && hiddenByLesson[k]) return false;
      return true;
    };
    var targetRow = null;
    for (var ti = 0; ti < gradeVideos.length; ti++) {
      if (gradeVideos[ti].id === videoId) {
        targetRow = gradeVideos[ti];
        break;
      }
    }
    if (targetRow) {
      if (hiddenBySchedule[videoId]) {
        return { ok: false, code: 403, reason: "\u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u062F\u0647 \u0645\u0634 \u0645\u062A\u0627\u062D \u0644\u064A\u0643 \u062D\u0627\u0644\u064A\u0627\u064B \u2014 \u0627\u062A\u062D\u0630\u0641 \u0645\u0646 \u0642\u0627\u064A\u0645\u062A\u0643" };
      }
      var tgk = gkOf(targetRow);
      if (tgk && hiddenByLesson[tgk]) {
        return { ok: false, code: 403, reason: "\u0627\u0644\u062F\u0631\u0633 \u062F\u0647 \u0645\u0634 \u0645\u062A\u0627\u062D \u0644\u064A\u0643 \u062D\u0627\u0644\u064A\u0627\u064B \u2014 \u0627\u062A\u062D\u0630\u0641 \u0645\u0646 \u0642\u0627\u064A\u0645\u062A\u0643" };
      }
    }
    var ratioOf = {};
    try {
      var progRows = await db.videoProgress.findMany({
        where: { studentId: String(studentId) },
        select: { videoId: true, watchedSeconds: true, totalSeconds: true }
      });
      for (var pIdx = 0; pIdx < progRows.length; pIdx++) {
        var pRow = progRows[pIdx];
        ratioOf[pRow.videoId] = pRow.totalSeconds > 0 ? pRow.watchedSeconds / pRow.totalSeconds : 0;
      }
    } catch (e) {
    }
    var byKey = {};
    for (var bi = 0; bi < gradeVideos.length; bi++) {
      var bv = gradeVideos[bi];
      if (!visibleVideo(bv)) continue;
      var bk = gkOf(bv);
      if (!bk) continue;
      (byKey[bk] = byKey[bk] || []).push(bv);
    }
    var chain = [];
    var groupInserted = {};
    for (var ci2 = 0; ci2 < gradeVideos.length; ci2++) {
      var cv = gradeVideos[ci2];
      if (!visibleVideo(cv)) continue;
      var ck = gkOf(cv);
      var parts;
      if (!ck) {
        parts = [cv];
      } else {
        if (groupInserted[ck]) continue;
        groupInserted[ck] = true;
        parts = (byKey[ck] || []).slice().sort(function(a, b) {
          return (Number(a.orderIndex) || 0) - (Number(b.orderIndex) || 0);
        });
      }
      for (var pi2 = 0; pi2 < parts.length; pi2++) {
        var pv = parts[pi2];
        var pYt = Boolean(getYouTubeId(pv.url || ""));
        var pFile = Boolean(pv.filePath || pv.fileType);
        if (!pYt && !pFile) continue;
        if (pv.price && Number(pv.price) > 0) {
          var acc = await db.videoAccess.findUnique({
            where: { videoId_studentId: { videoId: pv.id, studentId: String(studentId) } }
          }).catch(() => null);
          if (!acc) {
            var pay = await db.payment.findFirst({
              where: { studentId: String(studentId), videoId: pv.id, status: "approved" }
            }).catch(() => null);
            if (!pay) continue;
          }
        }
        chain.push({ id: pv.id, title: pv.title || "" });
      }
    }
    const idx = chain.findIndex((v) => v.id === videoId);
    if (idx < 0) return { ok: true };
    if ((ratioOf[videoId] || 0) > 0) return { ok: true };
    var frontierIdx = -1;
    for (var fi = 0; fi < chain.length; fi++) {
      if ((ratioOf[chain[fi].id] || 0) > 0) frontierIdx = fi;
    }
    var blockerFound = false;
    for (let i = 0; i < idx; i++) {
      if (i <= frontierIdx) continue;
      if ((ratioOf[chain[i].id] || 0) < SEQ_UNLOCK_RATIO) {
        blockerFound = true;
        break;
      }
    }
    if (!blockerFound) return { ok: true };
    return {
      ok: false,
      code: 423,
      // (2026-ص2) رسالة عامة من غير أسماء دروس — طلب المستر
      reason: "\u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u062F\u0647 \u0647\u064A\u062A\u0641\u062A\u062D \u0623\u0648\u0644 \u0645\u0627 \u062A\u0634\u0648\u0641 \u0627\u0644\u062F\u0631\u0633 \u0627\u0644\u0644\u064A \u0642\u0628\u0644\u0647 \u0643\u0627\u0645\u0644 (100%) \u2014 \u0627\u0644\u062F\u0631\u0633 \u0627\u0644\u0644\u064A \u0642\u0628\u0644\u0647 \u0645\u0641\u062A\u0648\u062D \u0639\u0646\u062F\u0643 \u062F\u0644\u0648\u0642\u062A\u064A\u060C \u0643\u0645\u0651\u0644\u0647 \u0627\u0644\u0623\u0648\u0644"
    };
  } catch (e) {
    return { ok: true };
  }
}
export function safeThumb(video) {
  if (video.thumbnail) return video.thumbnail;
  if (getYouTubeId(video.url || "")) return "/api/video-thumb/" + video.id;
  return "";
}
export var VIDEO_OPENED_EVENT = "mg_video_opened";
export function notifyVideoOpened() {
  try {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(VIDEO_OPENED_EVENT));
    }
  } catch (e) {
  }
}

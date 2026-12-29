import crypto from "crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
/* (و140) الجلسة الزمنية — بالوقت مش بالجهاز بطلب المستر:
   الأدمن 12 ساعة بالحرف (كانت 7 أيام) + عصر جلسات: أي «اطرد كل
   الجلسات» بيزوّد العصر ويقتل كل التوكنات القديمة فورًا */
const ROLE_TTL_DAYS = { student: 30, parent: 30, admin: 0.5 };
export async function getAdminEpoch() {
  try {
    var row = await db.siteConfig.findUnique({ where: { key: "admin_session_epoch" } });
    if (row && row.value) {
      var n = parseInt(String(row.value), 10);
      if (isFinite(n) && n >= 1) return n;
    }
    try {
      await db.siteConfig.create({ data: { key: "admin_session_epoch", value: "1" } });
    } catch (eC) {}
    return 1;
  } catch (e) {
    return 1;
  }
}
export async function bumpAdminEpoch() {
  var cur = await getAdminEpoch();
  var next = cur + 1;
  try {
    var existing = await db.siteConfig.findUnique({ where: { key: "admin_session_epoch" } });
    if (existing) {
      await db.siteConfig.update({ where: { key: "admin_session_epoch" }, data: { value: String(next) } });
    } else {
      await db.siteConfig.create({ data: { key: "admin_session_epoch", value: String(next) } });
    }
  } catch (e) {
    return cur;
  }
  return next;
}
var _secret = null;
async function getServerSecret() {
  if (_secret) return _secret;
  var envSecret = process.env.SESSION_SECRET;
  if (envSecret && String(envSecret).length >= 16) {
    _secret = String(envSecret);
    return _secret;
  }
  for (var attempt = 0; attempt < 2; attempt++) {
    try {
      var row = await db.siteConfig.findUnique({ where: { key: "session_secret" } });
      if (row && row.value) {
        _secret = String(row.value);
        return _secret;
      }
      var fresh = crypto.randomBytes(32).toString("hex");
      try {
        await db.siteConfig.create({ data: { key: "session_secret", value: fresh } });
        _secret = fresh;
        return _secret;
      } catch (e2) {
        try {
          var again = await db.siteConfig.findUnique({ where: { key: "session_secret" } });
          if (again && again.value) {
            _secret = String(again.value);
            return _secret;
          }
        } catch (e3) {
        }
        break;
      }
    } catch (e) {
    }
  }
  return buildFallbackSecret();
}
function buildFallbackSecret() {
  var base = String(
    process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "local-db"
  );
  return crypto.createHash("sha256").update(base + "|mg-session-v1|" + String(process.env.VERCEL_URL || "")).digest("hex");
}
export async function signSession(id, role) {
  var secret = await getServerSecret();
  var epoch = await getAdminEpoch();
  var payload = {
    id: String(id),
    role,
    epoch,
    exp: Date.now() + ROLE_TTL_DAYS[role] * 24 * 3600 * 1e3
  };
  var body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  var sig = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  return body + "." + sig;
}
export async function verifySessionToken(token) {
  if (!token) return null;
  var parts = String(token).split(".");
  if (parts.length !== 2) return null;
  var body = parts[0];
  var sig = parts[1];
  try {
    var secret = await getServerSecret();
    var expected = crypto.createHmac("sha256", secret).update(body).digest("base64url");
    if (sig.length !== expected.length) return null;
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    var payload = JSON.parse(Buffer.from(body, "base64url").toString());
    if (!payload || !payload.id || !payload.exp) return null;
    if (payload.exp < Date.now()) return null;
    if (["student", "parent", "admin"].indexOf(payload.role) === -1) return null;
    /* (و140) التوكنات القديمة (من غير عصر) بتترفض فورًا — يعني أي جلسة
       قديمة على أي جهاز بتموت أول نشر */
    var curEpoch = await getAdminEpoch();
    if (payload.role === "admin" && payload.epoch !== curEpoch) return null;
    return payload;
  } catch (e) {
    return null;
  }
}
export function sessionCookieName(role) {
  return "mg_sess_" + role;
}
export function sessionCookieHeader(role, token) {
  var maxAge = ROLE_TTL_DAYS[role] * 24 * 3600;
  var parts = [
    sessionCookieName(role) + "=" + encodeURIComponent(token),
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=" + maxAge
  ];
  if (process.env.NODE_ENV === "production") parts.push("Secure");
  return parts.join("; ");
}
export function clearSessionCookieHeader(role) {
  var parts = [sessionCookieName(role) + "=", "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (process.env.NODE_ENV === "production") parts.push("Secure");
  return parts.join("; ");
}
function readCookie(req, name) {
  try {
    var raw = req.headers.get("cookie") || "";
    var segs = raw.split(/; */);
    for (var i = 0; i < segs.length; i++) {
      var eq = segs[i].indexOf("=");
      if (eq === -1) continue;
      var k = segs[i].slice(0, eq).trim();
      if (k === name) return decodeURIComponent(segs[i].slice(eq + 1));
    }
  } catch (e) {
  }
  return null;
}
export async function readSessions(req) {
  var out = [];
  var roles = ["student", "parent", "admin"];
  for (var i = 0; i < roles.length; i++) {
    var tok = readCookie(req, sessionCookieName(roles[i]));
    if (!tok) continue;
    var p = await verifySessionToken(tok);
    if (p) out.push(p);
  }
  return out;
}
export function denySession(reason) {
  var res = NextResponse.json(
    {
      error: reason || "\u0627\u0646\u062A\u0647\u062A \u0627\u0644\u062C\u0644\u0633\u0629 \u0623\u0648 \u0627\u0644\u0635\u0644\u0627\u062D\u064A\u0629 \u063A\u064A\u0631 \u0643\u0627\u0641\u064A\u0629 \u2014 \u0633\u062C\u0651\u0644 \u062F\u062E\u0648\u0644\u0643 \u0645\u0646 \u062C\u062F\u064A\u062F",
      code: "session"
    },
    { status: 401 }
  );
  res.headers.set("Cache-Control", "no-store");
  return res;
}
export async function requireStudent(req, studentId) {
  var sid = String(studentId || "");
  if (!sid) return denySession();
  var sessions = await readSessions(req);
  for (var i = 0; i < sessions.length; i++) {
    if (sessions[i].role === "student" && sessions[i].id === sid) return null;
  }
  return denySession();
}
export async function requireParent(req, parentId) {
  var pid = String(parentId || "");
  if (!pid) return denySession();
  var sessions = await readSessions(req);
  for (var i = 0; i < sessions.length; i++) {
    if (sessions[i].role === "parent" && sessions[i].id === pid) return null;
  }
  return denySession();
}
export async function requireAdmin(req, expectedAdminId) {
  var sessions = await readSessions(req);
  for (var i = 0; i < sessions.length; i++) {
    if (sessions[i].role !== "admin") continue;
    if (expectedAdminId && sessions[i].id !== String(expectedAdminId)) continue;
    return null;
  }
  return denySession();
}
export async function hasStudentSession(req, studentId) {
  var sessions = await readSessions(req);
  for (var i = 0; i < sessions.length; i++) {
    if (sessions[i].role === "student" && sessions[i].id === String(studentId)) return true;
  }
  return false;
}
export async function hasAdminSession(req) {
  var sessions = await readSessions(req);
  for (var i = 0; i < sessions.length; i++) {
    if (sessions[i].role === "admin") return true;
  }
  return false;
}

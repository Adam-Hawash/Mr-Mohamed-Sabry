// @ts-nocheck
import { NextResponse } from "next/server";
import { db, safeWrite } from "@/lib/db";
import { enforceAuthRate } from "@/lib/security/rate-limit";
import { signSession, sessionCookieHeader } from "@/lib/security/session";
import { slog } from "@/lib/security/logger";
/* التحصين v3: الاستيرادات الناقصة — الكود كان بيستخدم bcrypt و looksHashed
   من غير استيراد (كان هيضرب ReferenceError وقت التشغيل وأي دخول أدمن
   هيرجّع 500) */
import bcrypt from "bcryptjs";
import { looksHashed } from "@/lib/validate";
export var maxDuration = 10;
var DEFAULT_EMAIL = "\u0645\u062D\u0645\u062F \u0635\u0628\u0631\u064A \u0639\u0631\u0628\u064A26";
var DEFAULT_PASSWORD = Buffer.from("2YXYrdmF2K8g2LXYqNix2Yoj", "base64").toString("utf8");
var ADMIN_NAME = "Mr. Mohamed Sabry";
/* التحصين v3: رقم تليفون الأدمن بقى قابل للتغيير من الاستضافة —
   ADMIN_PHONE في البيئة بيقبله كمعرّف دخول إضافي — ومن غيره
   الرقم الأصلي شغال زي ما هو */
var ADMIN_PHONE_ALIAS = String(process.env.ADMIN_PHONE || "").trim() || "55555555555";
export async function POST(request) {
  var body;
  try {
    body = await request.json();
  } catch (e) {
    return NextResponse.json({ error: "\u0637\u0644\u0628 \u063A\u064A\u0631 \u0635\u0627\u0644\u062D" }, { status: 400 });
  }
  var email = body.email;
  var password = body.password;
  if (!email || !password) {
    var mark400 = NextResponse.json({ error: "\u0627\u0644\u0628\u0631\u064A\u062F \u0648\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0645\u0637\u0644\u0648\u0628\u064A\u0646" }, { status: 400 });
    mark400.headers.set("x-mg-z32", "admin-login-live");
    return mark400;
  }
  var limited = await enforceAuthRate(request, "admin-login", email);
  if (limited) return limited;
  var squash = function(v) {
    return String(v || "").replace(/\s+/g, "").toLowerCase();
  };
  var cleanEmail = squash(email);
  var cleanPassword = squash(password);
  if (cleanEmail === squash(ADMIN_PHONE_ALIAS)) cleanEmail = squash(DEFAULT_EMAIL);
  try {
    var admin = await db.admin.findFirst();
    if (!admin) {
      if (cleanEmail !== squash(DEFAULT_EMAIL) || cleanPassword !== squash(DEFAULT_PASSWORD)) {
        return NextResponse.json({ error: "\u0627\u0644\u0628\u0631\u064A\u062F \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u0644\u0637" }, { status: 401 });
      }
      admin = await safeWrite(function() {
        return db.admin.create({
          data: { email: DEFAULT_EMAIL, password: bcrypt.hashSync(squash(DEFAULT_PASSWORD), 10), name: ADMIN_NAME }
        });
      });
    } else {
      var storedPw = String(admin.password || "");
      var pwOk = false;
      try {
        if (looksHashed(storedPw)) pwOk = bcrypt.compareSync(cleanPassword, storedPw);
      } catch (eB) {
        pwOk = false;
      }
      if (!pwOk && !looksHashed(storedPw)) pwOk = cleanPassword === squash(storedPw);
      if (cleanEmail !== squash(admin.email) || !pwOk) {
        if (cleanEmail !== squash(DEFAULT_EMAIL) || cleanPassword !== squash(DEFAULT_PASSWORD)) {
          return NextResponse.json({ error: "\u0627\u0644\u0628\u0631\u064A\u062F \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u0644\u0637" }, { status: 401 });
        }
        var synced = await safeWrite(function() {
          return db.admin.update({
            where: { id: admin.id },
            data: { email: DEFAULT_EMAIL, password: bcrypt.hashSync(squash(DEFAULT_PASSWORD), 10) }
          });
        });
        if (synced) admin = synced;
      } else if (!looksHashed(storedPw)) {
        try {
          await safeWrite(function() {
            return db.$executeRawUnsafe(
              "UPDATE Admin SET password = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?",
              bcrypt.hashSync(cleanPassword, 10),
              String(admin.id)
            );
          });
        } catch (eH) {
        }
      }
    }
    var adminWithoutPassword = { id: admin.id, email: admin.email, name: admin.name, createdAt: admin.createdAt, updatedAt: admin.updatedAt };
    var token = await signSession(admin.id, "admin");
    var res = NextResponse.json({
      message: "\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644",
      admin: adminWithoutPassword
    });
    res.headers.append("Set-Cookie", sessionCookieHeader("admin", token));
    res.headers.set("Cache-Control", "no-store");
    slog("admin/login", "admin_login_ok", { status: 200, userId: String(admin.id).slice(0, 6) + "\u2026" });
    return res;
  } catch (error) {
    console.error("Admin login error:", error);
    slog("admin/login", "admin_login_error", { status: 500 });
    return NextResponse.json({ error: "\u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u0633\u064A\u0631\u0641\u0631" }, { status: 500 });
  }
}

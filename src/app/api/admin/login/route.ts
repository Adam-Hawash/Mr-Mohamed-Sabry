// @ts-nocheck
import { NextResponse } from "next/server";
import { db, safeWrite } from "@/lib/db";
import { enforceAuthRate } from "@/lib/security/rate-limit";
import { signSession, sessionCookieHeader } from "@/lib/security/session";
import { checkLock, recordLoginFail, recordLoginSuccess, lockMessage } from "@/lib/login-lockout";
import { slog } from "@/lib/security/logger";
/* التحصين v3: الاستيرادات الناقصة — الكود كان بيستخدم bcrypt و looksHashed
   من غير استيراد (كان هيضرب ReferenceError وقت التشغيل وأي دخول أدمن
   هيرجّع 500) */
import bcrypt from "bcryptjs";
import { looksHashed } from "@/lib/validate";
export var maxDuration = 10;
/* التحصين v4 (وN15) — بيانات الأدمن من البيئة بس بالحرف بطلب المستر:
   «الـ Admin Email و Admin Password ورقم التليفون كله في متغيرات البيئة —
    مفيش أي قيمة حقيقية في الكود ولا placeholder»
   - ADMIN_EMAIL + ADMIN_PASSWORD: مطلوبين لإنشاء حساب الأدمن أول مرة — من غيرهم
     الدخول بيرجّع رسالة واضحة (fail-closed) والمنصة بتشتغل عادي للطلاب
   - ADMIN_PHONE: يُقبل كمعرّف دخول إضافي — وبيتصلّ بالحساب الموجود في القاعدة
   - حساب أدمن موجود بالفعل في القاعدة؟ بيدخل بكلمة سره المحفوظة متشفّرة (bcrypt) زي ما هو */
var ADMIN_NAME = "Mr. Mohamed Sabry";
function envAdminEmail() {
  return String(process.env.ADMIN_EMAIL || "").trim();
}
function envAdminPassword() {
  return String(process.env.ADMIN_PASSWORD || "");
}
function envAdminPhone() {
  return String(process.env.ADMIN_PHONE || "").trim();
}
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
  /* (و140) القفل التصاعدي في القاعدة — 5 غلطات = 5 دقايق ثم 20 ثم 80 */
  try {
    var lock = await checkLock(String(email || ""));
    if (lock.locked) {
      return NextResponse.json({ error: lockMessage(lock) }, { status: 429 });
    }
  } catch (eL) {
  }
  var squash = function(v) {
    return String(v || "").replace(/\s+/g, "").toLowerCase();
  };
  var cleanEmail = squash(email);
  var cleanPassword = squash(password);
  try {
    var admin = await db.admin.findFirst();
    /* رقم تليفون الأدمن من البيئة — بيتحوّل لإيميل الحساب الفعلي (من القاعدة أو من البيئة) */
    var phoneAlias = envAdminPhone();
    if (phoneAlias && cleanEmail === squash(phoneAlias)) {
      cleanEmail = admin ? squash(String(admin.email || "")) : squash(envAdminEmail());
    }
    if (!admin) {
      /* أول تشغيل: حساب الأدمن بيتعمل من متغيرات البيئة بس — من غيرهم مفيش دخول أدمن (fail-closed) */
      var eEmail = envAdminEmail();
      var ePassword = envAdminPassword();
      if (!eEmail || ePassword.length < 4) {
        slog("admin/login", "admin_env_missing", { status: 503 });
        return NextResponse.json(
          { error: "\u0625\u0639\u062F\u0627\u062F \u0627\u0644\u0623\u062F\u0645\u0646 \u0646\u0627\u0642\u0635 \u2014 \u0636\u064A\u0641 ADMIN_EMAIL \u0648 ADMIN_PASSWORD \u0641\u064A \u0645\u062A\u063A\u064A\u0631\u0627\u062A \u0627\u0644\u0628\u064A\u0626\u0629 \u0644\u0644\u0645\u0646\u0635\u0629 \u062B\u0645 \u0627\u0646\u0634\u0631 \u0645\u0646 \u062C\u062F\u064A\u062F" },
          { status: 503 }
        );
      }
      if (cleanEmail !== squash(eEmail) || cleanPassword !== squash(ePassword)) {
        try { var f140a = await recordLoginFail(cleanEmail); if (f140a.lockedNow) { return NextResponse.json({ error: f140a.message }, { status: 429 }); } } catch (eF1) {}
        return NextResponse.json({ error: "\u0627\u0644\u0628\u0631\u064A\u062F \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u0644\u0637" }, { status: 401 });
      }
      admin = await safeWrite(function() {
        return db.admin.create({
          data: { email: eEmail, password: bcrypt.hashSync(squash(ePassword), 10), name: ADMIN_NAME }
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
        try { var f140b = await recordLoginFail(cleanEmail); if (f140b.lockedNow) { return NextResponse.json({ error: f140b.message }, { status: 429 }); } } catch (eF2) {}
        return NextResponse.json({ error: "\u0627\u0644\u0628\u0631\u064A\u062F \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u0644\u0637" }, { status: 401 });
      }
      if (!looksHashed(storedPw)) {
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
    try {
      recordLoginSuccess(cleanEmail);
    } catch (eLS) {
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

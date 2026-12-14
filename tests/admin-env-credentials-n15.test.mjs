/* (وN15) إثبات قبول دخول الأدمن من البيئة بس — اختبار حي على قاعدة محلية حقيقية */
process.env.DATABASE_URL = process.env.DATABASE_URL || "file:/tmp/sabry-e2e.db";
delete process.env.ADMIN_EMAIL;
delete process.env.ADMIN_PASSWORD;
delete process.env.ADMIN_PHONE;

const { POST } = await import("../src/app/api/admin/login/route.ts");
const { db } = await import("../src/lib/db.ts");

let pass = 0, fail = 0;
function eq(name, got, want) {
  if (String(got) === String(want)) { pass++; console.log("PASS |", name, "→", got); }
  else { fail++; console.log("FAIL |", name, "→ got:", got, "want:", want); }
}
async function login(body, env) {
  // نتحكم في متغيرات البيئة لكل حالة
  delete process.env.ADMIN_EMAIL;
  delete process.env.ADMIN_PASSWORD;
  delete process.env.ADMIN_PHONE;
  if (env) for (const k of Object.keys(env)) process.env[k] = env[k];
  const req = new Request("http://localhost/api/admin/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const res = await POST(req);
  let j = null;
  try { j = await res.json(); } catch (e) {}
  return { status: res.status, json: j };
}

/* 1 — مفيش حساب ومفيش متغيرات بيئة → 503 برسالة واضحة (fail-closed) */
var r1 = await login({ email: "x@y.com", password: "whatever1" });
eq("1) بدون إعداد → 503 fail-closed", r1.status, 503);
eq("1) الرسالة بتوضح الإعداد", (r1.json && r1.json.error || "").indexOf("ADMIN_EMAIL") !== -1, true);

/* 2 — أول دخول بالبيانات من البيئة → 200 والحساب بيتعمل */
var r2 = await login({ email: "sabry.admin@example.com", password: "Str0ng-Pass" }, { ADMIN_EMAIL: "sabry.admin@example.com", ADMIN_PASSWORD: "Str0ng-Pass" });
eq("2) أول دخول من البيئة → 200", r2.status, 200);
var rows = await db.$queryRawUnsafe("SELECT email, password FROM Admin LIMIT 1");
eq("2) الحساب اتعمل بالإيميل من البيئة", rows && rows[0] && rows[0].email, "sabry.admin@example.com");
eq("2) كلمة السر متشفرة bcrypt", /^\$2[aby]\$/.test(String(rows && rows[0] && rows[0].password || "")), true);

/* 3 — دخول تاني بكلمة سر غلط → 401 */
var r3 = await login({ email: "sabry.admin@example.com", password: "wrong-pass" });
eq("3) كلمة سر غلط → 401", r3.status, 401);

/* 4 — دخول تاني صح (bcrypt) → 200 من غير ما نحط البيئة أصلًا */
var r4 = await login({ email: "sabry.admin@example.com", password: "Str0ng-Pass" });
eq("4) الدخول بيشتغل بالحساب المحفوظ (من غير env) → 200", r4.status, 200);

/* 5 — الدخول برقم التليفون من البيئة → 200 */
var r5 = await login({ email: "201234567890", password: "Str0ng-Pass" }, { ADMIN_PHONE: "201234567890" });
eq("5) دخول برقم الأدمن من البيئة → 200", r5.status, 200);

/* 6 — الرقم الوهمي القديم ما بيتقبلش (اتشال من الكود) */
var r6 = await login({ email: "55555555555", password: "Str0ng-Pass" });
eq("6) الرقم الوهمي ما بيتقبلش بعد الشيل", r6.status, 401);

console.log("\n=== النتيجة:", pass, "ناجح /", fail, "فاشل ===");
process.exit(fail > 0 ? 1 : 0);

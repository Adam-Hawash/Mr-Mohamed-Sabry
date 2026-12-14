// @ts-nocheck
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/security/session";
import { slog } from "@/lib/security/logger";
import { rateLimitRequest, clientIp } from "@/lib/rate-limit";
var PUBLIC_KEYS = [
  "grades_data",
  "schedule_data",
  "private_schedule_data",
  "video_sequence_lock",
  "wm_enabled",
  "wm_opacity",
  "wm_interval"
];
function isPublic(key) {
  for (var i = 0; i < PUBLIC_KEYS.length; i++) if (PUBLIC_KEYS[i] === key) return true;
  return false;
}
export async function GET() {
  try {
    const rows = await db.siteConfig.findMany({ orderBy: { updatedAt: "desc" } });
    var safe = [];
    for (var i = 0; i < rows.length; i++) {
      if (!isPublic(rows[i].key)) continue;
      safe.push({ key: rows[i].key, value: rows[i].value, updatedAt: rows[i].updatedAt });
    }
    return NextResponse.json(safe);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch configs" }, { status: 500 });
  }
}
export async function PUT(request) {
  /* التحصين v2: كتابة إعدادات الحماية — 10/دقيقة (الصلاحية موجودة قبل كده) */
  var scBlocked = rateLimitRequest(request, { key: "site-config-w:ip:" + clientIp(request), limit: 10, message: "طلبات كتابة كتيرة أوي — استنى دقيقة" });
  if (scBlocked) return scBlocked;
  var denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const { key, value } = await request.json();
    if (!key || typeof key !== "string" || key.length > 120) {
      return NextResponse.json({ error: "\u0645\u0641\u062A\u0627\u062D \u063A\u064A\u0631 \u0635\u0627\u0644\u062D" }, { status: 400 });
    }
    if (key === "session_secret") {
      return NextResponse.json({ error: "\u0645\u0641\u062A\u0627\u062D \u0645\u062D\u0645\u064A" }, { status: 403 });
    }
    const updated = await db.siteConfig.upsert({
      where: { key },
      update: { value: String(value ?? ""), updatedAt: /* @__PURE__ */ new Date() },
      create: { key, value: String(value ?? "") }
    });
    slog("/api/site-config", "put", { key });
    return NextResponse.json({ key: updated.key, value: updated.value, updatedAt: updated.updatedAt });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update config" }, { status: 500 });
  }
}
export async function POST(request) {
  var scBlocked2 = rateLimitRequest(request, { key: "site-config-w:ip:" + clientIp(request), limit: 10, message: "طلبات كتابة كتيرة أوي — استنى دقيقة" });
  if (scBlocked2) return scBlocked2;
  var denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const { key, value } = await request.json();
    if (!key || typeof key !== "string" || key.length > 120 || key === "session_secret") {
      return NextResponse.json({ error: "\u0645\u0641\u062A\u0627\u062D \u063A\u064A\u0631 \u0635\u0627\u0644\u062D" }, { status: 400 });
    }
    const created = await db.siteConfig.upsert({
      where: { key },
      update: { value: String(value ?? ""), updatedAt: /* @__PURE__ */ new Date() },
      create: { key, value: String(value ?? "") }
    });
    slog("/api/site-config", "post", { key });
    return NextResponse.json({ key: created.key, value: created.value, updatedAt: created.updatedAt });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create config" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { z } from "zod";
export function normalizeDigits(v) {
  var t = String(v || "");
  t = t.replace(/[٠-٩]/g, function(d) {
    return String("\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".indexOf(d));
  });
  t = t.replace(/[۰-۹]/g, function(d) {
    return String("\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9".indexOf(d));
  });
  return t.replace(/[^0-9+]/g, "");
}
export var phoneSchema = z.string().transform(normalizeDigits).pipe(z.string().min(7, "\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062A\u0641 \u0642\u0635\u064A\u0631").max(20, "\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062A\u0641 \u0637\u0648\u064A\u0644"));
export var passwordSchema = z.string().min(3, "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0642\u0635\u064A\u0631\u0629").max(64, "\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0637\u0648\u064A\u0644\u0629");
export var nameSchema = z.string().trim().min(2, "\u0627\u0644\u0627\u0633\u0645 \u0642\u0635\u064A\u0631").max(80, "\u0627\u0644\u0627\u0633\u0645 \u0637\u0648\u064A\u0644");
export var studentRegisterSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
  password: passwordSchema,
  grade: z.string().trim().min(1).max(60).optional(),
  parentName: z.string().trim().max(80).optional(),
  parentPhone: z.string().trim().max(20).optional()
});
export var studentLoginSchema = z.object({
  phone: phoneSchema,
  password: passwordSchema
});
export var parentLoginSchema = z.object({
  phone: phoneSchema,
  password: passwordSchema
});
export var parentRegisterSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
  password: passwordSchema,
  studentName: z.string().trim().min(2).max(80).optional(),
  studentPhone: z.string().trim().max(20).optional(),
  studentPassword: z.string().max(64).optional(),
  parentPhone: z.string().trim().max(20).optional()
});
export var adminLoginSchema = z.object({
  email: z.string().trim().min(2).max(80),
  password: z.string().min(3).max(80)
});
export async function readJson(req, maxBytes = 2e6) {
  try {
    var len = parseInt(req.headers.get("content-length") || "0", 10);
    if (len && len > maxBytes) return { ok: false, data: null };
    var text = await req.text();
    if (text.length > maxBytes) return { ok: false, data: null };
    return { ok: true, data: JSON.parse(text) };
  } catch (e) {
    return { ok: false, data: null };
  }
}
export function parseWith(schema, data) {
  var result = schema.safeParse(data);
  if (!result.success) {
    var first = result.error && result.error.issues && result.error.issues[0] || null;
    var msg = first ? String(first.message || "\u0628\u064A\u0627\u0646\u0627\u062A \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629") : "\u0628\u064A\u0627\u0646\u0627\u062A \u063A\u064A\u0631 \u0635\u0627\u0644\u062D\u0629";
    var res = NextResponse.json({ error: msg, code: "invalid_input" }, { status: 400 });
    res.headers.set("Cache-Control", "no-store");
    return { ok: false, res };
  }
  return { ok: true, data: result.data };
}

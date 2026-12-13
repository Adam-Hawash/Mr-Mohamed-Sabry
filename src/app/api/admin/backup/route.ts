import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/security/session";
import { slog } from "@/lib/security/logger";
export const runtime = "nodejs";
export var maxDuration = 60;
var SAFE_TABLE_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;
export async function GET(request) {
  var denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    var url = new URL(request.url);
    var wanted = (url.searchParams.get("tables") || "").split(",").map(function(s) {
      return s.trim();
    }).filter(Boolean);
    var tables = [];
    try {
      var master = await db.$queryRawUnsafe(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '\\_%' ESCAPE '\\' ORDER BY name"
      );
      for (var i = 0; i < master.length; i++) {
        var n = String(master[i].name || "");
        if (SAFE_TABLE_RE.test(n)) tables.push(n);
      }
    } catch (e) {
      tables = [];
    }
    if (!tables.length) {
      return NextResponse.json({ error: "\u062A\u0639\u0630\u0651\u0631 \u0642\u0631\u0627\u0621\u0629 \u062C\u062F\u0627\u0648\u0644 \u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A" }, { status: 500 });
    }
    if (wanted.length) {
      tables = tables.filter(function(t2) {
        return wanted.indexOf(t2) !== -1;
      });
    }
    var data = {};
    var counts = {};
    for (var t = 0; t < tables.length; t++) {
      var name = tables[t];
      try {
        var rows = await db.$queryRawUnsafe('SELECT * FROM "' + name + '" LIMIT 200000');
        var clean = rows.map(function(r) {
          var o = {};
          var ks = Object.keys(r);
          for (var k = 0; k < ks.length; k++) {
            var v = r[ks[k]];
            if (typeof v === "bigint") o[ks[k]] = Number(v);
            else if (v instanceof Date) o[ks[k]] = v.toISOString();
            else if (v instanceof Uint8Array) o[ks[k]] = "<binary>";
            else o[ks[k]] = v;
          }
          return o;
        });
        data[name] = clean;
        counts[name] = clean.length;
      } catch (e) {
        data[name] = [];
        counts[name] = -1;
      }
    }
    slog("admin/backup", "backup_exported", { status: 200, tables: Object.keys(counts).length });
    var body = JSON.stringify({
      generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
      platform: process.env.VERCEL_PROJECT_PRODUCTION_URL || "platform",
      meta: "\u0646\u0633\u062E\u0629 \u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629 \u0643\u0627\u0645\u0644\u0629 \u2014 \u062A\u062D\u062A\u0648\u064A \u0628\u064A\u0627\u0646\u0627\u062A \u062D\u0633\u0627\u0633\u0629\u060C \u062A\u062A\u062E\u0632\u0646 \u0641\u064A \u0645\u0643\u0627\u0646 \u0622\u0645\u0646 \u0641\u0642\u0637",
      tables: data
    });
    var stamp = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    var res = new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="backup-' + stamp + '.json"',
        "Cache-Control": "no-store"
      }
    });
    return res;
  } catch (error) {
    slog("admin/backup", "backup_error", { status: 500, err: String(error && error.message).slice(0, 200) });
    return NextResponse.json({ error: "\u0641\u0634\u0644 \u0625\u0646\u0634\u0627\u0621 \u0627\u0644\u0646\u0633\u062E\u0629 \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629" }, { status: 500 });
  }
}

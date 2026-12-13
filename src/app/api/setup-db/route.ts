import { NextResponse } from "next/server";
import { makeLibsqlClient, ensureSchema } from "@/lib/ensure-schema";
import { hasAdminSession } from "@/lib/security/session";
import { db } from "@/lib/db";
async function needsBootstrap() {
  try {
    var admins = await db.$queryRawUnsafe("SELECT COUNT(*) as c FROM Admin");
    return !admins || !admins.length || Number(admins[0].c) === 0;
  } catch (e) {
    return true;
  }
}
export async function GET(request) {
  try {
    if (!await needsBootstrap()) {
      var sbDenied = await hasAdminSession(request);
      if (!sbDenied) return NextResponse.json({ error: "\u0627\u0644\u0645\u0646\u0635\u0629 \u0645\u064F\u0639\u062F\u0651\u0629 \u0628\u0627\u0644\u0641\u0639\u0644 \u2014 \u0627\u0644\u0625\u0639\u062F\u0627\u062F \u0644\u0644\u0623\u062F\u0645\u0646 \u0628\u0633", code: "session" }, { status: 401 });
    }
    var client = makeLibsqlClient();
    if (!client) return NextResponse.json({ ok: false, error: "DATABASE_URL not set" }, { status: 500 });
    var outcome = await ensureSchema(client, { force: true });
    try {
      await client.close();
    } catch (e) {
    }
    return NextResponse.json({ ok: true, missing: outcome.missing, results: outcome.results });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error.message || String(error) }, { status: 500 });
  }
}
export async function POST(request) {
  return GET(request);
}

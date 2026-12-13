// @ts-nocheck
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/security/session";
import { slog } from "@/lib/security/logger";
export async function GET(request) {
  var denied = await requireAdmin(request);
  if (denied) {
    slog("users", "deny_users_dump", { status: 401 });
    return denied;
  }
  try {
    const students = await db.student.findMany({
      orderBy: { createdAt: "desc" }
    });
    var safe = students.map(function(s) {
      var o = Object.assign({}, s);
      delete o.password;
      return o;
    });
    return NextResponse.json(safe);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

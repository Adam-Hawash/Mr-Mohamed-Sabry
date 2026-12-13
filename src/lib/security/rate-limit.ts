import { NextResponse } from "next/server";
import { db } from "@/lib/db";
var _buckets = /* @__PURE__ */ new Map();
var _lastSweep = 0;
function sweep(now) {
  if (now - _lastSweep < 6e4 && _buckets.size < 8e3) return;
  _lastSweep = now;
  _buckets.forEach(function(hits, key) {
    var alive = hits.filter(function(t) {
      return now - t < 12e4;
    });
    if (alive.length === 0) _buckets.delete(key);
    else _buckets.set(key, alive);
  });
}
export function rateLimit(key, limit, windowMs) {
  var now = Date.now();
  sweep(now);
  var hits = (_buckets.get(key) || []).filter(function(t) {
    return now - t < windowMs;
  });
  if (hits.length >= limit) {
    _buckets.set(key, hits);
    var retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - hits[0])) / 1e3));
    return { ok: false, remaining: 0, retryAfterSec };
  }
  hits.push(now);
  _buckets.set(key, hits);
  return { ok: true, remaining: Math.max(0, limit - hits.length), retryAfterSec: 0 };
}
export function clientIp(req) {
  try {
    var xff = req.headers.get("x-forwarded-for") || "";
    var first = xff.split(",")[0].trim();
    if (first) return first;
    return req.headers.get("x-real-ip") || "unknown";
  } catch (e) {
    return "unknown";
  }
}
var _rlTableReady = false;
export async function dbRateLimit(key, limit, windowMs) {
  try {
    if (!db) return null;
    if (!_rlTableReady) {
      try {
        await db.$executeRawUnsafe("CREATE TABLE IF NOT EXISTS RateLimitHit (key TEXT NOT NULL, ts INTEGER NOT NULL)");
        try {
          await db.$executeRawUnsafe("CREATE INDEX IF NOT EXISTS idx_rlhit_key_ts ON RateLimitHit(key, ts)");
        } catch (e) {
        }
        _rlTableReady = true;
      } catch (e) {
      }
    }
    var nowSec = Math.floor(Date.now() / 1e3);
    var cutoffSec = nowSec - Math.ceil(windowMs / 1e3);
    var rows = [];
    try {
      rows = await db.$queryRawUnsafe(
        "SELECT ts FROM RateLimitHit WHERE key = ? AND ts > ? ORDER BY ts ASC",
        key,
        cutoffSec
      ) || [];
    } catch (e) {
      rows = [];
    }
    if (rows.length >= limit) {
      var oldest = rows.length ? Number(rows[0].ts) : nowSec;
      var retryAfterSec = Math.max(1, Math.ceil(oldest + Math.ceil(windowMs / 1e3) - nowSec));
      return { ok: false, remaining: 0, retryAfterSec };
    }
    try {
      await db.$executeRawUnsafe("INSERT INTO RateLimitHit (key, ts) VALUES (?, ?)", key, nowSec);
    } catch (e) {
      return null;
    }
    if (Math.random() < 0.04) {
      try {
        await db.$executeRawUnsafe("DELETE FROM RateLimitHit WHERE ts < ?", nowSec - 600);
      } catch (e) {
      }
    }
    return { ok: true, remaining: Math.max(0, limit - rows.length - 1), retryAfterSec: 0 };
  } catch (e) {
    return null;
  }
}
export function tooManyResponse(retryAfterSec) {
  var res = NextResponse.json(
    { error: "\u0645\u062D\u0627\u0648\u0644\u0627\u062A \u0643\u062A\u064A\u0631 \u0623\u0648\u064A \u2014 \u0627\u0633\u062A\u0646\u0649 " + Math.max(1, retryAfterSec) + " \u062B\u0627\u0646\u064A\u0629 \u0648\u062C\u0631\u0628 \u062A\u0627\u0646\u064A", code: "rate_limited" },
    { status: 429 }
  );
  res.headers.set("Retry-After", String(Math.max(1, retryAfterSec)));
  res.headers.set("Cache-Control", "no-store");
  return res;
}
export function enforceRate(req, gate, limit, windowMs) {
  var r = rateLimit(gate + "|" + clientIp(req), limit, windowMs);
  return r.ok ? null : tooManyResponse(r.retryAfterSec);
}
export async function enforceAuthRate(req, gate, identifier) {
  var ip = clientIp(req);
  var idPart = String(identifier || "").replace(/[^0-9a-zA-Z@._-]/g, "").slice(0, 40);
  var dbRes = await dbRateLimit(gate + "|acct|" + ip + "|" + idPart, 5, 6e4);
  if (dbRes) {
    if (!dbRes.ok) return tooManyResponse(dbRes.retryAfterSec);
  } else {
    var perAccount = rateLimit(gate + "|acct|" + ip + "|" + idPart, 5, 6e4);
    if (!perAccount.ok) return tooManyResponse(perAccount.retryAfterSec);
  }
  var perAcctGlobal = await dbRateLimit(gate + "|acct-any-ip|" + idPart, 20, 6e4);
  if (perAcctGlobal && !perAcctGlobal.ok) return tooManyResponse(perAcctGlobal.retryAfterSec);
  var perIp = rateLimit(gate + "|ip|" + ip, 30, 6e4);
  if (!perIp.ok) return tooManyResponse(perIp.retryAfterSec);
  return null;
}

// @ts-nocheck
import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
var globalForPrisma = globalThis;
var _prisma = globalForPrisma._prismaInstance;
export async function withRetry(fn, retries, delayMs) {
  if (retries === void 0) {
    retries = 3;
  }
  if (delayMs === void 0) {
    delayMs = 200;
  }
  for (var attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      var msg = error && (error.message || "");
      var code = error && (error.code || "");
      var isLocked = msg.indexOf("database is locked") !== -1 || code === "SQLITE_BUSY";
      var isTransient = code === "CONNRESET" || code === "ECONNRESET" || code === "ETIMEDOUT";
      if ((isLocked || isTransient) && attempt < retries) {
        await new Promise(function(r) {
          setTimeout(r, delayMs * (attempt + 1));
        });
        continue;
      }
      throw error;
    }
  }
  throw new Error("withRetry: unexpected fallthrough");
}
function createPrismaClient() {
  if (typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers") {
    var cfUrl = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "";
    if (cfUrl.indexOf("libsql://") !== 0 && cfUrl.indexOf("https://") !== 0) {
      throw new Error("\u0645\u0646\u0635\u0629 \u0627\u0644\u0645\u0633\u062A\u0631 \u0639\u0644\u0649 \u0643\u0644\u0627\u0648\u062F \u0641\u0644\u064A\u0631 \u0645\u062D\u062A\u0627\u062C\u0629 \u0642\u0627\u0639\u062F\u0629 \u0628\u064A\u0627\u0646\u0627\u062A Turso \u2014 \u0636\u064A\u0641 TURSO_DATABASE_URL \u0648 TURSO_AUTH_TOKEN \u0641\u064A \u0645\u062A\u063A\u064A\u0631\u0627\u062A \u0627\u0644\u0628\u064A\u0626\u0629 (Settings \u2192 Variables and Secrets)");
    }
  }
  var dbUrl = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "file:./db/custom.db";
  if (!process.env.DATABASE_URL && dbUrl !== "file:./db/custom.db") {
    process.env.DATABASE_URL = dbUrl;
  }
  if (process.env.TURSO_AUTH_TOKEN || dbUrl.indexOf("libsql://") === 0 || dbUrl.indexOf("https://") === 0) {
    var authToken = process.env.TURSO_AUTH_TOKEN || process.env.DATABASE_AUTH_TOKEN || "";
    var libsqlOpts = { url: dbUrl };
    if (authToken) {
      libsqlOpts.authToken = authToken;
    }
    var adapter = new PrismaLibSQL(libsqlOpts);
    return new PrismaClient({ adapter, log: [] });
  }
  if (process.env.VERCEL && dbUrl.indexOf("file:") === 0) {
    try {
      var fsMod = require("fs");
      var pathMod = require("path");
      var WritableDb = "/tmp/mr-sabry-db.sqlite";
      var bundledPath = pathMod.join(process.cwd(), "db", "custom.db");
      if (!fsMod.existsSync(WritableDb)) {
        try {
          if (fsMod.existsSync(bundledPath)) fsMod.copyFileSync(bundledPath, WritableDb);
        } catch (e) {
        }
      }
      if (fsMod.existsSync(WritableDb)) {
        dbUrl = "file:" + WritableDb;
        process.env.DATABASE_URL = dbUrl;
      }
    } catch (e) {
    }
  }
  return new PrismaClient({
    log: process.env.NODE_ENV !== "production" ? ["query"] : []
  });
}
export var db = _prisma || createPrismaClient();
if (process.env.NODE_ENV !== "production") {
  globalForPrisma._prismaInstance = db;
}
export async function safeWrite(fn) {
  return withRetry(fn, 3, 300);
}

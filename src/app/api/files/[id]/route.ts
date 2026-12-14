import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isAdmin, verifyVideoToken } from "@/lib/video-guard";
export async function GET(request, { params }) {
  try {
    var { id } = await params;
    const { searchParams } = new URL(request.url);
    var metaRows = await db.$queryRawUnsafe(
      "SELECT length(data) AS L, substr(data, length(data) - 3, 4) AS tail, fileType, filename, category FROM Media WHERE id = ? LIMIT 1",
      id
    );
    var meta = metaRows && metaRows[0];
    if (!meta || !Number(meta.L)) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }
    var dataLen = Number(meta.L);
    var tail64 = String(meta.tail || "");
    var padCount = 0;
    for (var pi = tail64.length - 1; pi >= 0 && tail64[pi] === "="; pi--) padCount++;
    var totalBytes = Math.max(0, Math.floor(dataLen / 4) * 3 - padCount);
    var contentType = meta.fileType || "application/octet-stream";
    var fileName = meta.filename || "download";
    const wantDownload = searchParams.get("dl") === "1";
    const safeFileName = (fileName || "download").replace(/[\r\n"\\]/g, "_");
    const asciiFallback = safeFileName.replace(/[^\x20-\x7E]/g, "_") || "download";
    var disposition = (wantDownload ? "attachment" : "inline") + '; filename="' + asciiFallback + '"';
    if (safeFileName !== asciiFallback) {
      try {
        disposition += "; filename*=UTF-8''" + encodeURIComponent(safeFileName);
      } catch (e) {
      }
    }
    if (String(contentType).startsWith("video/") && meta.category !== "gallery") {
      const token = searchParams.get("token");
      const reqId = searchParams.get("req") || "";
      const adminId = searchParams.get("adminId") || "";
      const tokenOk = token ? await verifyVideoToken(token, id, reqId) : false;
      const adminOk = adminId ? await isAdmin(adminId) : false;
      var isIntroPublic = false;
      try {
        var introRows = await db.$queryRawUnsafe(
          "SELECT value FROM SiteConfig WHERE key = 'intro_video_url' LIMIT 1"
        );
        var introVal = introRows && introRows[0] ? String(introRows[0].value || "") : "";
        isIntroPublic = !!introVal && introVal.indexOf(id) !== -1;
      } catch (e) {
      }
      let isHowToPublic = false;
      try {
        const howtoRows = await db.$queryRawUnsafe(
          "SELECT value FROM SiteConfig WHERE key = 'howto_video_url' LIMIT 1"
        );
        const howtoVal = howtoRows && howtoRows[0] ? String(howtoRows[0].value || "") : "";
        isHowToPublic = !!howtoVal && howtoVal.indexOf(id) !== -1;
      } catch (e) {
      }
      let isTeacherPublic = false;
      try {
        const tvRows = await db.$queryRawUnsafe(
          "SELECT value FROM SiteConfig WHERE key = 'teacher_video_url' LIMIT 1"
        );
        const tvVal = tvRows && tvRows[0] ? String(tvRows[0].value || "") : "";
        isTeacherPublic = !!tvVal && tvVal.indexOf(id) !== -1;
      } catch (e) {
      }
      if (!tokenOk && !adminOk && !isIntroPublic && !isHowToPublic && !isTeacherPublic) {
        return NextResponse.json(
          { error: "\u063A\u064A\u0631 \u0645\u0633\u0645\u0648\u062D \u2014 \u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0628\u064A\u062A\u0634\u063A\u0644 \u0645\u0646 \u062F\u0627\u062E\u0644 \u0627\u0644\u0645\u0646\u0635\u0629 \u0628\u0633" },
          { status: 403 }
        );
      }
    }
    const rangeHeader = request.headers.get("range");
    if (rangeHeader) {
      const m = rangeHeader.match(/bytes=(\d*)-(\d*)/);
      if (m) {
        var rStart = m[1] ? parseInt(m[1], 10) : 0;
        var rEndReq = m[2] ? parseInt(m[2], 10) : totalBytes - 1;
        if (isNaN(rStart) || rStart < 0) rStart = 0;
        if (isNaN(rEndReq) || rEndReq >= totalBytes) rEndReq = totalBytes - 1;
        if (rStart >= totalBytes || rStart > rEndReq) {
          return new NextResponse(null, {
            status: 416,
            headers: { "Content-Range": "bytes */" + totalBytes }
          });
        }
        var rEnd = Math.min(rEndReq, rStart + 4 * 1024 * 1024 - 1);
        var b64Start = Math.floor(rStart / 3) * 4;
        var b64End = Math.min(dataLen, Math.ceil((rEnd + 1) / 3) * 4);
        var partRows = await db.$queryRawUnsafe(
          "SELECT substr(data, ?, ?) AS part FROM Media WHERE id = ? LIMIT 1",
          b64Start + 1,
          b64End - b64Start,
          id
        );
        var part64 = partRows && partRows[0] ? String(partRows[0].part || "") : "";
        var decoded = atob(part64);
        var innerOffset = rStart % 3;
        var len = rEnd - rStart + 1;
        var bytes = new Uint8Array(len);
        for (var bi = 0; bi < len; bi++) bytes[bi] = decoded.charCodeAt(innerOffset + bi);
        return new NextResponse(bytes, {
          status: 206,
          headers: {
            "Content-Type": contentType,
            "Content-Disposition": disposition,
            "Content-Range": "bytes " + rStart + "-" + rEnd + "/" + totalBytes,
            "Accept-Ranges": "bytes",
            "Content-Length": String(len),
            "Cache-Control": "private, no-store"
          }
        });
      }
    }
    var fullRows = await db.$queryRawUnsafe(
      "SELECT data FROM Media WHERE id = ? LIMIT 1",
      id
    );
    var full64 = fullRows && fullRows[0] ? String(fullRows[0].data || "") : "";
    if (!full64) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }
    var binaryStr = atob(full64);
    var bytes = new Uint8Array(binaryStr.length);
    for (var i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": disposition,
        // الفيديو محمي فمفيش كاش عام عليه — الصور تنكاش عادي
        // (ر14) سماحية الكاش على إيدج Vercel كمان (s-maxage): صورة المستر
        // بتتخزن على الحافة فأول ما المنصة تفتح التحميل بيبقى سريع —
        // ومحتوى الملف بإيد ثابت (كل ملف جديد بياخد id جديد) ف immutable سليم
        "Cache-Control": String(contentType).startsWith("video/") ? "private, no-store" : "public, max-age=31536000, s-maxage=31536000, immutable",
        "Accept-Ranges": "bytes"
      }
    });
  } catch (error) {
    console.error("File serve error:", error);
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}
export async function DELETE(request, { params }) {
  try {
    var { id } = await params;
    const { searchParams } = new URL(request.url);
    const adminOk = await isAdmin(searchParams.get("adminId"));
    if (!adminOk) {
      return NextResponse.json({ error: "\u063A\u064A\u0631 \u0645\u0635\u0631\u062D" }, { status: 403 });
    }
    var removed = await db.media.delete({ where: { id } }).catch(function(e) {
      return null;
    });
    if (!removed) {
      return NextResponse.json({ error: "\u0627\u0644\u0645\u0644\u0641 \u0645\u0634 \u0645\u0648\u062C\u0648\u062F" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, deleted: id });
  } catch (error) {
    console.error("File delete error:", error);
    return NextResponse.json({ error: "\u062D\u0630\u0641 \u0627\u0644\u0645\u0644\u0641 \u0641\u0634\u0644" }, { status: 500 });
  }
}

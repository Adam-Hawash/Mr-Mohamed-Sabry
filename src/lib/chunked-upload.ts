const CHUNK_SIZE = 3 * 1024 * 1024;
const PARALLEL_UPLOADS = 3;
const UPLOAD_TIMEOUT = 3e5;
const MAX_FILE_MB = 120;
function uploadWithTimeout(url, options) {
  return Promise.race([
    fetch(url, options),
    new Promise(
      (_, reject) => setTimeout(() => reject(new Error("\u0627\u0646\u062A\u0647\u062A \u0645\u0647\u0644\u0629 \u0627\u0644\u0631\u0641\u0639 - \u062D\u0627\u0648\u0644 \u0645\u0644\u0641 \u0623\u0635\u063A\u0631")), UPLOAD_TIMEOUT)
    )
  ]);
}
async function uploadChunkWithRetry(url, options, attempts = 2) {
  var lastErr = null;
  for (var i = 0; i < attempts; i++) {
    try {
      var res = await uploadWithTimeout(url, options);
      if (res.status >= 500 && i < attempts - 1) {
        await new Promise((r) => setTimeout(r, 900));
        continue;
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (i < attempts - 1) await new Promise((r) => setTimeout(r, 900));
    }
  }
  throw lastErr || new Error("\u0641\u0634\u0644 \u0627\u0644\u0631\u0641\u0639");
}
function verifySize(data, expected) {
  if (data && typeof data.size === "number" && data.size !== expected) {
    throw new Error("SIZE_MISMATCH:" + data.size + "/" + expected);
  }
}
function buildChunkForm(file, uploadId, index, total, category) {
  var start = index * CHUNK_SIZE;
  var end = Math.min(start + CHUNK_SIZE, file.size);
  var chunk = file.slice(start, end);
  var fd = new FormData();
  fd.append("file", chunk, file.name);
  fd.append("uploadId", uploadId);
  fd.append("chunkIndex", String(index));
  fd.append("totalChunks", String(total));
  fd.append("fileName", file.name);
  fd.append("category", category);
  return fd;
}
async function readJsonSafe(res) {
  try {
    return await res.json();
  } catch (e) {
    throw new Error("\u0627\u0644\u0633\u064A\u0631\u0641\u0631 \u0631\u062F \u0628\u0631\u062F \u063A\u064A\u0631 \u0645\u062A\u0648\u0642\u0639 (\u0643\u0648\u062F " + res.status + ") \u2014 \u062C\u0631\u0628 \u062A\u0627\u0646\u064A");
  }
}
async function uploadOnce(file, category, onProgress, statusMsg) {
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
  const uploadId = crypto.randomUUID();
  var doneResult = null;
  var completed = 0;
  var markDone = function(data) {
    if (data && data.done && data.filePath && !doneResult) {
      doneResult = {
        filePath: data.filePath,
        fileType: data.fileType || file.type || "application/octet-stream",
        filename: data.filename || file.name,
        size: typeof data.size === "number" ? data.size : file.size,
        done: true
      };
    }
  };
  if (totalChunks <= 1) {
    if (statusMsg) statusMsg("\u062C\u0627\u0631\u064A \u0627\u0644\u0631\u0641\u0639...");
    var res0 = await uploadChunkWithRetry("/api/upload/chunk", { method: "POST", body: buildChunkForm(file, uploadId, 0, 1, category) });
    var data0 = await readJsonSafe(res0);
    if (!res0.ok) throw new Error(data0.error || "\u0641\u0634\u0644 \u0627\u0644\u0631\u0641\u0639");
    markDone(data0);
    if (!doneResult) await finalizeUpload(uploadId, file, category, markDone);
    if (!doneResult) throw new Error("\u0641\u0634\u0644 \u0627\u0644\u0631\u0641\u0639 - \u0627\u0644\u0645\u0644\u0641 \u0645\u0627 \u0627\u062A\u062E\u0632\u0646\u0634");
    verifySize(doneResult, file.size);
    if (onProgress) onProgress(100);
    if (statusMsg) statusMsg("\u062A\u0645 \u0627\u0644\u0631\u0641\u0639 \u0628\u0646\u062C\u0627\u062D!");
    return doneResult;
  }
  var nextIndex = 0;
  var worker = async function() {
    for (; ; ) {
      var i = nextIndex;
      nextIndex++;
      if (i >= totalChunks || doneResult) return;
      var fd = buildChunkForm(file, uploadId, i, totalChunks, category);
      var res = await uploadChunkWithRetry("/api/upload/chunk", { method: "POST", body: fd });
      var data = await readJsonSafe(res);
      if (!res.ok) throw new Error(data.error || "\u062E\u0637\u0623 \u0641\u064A \u0631\u0641\u0639 \u0627\u0644\u062C\u0632\u0621 " + (i + 1));
      markDone(data);
      completed++;
      if (onProgress) onProgress(Math.min(95, Math.round(completed / totalChunks * 95)));
      if (statusMsg) statusMsg("\u062C\u0627\u0631\u064A \u0631\u0641\u0639 \u0623\u062C\u0632\u0627\u0621 \u0627\u0644\u0645\u0644\u0641... " + completed + " \u0645\u0646 " + totalChunks);
    }
  };
  var workers = [];
  for (var w = 0; w < Math.min(PARALLEL_UPLOADS, totalChunks); w++) workers.push(worker());
  await Promise.all(workers);
  if (!doneResult) await finalizeUpload(uploadId, file, category, markDone);
  if (!doneResult) throw new Error("\u0641\u0634\u0644 \u0627\u0644\u0631\u0641\u0639 - \u0644\u0645 \u064A\u062A\u0645 \u0627\u0633\u062A\u0644\u0627\u0645 \u0643\u0644 \u0627\u0644\u0623\u062C\u0632\u0627\u0621");
  verifySize(doneResult, file.size);
  if (onProgress) onProgress(100);
  if (statusMsg) statusMsg("\u062A\u0645 \u0627\u0644\u0631\u0641\u0639 \u0628\u0646\u062C\u0627\u062D!");
  return doneResult;
}
async function finalizeUpload(uploadId, file, category, markDone) {
  try {
    var resF = await uploadWithTimeout("/api/upload/chunk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ finalize: true, uploadId, fileName: file.name, category })
    });
    var dataF = await readJsonSafe(resF);
    if (resF.ok) markDone(dataF);
  } catch (e) {
  }
}
export async function chunkedUpload(file, category, onProgress, statusMsg) {
  var sizeMb = file.size / 1024 / 1024;
  if (sizeMb > MAX_FILE_MB) {
    throw new Error("\u0627\u0644\u0645\u0644\u0641 \u0623\u0643\u0628\u0631 \u0645\u0646 " + MAX_FILE_MB + " \u0645\u064A\u062C\u0627 \u2014 \u0627\u0633\u062A\u062E\u062F\u0645 \u0648\u0636\u0639 \xAB\u0644\u064A\u0646\u0643 \u062E\u0627\u0631\u062C\u064A\xBB \u0644\u0644\u0643\u062A\u0628 \u0627\u0644\u0623\u0643\u0628\u0631");
  }
  try {
    return await uploadOnce(file, category, onProgress, statusMsg);
  } catch (err) {
    const msg = String(err && err.message ? err.message : "");
    if (msg.indexOf("SIZE_MISMATCH") === 0) {
      if (statusMsg) statusMsg("\u0628\u0646\u0631\u062C\u0651\u0639 \u0627\u0644\u0631\u0641\u0639 \u0645\u0646 \u0627\u0644\u0623\u0648\u0644 \u0639\u0634\u0627\u0646 \u0627\u0644\u0645\u0644\u0641 \u064A\u0648\u0635\u0644 \u0643\u0627\u0645\u0644\u0629...");
      const retry = await uploadOnce(file, category, onProgress, statusMsg);
      verifySize(retry, file.size);
      return retry;
    }
    throw err;
  }
}

var MASK_KEY = /(pass|pwd|token|secret|key|cookie|authorization|auth|sig|password)/i;
function maskValue(v) {
  return "\u2022\u2022\u2022";
}
function maskDeep(obj, depth = 0) {
  try {
    if (obj === null || obj === void 0) return obj;
    if (depth > 4) return "[\u2026]";
    if (Array.isArray(obj)) return obj.slice(0, 20).map(function(x) {
      return maskDeep(x, depth + 1);
    });
    if (typeof obj === "object") {
      var out = {};
      var keys = Object.keys(obj);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (MASK_KEY.test(k)) out[k] = maskValue(obj[k]);
        else out[k] = maskDeep(obj[k], depth + 1);
      }
      return out;
    }
    if (typeof obj === "string" && obj.length > 300) return obj.slice(0, 300) + "\u2026";
    return obj;
  } catch (e) {
    return "[unloggable]";
  }
}
export function slog(route, event, fields) {
  try {
    var entry = {
      t: (/* @__PURE__ */ new Date()).toISOString(),
      route,
      event
    };
    if (fields) {
      var m = maskDeep(fields);
      var keys = Object.keys(m);
      for (var i = 0; i < keys.length; i++) entry[keys[i]] = m[keys[i]];
    }
    var line = JSON.stringify(entry);
    if (entry.status && entry.status >= 400) console.error(line);
    else console.log(line);
  } catch (e) {
  }
}
export function shortId(id) {
  var s = String(id || "");
  return s ? s.slice(0, 6) + "\u2026" : "";
}

"use client";
import { useEffect } from "react";
import { create } from "zustand";
var LANG_KEY = "ms_lang";
function applyToDocument(l) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = "ar";
  document.documentElement.dir = "rtl";
}
export function readStoredLang() {
  return "ar";
}
export var useLangStore = create(function() {
  return {
    /* (ص2) الافتراضي عربي — منصة اللغة العربية */
    lang: "ar",
    setLang: function(l) {
      try {
        window.localStorage.setItem(LANG_KEY, "ar");
      } catch (e) {
      }
      applyToDocument("ar");
      useLangStore.setState({ lang: "ar" });
    }
  };
});
export function useT() {
  return function(ar, en) {
    return ar;
  };
}
export function t(ar, en) {
  return ar;
}
export function currentLang() {
  return useLangStore.getState().lang;
}
export function pickConfig(cfg, key, lang, arFallback, enFallback) {
  var v = cfg ? cfg[key] : "";
  if (v && String(v).trim() !== "") return String(v);
  return arFallback || "";
}
export function LangBoot() {
  useEffect(function() {
    applyToDocument("ar");
    useLangStore.setState({ lang: "ar" });
  }, []);
  return null;
}

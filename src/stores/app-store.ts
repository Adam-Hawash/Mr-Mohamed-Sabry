import { create } from "zustand";
import { setGradeDisplayList } from "@/lib/grade-names";
export const GRADES = [
  "\u0631\u0627\u0628\u0639\u0629 \u0627\u0628\u062A\u062F\u0627\u0626\u064A",
  "\u062E\u0645\u0633\u0629 \u0627\u0628\u062A\u062F\u0627\u0626\u064A",
  "\u0627\u0644\u0635\u0641 \u0627\u0644\u0633\u0627\u062F\u0633 \u0627\u0644\u0627\u0628\u062A\u062F\u0627\u0626\u064A",
  "\u0623\u0648\u0644\u0649 \u0625\u0639\u062F\u0627\u062F\u064A",
  "\u062A\u0627\u0646\u064A\u0629 \u0625\u0639\u062F\u0627\u062F\u064A",
  "\u062A\u0627\u0644\u062A\u0629 \u0625\u0639\u062F\u0627\u062F\u064A",
  "\u0623\u0648\u0644\u0649 \u0628\u0643\u0627\u0644\u0648\u0631\u064A\u0627"
];
export const GRADE_SHORT_NAMES = {
  "\u0631\u0627\u0628\u0639\u0629 \u0627\u0628\u062A\u062F\u0627\u0626\u064A": "G4",
  "\u062E\u0645\u0633\u0629 \u0627\u0628\u062A\u062F\u0627\u0626\u064A": "G5",
  "\u0627\u0644\u0635\u0641 \u0627\u0644\u0633\u0627\u062F\u0633 \u0627\u0644\u0627\u0628\u062A\u062F\u0627\u0626\u064A": "G6",
  "\u0623\u0648\u0644\u0649 \u0625\u0639\u062F\u0627\u062F\u064A": "1",
  "\u062A\u0627\u0646\u064A\u0629 \u0625\u0639\u062F\u0627\u062F\u064A": "2",
  "\u062A\u0627\u0644\u062A\u0629 \u0625\u0639\u062F\u0627\u062F\u064A": "3",
  "\u0623\u0648\u0644\u0649 \u0628\u0643\u0627\u0644\u0648\u0631\u064A\u0627": "1B"
};
export const GRADES_EN = [
  { ar: "\u0631\u0627\u0628\u0639\u0629 \u0627\u0628\u062A\u062F\u0627\u0626\u064A", en: "Grade 4", icon: "G4" },
  { ar: "\u062E\u0645\u0633\u0629 \u0627\u0628\u062A\u062F\u0627\u0626\u064A", en: "Grade 5", icon: "G5" },
  { ar: "\u0627\u0644\u0635\u0641 \u0627\u0644\u0633\u0627\u062F\u0633 \u0627\u0644\u0627\u0628\u062A\u062F\u0627\u0626\u064A", en: "Grade 6", icon: "G6" },
  { ar: "\u0623\u0648\u0644\u0649 \u0625\u0639\u062F\u0627\u062F\u064A", en: "Prep 1", icon: "1" },
  { ar: "\u062A\u0627\u0646\u064A\u0629 \u0625\u0639\u062F\u0627\u062F\u064A", en: "Prep 2", icon: "2" },
  { ar: "\u062A\u0627\u0644\u062A\u0629 \u0625\u0639\u062F\u0627\u062F\u064A", en: "Prep 3", icon: "3" },
  { ar: "\u0623\u0648\u0644\u0649 \u0628\u0643\u0627\u0644\u0648\u0631\u064A\u0627", en: "1 Bac", icon: "1B" }
];
export const DEFAULT_GRADES = [
  /* (و72) رابعة وخمسة ابتدائي — طلب المستر حرفيًا: «رابعة ابتدائي / Grade 4
     وخمسة ابتدائي / Grade 5» — قبل السادس الابتدائي (الترتيب المدرسي) */
  { ar: "\u0631\u0627\u0628\u0639\u0629 \u0627\u0628\u062A\u062F\u0627\u0626\u064A", en: "Grade 4", emoji: "4\uFE0F\u20E3", short: "G4" },
  { ar: "\u062E\u0645\u0633\u0629 \u0627\u0628\u062A\u062F\u0627\u0626\u064A", en: "Grade 5", emoji: "5\uFE0F\u20E3", short: "G5" },
  { ar: "\u0627\u0644\u0635\u0641 \u0627\u0644\u0633\u0627\u062F\u0633 \u0627\u0644\u0627\u0628\u062A\u062F\u0627\u0626\u064A", en: "Grade 6", emoji: "6\uFE0F\u20E3", short: "G6" },
  { ar: "\u0623\u0648\u0644\u0649 \u0625\u0639\u062F\u0627\u062F\u064A", en: "Prep 1", emoji: "1\uFE0F\u20E3", short: "1" },
  { ar: "\u062A\u0627\u0646\u064A\u0629 \u0625\u0639\u062F\u0627\u062F\u064A", en: "Prep 2", emoji: "2\uFE0F\u20E3", short: "2" },
  { ar: "\u062A\u0627\u0644\u062A\u0629 \u0625\u0639\u062F\u0627\u062F\u064A", en: "Prep 3", emoji: "3\uFE0F\u20E3", short: "3" },
  { ar: "\u0623\u0648\u0644\u0649 \u0628\u0643\u0627\u0644\u0648\u0631\u064A\u0627", en: "1 Bac", emoji: "\u{1F171}\uFE0F", short: "1B" }
];
export function gradesFromConfig(siteConfig) {
  try {
    var raw = siteConfig ? siteConfig.grades_data : null;
    if (typeof raw === "string" && raw.trim() !== "") {
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        var items = [];
        for (var i = 0; i < parsed.length; i++) {
          var g = parsed[i] || {};
          items.push({
            ar: typeof g.ar === "string" ? g.ar : "",
            en: typeof g.en === "string" ? g.en : "",
            emoji: typeof g.emoji === "string" ? g.emoji : "",
            short: typeof g.short === "string" ? g.short : typeof g.en === "string" && g.en ? g.en : typeof g.ar === "string" ? g.ar : ""
          });
        }
        var hasAny = false;
        for (var j = 0; j < items.length; j++) {
          if (items[j].ar.trim() !== "") {
            hasAny = true;
            break;
          }
        }
        if (hasAny) {
          var exact = [];
          var exactNames = [];
          var exactSeen = {};
          for (var ei = 0; ei < items.length; ei++) {
            var eAr = (items[ei].ar || "").trim();
            if (!eAr) continue;
            if (exactSeen[eAr]) continue;
            exactSeen[eAr] = true;
            exact.push({ ar: eAr, en: (items[ei].en || "").trim(), emoji: (items[ei].emoji || "").trim(), short: (items[ei].short || "").trim() });
            exactNames.push(eAr);
          }
          if (exact.length > 0) {
            setGradeDisplayList(exactNames);
            return exact;
          }
        }
      }
    }
  } catch (e) {
  }
  setGradeDisplayList(DEFAULT_GRADES.map(function(g2) {
    return g2.ar;
  }));
  return DEFAULT_GRADES;
}
export const useAppStore = create((set) => ({
  currentView: "landing",
  setView: (view) => set({ currentView: view }),
  currentStudent: null,
  // ربط الجلسة بين الصفحات: /videos/[id] وصفحة الدفع بيبوا على localStorage
  // (mg_student) لأنهم routes منفصلة والـ store بيتصفّر مع كل تحميل صفحة.
  // من غير الحفظ ده: صفحة الفيديو بتفتح من غير هوية الطالب → مفيش ووترمارك
  // باسمه + التقدم مش بيتحفظ + الفيديوهات المدفوعة بتبان مقفولة (مش بيفتح).
  setCurrentStudent: (student) => {
    try {
      if (typeof window !== "undefined") {
        if (student) localStorage.setItem("mg_student", JSON.stringify(student));
        else localStorage.removeItem("mg_student");
      }
    } catch (e) {
    }
    set({ currentStudent: student });
  },
  currentAdmin: null,
  setCurrentAdmin: (admin) => set({ currentAdmin: admin }),
  currentParent: null,
  // (2026-و37) جلسة ولي الأمر زي جلسة الطالب بالظبط: localStorage حتى ترجع
  // بعد الـ reload من غير تسجيل دخول من الأول (نفس علاج مشكلة الخروج)
  setCurrentParent: (parent) => {
    try {
      if (typeof window !== "undefined") {
        if (parent) localStorage.setItem("mg_parent", JSON.stringify(parent));
        else localStorage.removeItem("mg_parent");
      }
    } catch (e) {
    }
    set({ currentParent: parent });
  },
  isAdminLoggedIn: false,
  setAdminLoggedIn: (v) => set({ isAdminLoggedIn: v }),
  showStudentLogin: false,
  setShowStudentLogin: (v) => set({ showStudentLogin: v }),
  showStudentRegister: false,
  setShowStudentRegister: (v) => set({ showStudentRegister: v }),
  showAdminLogin: false,
  setShowAdminLogin: (v) => set({ showAdminLogin: v }),
  adminTab: "students",
  setAdminTab: (tab) => set({ adminTab: tab }),
  studentTab: "videos",
  setStudentTab: (tab) => set({ studentTab: tab }),
  siteConfig: {},
  setSiteConfig: (config) => set({ siteConfig: config }),
  configLoaded: false,
  setConfigLoaded: (v) => set({ configLoaded: v }),
  socialLinks: {
    social_facebook: "",
    social_whatsapp_channel: "",
    social_instagram: "",
    social_youtube: ""
  },
  setSocialLinks: (links) => set({ socialLinks: links }),
  stats: null,
  setStats: (stats) => set({ stats }),
  pendingPaymentVideo: null,
  setPendingPaymentVideo: (v) => set({ pendingPaymentVideo: v }),
  logout: () => set({
    currentStudent: null,
    currentParent: null,
    currentAdmin: null,
    isAdminLoggedIn: false,
    currentView: "landing",
    adminTab: "students",
    studentTab: "videos",
    showStudentLogin: false,
    showStudentRegister: false,
    showAdminLogin: false,
    pendingPaymentVideo: null
  })
}));

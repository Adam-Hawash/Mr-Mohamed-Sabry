"use client";
import { useAppStore } from "@/stores/app-store";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { ProverbsMarquee } from "@/components/landing/ProverbsMarquee";
import { Reveal } from "@/components/landing/Reveal";
import { DailyInfoToast } from "@/components/student/DailyInfoToast";
import { StudentPendingView } from "@/components/landing/StudentPendingView";
import { StudentPaymentView } from "@/components/landing/StudentPaymentView";
import { LoginView, RegisterView } from "@/components/landing/AuthPages";
import dynamic from "next/dynamic";
import { useEffect, useState, useRef } from "react";
import { Loader2 } from "lucide-react";
const HeroSection = dynamic(() => import("@/components/landing/HeroSection"), {
  loading: () => <div className="min-h-[70vh] bg-background" />
});
const FeaturesGuideSection = dynamic(() => import("@/components/landing/FeaturesGuideSection"), {
  loading: () => <div className="h-20" />
});
const FeaturesSection = dynamic(() => import("@/components/landing/FeaturesSection").then(function(m) {
  return { default: m.FeaturesSection };
}), {
  loading: () => <div className="h-20" />
});
const HowToVideoSection = dynamic(() => import("@/components/landing/HowToVideoSection").then(function(m) {
  return { default: m.HowToVideoSection || m.default };
}), {
  loading: () => <div className="h-20" />
});
const IntroVideoSection = dynamic(() => import("@/components/landing/IntroVideoSection").then(function(m) {
  return { default: m.IntroVideoSection || m.default };
}), {
  loading: () => <div className="h-20" />
});
const TeacherVideoSection = dynamic(() => import("@/components/landing/TeacherVideoSection").then(function(m) {
  return { default: m.TeacherVideoSection || m.default };
}), {
  loading: () => <div className="h-20" />
});
const GradesSection = dynamic(() => import("@/components/landing/GradesSection").then(function(m) {
  return { default: m.GradesSection };
}), {
  loading: () => <div className="h-20" />
});
const TipsSection = dynamic(() => import("@/components/landing/TipsSection"), {
  loading: () => <div className="h-20" />
});
const LessonsSection = dynamic(() => import("@/components/landing/LessonsSection"), {
  loading: () => <div className="h-20" />,
  ssr: false
});
const WhatsAppButton = dynamic(() => import("@/components/landing/WhatsAppButton").then((m) => ({ default: m.WhatsAppButton })), {
  ssr: false
});
const FloatingLoginButton = dynamic(() => import("@/components/landing/FloatingLoginButton").then(function(m) {
  return { default: m.FloatingLoginButton };
}), {
  ssr: false
});
const VideoProtection = dynamic(() => import("@/components/landing/VideoProtection").then((m) => ({ default: m.VideoProtection })), {
  ssr: false
});
const StudentPortal = dynamic(() => import("@/components/student/StudentPortal").then((m) => ({ default: m.default || m.StudentPortal })), {
  loading: () => <div className="flex items-center justify-center py-20"><div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" /></div>
});
const ParentPortal = dynamic(() => import("@/components/parent/ParentPortal").then((m) => ({ default: m.ParentPortal })), {
  loading: () => <div className="flex items-center justify-center py-20"><div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" /></div>
});
const ParentLoginView = dynamic(() => import("@/components/parent/ParentAuthPages").then((m) => ({ default: m.ParentLoginView })), {
  loading: () => <div className="flex items-center justify-center py-20"><div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" /></div>
});
const ParentRegisterView = dynamic(() => import("@/components/parent/ParentAuthPages").then((m) => ({ default: m.ParentRegisterView })), {
  loading: () => <div className="flex items-center justify-center py-20"><div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" /></div>
});
const AdminDashboard = dynamic(() => import("@/components/admin/AdminDashboard").then((m) => ({ default: m.default || m.AdminDashboard })), {
  loading: () => <div className="flex items-center justify-center py-20"><div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" /></div>
});
/* (و150 التحصين) بوابة الأدمن على الكلينت — ضد استغلال كونسول Fiber/Zustand:
   حتى لو حد لفّ الحالة بالكونسول وحط currentView = "admin-dashboard"
   وحطّ بيانات أدمن مزوّرة في الذاكرة/localStorage، لوحة الأدمن عمرها ما
   بتترندر غير لما السيرفر يتأكد من الكوكي الموقّع عبر /api/admin/whoami.
   على الفشل: المفتاح القديم بيتشال من localStorage والحالة بترجع لاندنج. */
function AdminGate() {
  const [gateOk, setGateOk] = useState(false);
  const [gateDone, setGateDone] = useState(false);
  useEffect(() => {
    var dead = false;
    fetch("/api/admin/whoami", { cache: "no-store" }).then(function(r) {
      if (dead) return;
      if (r.ok) {
        setGateOk(true);
      } else {
        setGateDone(true);
        try {
          localStorage.removeItem("mg_admin");
          localStorage.removeItem("mg_admin_community_seen");
        } catch (e0) {}
        try {
          useAppStore.getState().logout();
        } catch (e1) {}
      }
    }).catch(function() {
      if (!dead) setGateDone(true);
    });
    return function() { dead = true; };
  }, []);
  if (gateOk) return <AdminDashboard />;
  if (gateDone) return null;
  return <div className="flex items-center justify-center py-20" aria-busy="true"><div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" /></div>;
}
var MIN_LOADING_MS = 600;
var MAX_LOADING_MS = 3e3;
export default function HomePage() {
  var store = useAppStore();
  var currentView = store.currentView || "landing";
  var siteConfig = store.siteConfig || {};
  var configLoaded = store.configLoaded;
  var setSiteConfig = store.setSiteConfig;
  var setConfigLoaded = store.setConfigLoaded;
  var setStats = store.setStats;
  const [appReady, setAppReady] = useState(false);
  const startTimeRef = useRef(Date.now());
  useEffect(function() {
    try {
      var h = String(window.location.hash || "").replace("#", "");
      if (h === "parent-login") {
        var par = store.currentParent;
        store.setView && store.setView(par && par.id ? "parent-portal" : "parent-login");
        if (window.history && window.history.replaceState) window.history.replaceState(null, "", window.location.pathname);
      }
    } catch (eHash) {
    }
    try {
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(function() {
        });
        navigator.serviceWorker.addEventListener("message", function(ev) {
          var d = ev && ev.data ? ev.data : null;
          if (!d || d.type !== "parent-notification-click") return;
          try {
            var st = store;
            if (st.currentParent && st.currentParent.id) st.setView && st.setView("parent-portal");
            else st.setView && st.setView("parent-login");
          } catch (eSwp) {
          }
        });
      }
    } catch (eSw) {
    }
    var dataReady = false;
    var minTimerDone = false;
    var minTimer = setTimeout(function() {
      minTimerDone = true;
      if (dataReady) setAppReady(true);
    }, MIN_LOADING_MS);
    var maxTimer = setTimeout(function() {
      setAppReady(true);
    }, MAX_LOADING_MS);
    Promise.all([
      fetch("/api/config").then(function(r) {
        return r.json();
      }).catch(function() {
        return {};
      }),
      fetch("/api/stats").then(function(r) {
        return r.json();
      }).catch(function() {
        return {};
      })
    ]).then(function(results) {
      var cfg = results[0];
      var sta = results[1];
      if (cfg && cfg.error && cfg.defaults) {
        cfg = cfg.defaults;
      }
      if (cfg && !configLoaded) {
        setSiteConfig(cfg);
        setConfigLoaded(true);
      }
      if (sta && sta.totalStudents !== void 0) {
        setStats(sta);
      }
      dataReady = true;
      if (minTimerDone) {
        clearTimeout(maxTimer);
        setAppReady(true);
      }
    });
    return function() {
      clearTimeout(minTimer);
      clearTimeout(maxTimer);
    };
  }, []);
  const showFooter = currentView === "landing";
  const showWhatsApp = currentView === "landing" || currentView === "auth-login" || currentView === "auth-register";
  if (!appReady) {
    return <div className="fixed inset-0 z-[9999] overflow-hidden bg-[#0d0a07] flex flex-col items-center justify-center">
        {
      /* خلفية فخمة: تدرج داكن + زخرفة المخطوطة العربية + توهجات مذهبة */
    }
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#241b10_0%,#0d0a07_70%)]" />
        <div className="absolute inset-0 bg-[url('/images/hero-pattern.jpg')] bg-cover bg-center opacity-[0.07]" />
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#C49A38]/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#C49A38]/10 blur-3xl" />

        <div className="relative z-10 flex flex-col items-center gap-5 px-6">
          {
      /* وسم «لغة الضاد» — هوية عربية فخمة */
    }
          <div className="flex items-center gap-2 rounded-full border border-[#C49A38]/50 bg-[#C49A38]/10 px-4 py-1.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#E9C766] to-[#8B6914] text-[15px] font-bold leading-none text-[#171208]" style={{ fontFamily: "Amiri, serif" }}>ض</span>
            <span className="text-sm font-bold text-[#E5BE5A]" style={{ fontFamily: "Amiri, serif" }}>لغة الضاد</span>
          </div>

          {
      /* صورة المستر كاملة — مربع بإطار مذهب مزدوج مش قاصصة وشه بس */
    }
          <div className="relative mt-2">
            <div className="absolute -inset-4 rounded-[1.75rem] bg-[#C49A38]/20 blur-2xl" />
            <div className="relative h-40 w-40 rounded-[1.4rem] bg-gradient-to-br from-[#E9C766] via-[#C49A38] to-[#8B6914] p-[3px] shadow-[0_0_40px_rgba(196,154,56,0.35)]">
              <div className="h-full w-full rounded-[1.3rem] border border-[#C49A38]/40 bg-[#0d0a07] p-[2px]">
                {
      /* eslint-disable-next-line @next/next/no-img-element */
    }
                <img src="/images/teacher-square.png" alt="مستر محمد صبري" className="h-full w-full rounded-[1.15rem] object-cover" />
              </div>
            </div>
            {
      /* ميدالية حرف الضاد على ركن الإطار */
    }
            <div className="absolute -top-3 -right-3 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#171208] bg-gradient-to-br from-[#E9C766] to-[#8B6914] shadow-lg">
              <span className="text-xl font-bold leading-none text-[#171208]" style={{ fontFamily: "Amiri, serif" }}>ض</span>
            </div>
          </div>

          <div className="text-center space-y-1.5">
            <h1 className="text-3xl font-bold tracking-wide text-[#E5BE5A] sm:text-4xl" style={{ fontFamily: "Amiri, serif" }}>
              منصة الأوائل
            </h1>
            <p className="text-sm text-[#C9B48A]" style={{ fontFamily: "Amiri, serif" }}>مستر محمد صبري — اللغة العربية</p>
          </div>

          {
      /* فاصل زخرفي مذهب */
    }
          <div className="flex items-center gap-2 text-[#C49A38]/70" aria-hidden="true">
            <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#C49A38]/70" />
            <span className="text-lg leading-none" style={{ fontFamily: "Amiri, serif" }}>✦</span>
            <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#C49A38]/70" />
          </div>

          <div className="flex items-center gap-3 justify-center">
            <Loader2 className="h-4 w-4 animate-spin text-[#C49A38]" />
            <p className="text-sm text-[#C9B48A]">جاري التحميل...</p>
          </div>
        </div>
      </div>;
  }
  return <div className={"min-h-screen flex flex-col" + (currentView === "landing" ? " sabry-v1" : "")}>
      <VideoProtection />
      <Navbar />

      {
    /* (ر10) معلومة/حكمة اليوم بطلب المستر — عامة للكل على الصفحة الرئيسية
       جنب الهيرو سيكشن حتى اللي مش مسجلين، وبتفضل ثابتة معاه حتى بعد تسجيل
       الدخول — وبتتقفل بس لما يدوس على الـ X — من غير أي وقت خالص */
  }
      {currentView !== "admin-dashboard" && <DailyInfoToast />}

      {currentView === "landing" && <main className="flex-1">
          <HeroSection />
          {
    /* (ص5) شريط الحكم والأمثال المتحرك — من الديزاين الأصلي بالحرف */
  }
          <ProverbsMarquee />

          {
    /* (ص119) الفيديو التعريفي عن المنصة — بعد الهيرو مباشرة (زي زيكولا) */
  }
          <Reveal><IntroVideoSection /></Reveal>
          {
    /* (ص5) تأثير «لما بنزل الحاجات بتتكون» — كل قسم بيظهر بتلاشي وصعود */
  }
          <Reveal><FeaturesGuideSection /></Reveal>
          <Reveal><FeaturesSection /></Reveal>
          {
    /* (G-2) فيديو «إزاي تستخدم المنصة» — بعد المميزات وقبل صفوف الصفوف
       الدراسية — وبيظهر بس لما الأدمن يكون ضاف فيديو من لوحة التحكم */
  }
          <Reveal><HowToVideoSection /></Reveal>
          <Reveal><GradesSection /></Reveal>
          {
    /* (2026-و29) أفضل 3 طلاب بقوا في النافبار (زرار أوائل الطلبة) بدل الرئيسية */
  }
          <Reveal><LessonsSection /></Reveal>
          <Reveal><TipsSection /></Reveal>
          {
    /* (ص119) فيديو تعريف المستر — آخر سكشن في الصفحة
       (ز23: معرض الصور اتشال من المنصة بطلب المستر) */
  }
          <Reveal><TeacherVideoSection /></Reveal>
        </main>}

      {currentView === "auth-login" && <main className="flex-1">
          <LoginView />
        </main>}

      {currentView === "auth-register" && <main className="flex-1">
          <RegisterView />
        </main>}

      {currentView === "student-pending" && <StudentPendingView />}
      {currentView === "student-portal" && <StudentPortal />}
      {currentView === "student-payment" && <StudentPaymentView />}
      {currentView === "admin-dashboard" && <AdminGate />}

      {
    /* (2026-و37) شاشات ولي الأمر */
  }
      {currentView === "parent-login" && <main className="flex-1">
          <ParentLoginView />
        </main>}
      {currentView === "parent-register" && <main className="flex-1">
          <ParentRegisterView />
        </main>}
      {currentView === "parent-portal" && <ParentPortal />}

      {showFooter && <Footer />}
      {showWhatsApp && <WhatsAppButton />}
      {showWhatsApp && <FloatingLoginButton />}
    </div>;
}

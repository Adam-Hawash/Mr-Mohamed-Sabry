"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppStore } from "@/stores/app-store";
import {
  LogOut,
  UserPlus,
  LogIn,
  Menu,
  X,
  Loader2,
  LayoutDashboard,
  Shield,
  Youtube,
  BookOpenText,
  Trophy,
  CalendarClock
} from "lucide-react";
import { toast } from "sonner";
import { ThemeToggle, LangToggle } from "@/components/platform-toggles";
import { useT, useLangStore, pickConfig } from "@/lib/i18n";
import { TopStudentsDialog } from "./TopStudentsDialog";
import { InstallPwaButton } from "@/components/InstallPwaButton";
export function Navbar() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [topStudentsOpen, setTopStudentsOpen] = useState(false);
  const T = useT();
  var lang = useLangStore(function(s) {
    return s.lang;
  });
  const {
    currentView,
    setView,
    showAdminLogin,
    setShowAdminLogin,
    currentStudent,
    currentAdmin,
    isAdminLoggedIn,
    setCurrentAdmin,
    setAdminLoggedIn,
    logout,
    siteConfig
  } = useAppStore();
  const cfg = siteConfig;
  const instructorPhoto = cfg.instructor_photo || "";
  const youtubeLink = cfg.social_youtube || "";
  const navName = pickConfig(cfg, "navbar_brand", lang, "Mr. Mohamed Sabry", "Mr. Mohamed Sabry");
  const isAuthenticated = !!currentStudent || isAdminLoggedIn;
  const isAuthPage = currentView === "auth-login" || currentView === "auth-register";
  const handleLogout = () => {
    logout();
    setMobileMenu(false);
    toast.success("\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062E\u0631\u0648\u062C \u0628\u0646\u062C\u0627\u062D");
  };
  const handleGoHome = () => {
    if (currentAdmin && isAdminLoggedIn) return;
    setView("landing");
    setMobileMenu(false);
  };
  const handleLoginClick = () => {
    setView("auth-login");
    setMobileMenu(false);
  };
  const handleRegisterClick = () => {
    setView("auth-register");
    setMobileMenu(false);
  };
  return <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
        {
    /* (و43) توقيع المطور فوق النافبار — نص عادي من غير قلب ولا ألوان ولا أيقونات */
  }
        {currentView === "landing" && <div className="w-full border-b border-border/50 bg-background/95">
            <a
    href={cfg.hero_developer_url || "https://prime-developer-portfolio-11.vercel.app"}
    target="_blank"
    rel="noopener noreferrer"
    title="Developer Portfolio"
    className="flex items-center justify-center py-2 text-[13px] font-medium md:text-[15px] text-muted-foreground hover:text-foreground hover:underline underline-offset-2 transition-colors"
  >
              <span dir="ltr">
                {cfg.footer_made_by_label || "Developed by Adam Hawash"}
              </span>
            </a>
          </div>}
        {
    /* (2026-و76) px-3 على الموبايل — توفير 8px عشان صف النافبار المزφο
      (أوائل + Geometry + ثيم + همبرجر + سويتش اللغة) ما يعديش 390px */
  }
        <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between px-3 sm:px-6">
          {
    /* Brand - Right side (RTL start) */
  }
          <button
    onClick={handleGoHome}
    className="flex items-center gap-2 transition-opacity hover:opacity-80 cursor-pointer shrink-0"
  >
            {instructorPhoto ? <img
    src={instructorPhoto}
    alt="Mr. Mohamed Sabry"
    width={36}
    height={36}
    className="h-9 w-9 rounded-xl object-cover border border-primary/40 shadow-sm"
  /> : <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <span className="text-xs font-bold">MG</span>
              </div>}
            <div className="hidden sm:block">
              {
    /* (ز34 — طلب المستر) البراند «منصة الأوائل» بالخط العربي (رقعة) */
  }
              <h1 className="font-ruqaa text-base font-bold leading-tight text-foreground whitespace-nowrap">
                {navName}
              </h1>
            </div>
          </button>

          {
    /* Desktop Nav */
  }
          <nav className="hidden md:flex items-center gap-2">
            {
    /* (2026-و32) أوائل الطلبة أول عنصر — طلب المستر: «في منصات مش شيماء تبقى هي الاولانيه برده» */
  }
            <button
    type="button"
    onClick={function() {
      setTopStudentsOpen(true);
    }}
    title="أوائل الطلبة — أفضل 3 طلاب"
    className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-sm font-bold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/10 transition-colors cursor-pointer"
  >
              <Trophy className="h-4 w-4" />
              {T("\u0623\u0648\u0627\u0626\u0644 \u0627\u0644\u0637\u0644\u0628\u0629", "Top Students")}
            </button>
            {
    /* (ص119) قواعد النحو — المنصة لغة عربية فبقيت قواعد النحو بدل قوانين الهندسة */
  }
            <a
    href="/grammar-rules"
    title="قواعد النحو — كل قواعد اللغة العربية بالأمثلة والإعراب"
    className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-sm font-bold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
  >
              <BookOpenText className="h-4 w-4" />
              قواعد النحو
            </a>
            {
    /* (و43) مواعيد السنتر اتشالت من النافبار الديسك توب بطلب المستر —
      بتفضل في قايمة الموبايل وصفحة /schedule شغالة زي ما هي */
  }
            {
    /* (2026-و110) زرار «التطبيق» في الرئيسية — ظاهر دايمًا في الديسكتوب لكل الحالات */
  }
            <InstallPwaButton variant="outline" size="sm" className="min-h-[44px] rounded-xl" />
            {currentStudent ? <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">
                  {T("\u0645\u0631\u062D\u0628\u0627\u064B", "Welcome")},{" "}
                  <span className="font-semibold text-foreground">
                    {currentStudent.name}
                  </span>
                </span>
                <Button
    variant="outline"
    size="sm"
    className="min-h-[44px]"
    onClick={handleLogout}
  >
                  <LogOut className="h-4 w-4 ml-1" />
                  {T("\u062E\u0631\u0648\u062C", "Logout")}
                </Button>
              </div> : isAdminLoggedIn && currentAdmin ? <div className="flex items-center gap-3">
                <Button
    variant="ghost"
    size="sm"
    className="min-h-[44px] text-foreground"
    onClick={() => setView("admin-dashboard")}
  >
                  <LayoutDashboard className="h-4 w-4 ml-1" />
                  {T("\u0644\u0648\u062D\u0629 \u0627\u0644\u062A\u062D\u0643\u0645", "Dashboard")}
                </Button>
                <Button
    variant="outline"
    size="sm"
    className="min-h-[44px]"
    onClick={handleLogout}
  >
                  <LogOut className="h-4 w-4 ml-1" />
                  {T("\u062E\u0631\u0648\u062C", "Logout")}
                </Button>
              </div> : <>
                <Button
    variant="outline"
    size="sm"
    className="min-h-[44px] bg-card border-border hover:bg-muted text-foreground rounded-xl transition-all duration-200"
    onClick={handleLoginClick}
  >
                  <LogIn className="h-4 w-4 ml-1" />
                  {T("\u0633\u062C\u0644 \u062F\u062E\u0648\u0644\u0643", "Login")}
                </Button>
                <Button
    size="sm"
    className="min-h-[44px] bg-[#0F3D3E] hover:bg-[#0a2e2f] dark:bg-[#1e3a5f] dark:hover:bg-[#16294a] text-white rounded-xl transition-all duration-200 shadow-sm"
    onClick={handleRegisterClick}
  >
                  <UserPlus className="h-4 w-4 ml-1" />
                  {T("\u0627\u0639\u0645\u0644 \u062D\u0633\u0627\u0628", "Sign Up")}
                </Button>
              </>}
          </nav>

          {
    /* YouTube + Theme Toggle + Mobile Menu Button
       (2026-و76) gap-1 على الموبايل — 5 عناصر لازم ييقعدوا في 390px */
  }
          <div className="flex items-center gap-1 sm:gap-2">
            {
    /* (2026-و32) «أوائل الطلبة» أول عنصر في الموبايل — طلب المستر: في منصات مش شيماء تبقى الأولى */
  }
            <button
    type="button"
    onClick={function() {
      setTopStudentsOpen(true);
    }}
    title="أوائل الطلبة — أفضل 3"
    aria-label="أوائل الطلبة — أفضل 3 طلاب"
    className="md:hidden flex items-center gap-1 min-h-[36px] px-2 rounded-lg text-emerald-800 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/40 hover:bg-emerald-500/20 transition-colors cursor-pointer"
  >
              <Trophy className="h-4 w-4" />
              <span className="text-[11px] font-bold">الأوائل</span>
            </button>
            {
    /* Geometry Laws — ظاهر على طول في الموبايل فوق من غير فتح القائمة
       (طلب المستر: «عاوزه يبقى باين في الموبايل»)
       (2026-و29) طلب المستر: الأيقونة لوحدها مش كفاية — اكتبوا Geometry جنبها */
  }
            <a
    href="/grammar-rules"
    title="قواعد النحو — قواعد اللغة العربية"
    aria-label="قواعد النحو — قواعد اللغة العربية"
    className="md:hidden flex items-center gap-1 min-h-[36px] px-2 rounded-lg text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 transition-colors"
  >
              <BookOpenText className="h-4 w-4" />
              <span className="text-[11px] font-bold">النحو</span>
            </a>
            {youtubeLink && /* (2026-و76) آيفون مخفي على الموبايل الصغير — بيتعوض بأول عنصر في
     قايمة الهامبرجر عشان صف النافبار ما يعديش عرض الشاشة (390px) */
  <a
    href={youtubeLink}
    target="_blank"
    rel="noopener noreferrer"
    className="hidden sm:flex items-center justify-center min-h-[44px] min-w-[44px] text-muted-foreground hover:text-red-500 transition-colors"
    title="YouTube"
  >
                <Youtube className="h-4 w-4" />
              </a>}

            {
    /* (و64) زرار الثيم — موحد في كل المنصة
       (2026-و76) سويتش اللغة اتنقل لآخر الصف — أقصى طرف النافبار */
  }
            <ThemeToggle />

            {
    /* Mobile Hamburger */
  }
            <Button
    variant="ghost"
    size="icon"
    className="md:hidden h-9 w-9 min-h-[36px] min-w-[36px]"
    onClick={() => setMobileMenu(!mobileMenu)}
    aria-label={mobileMenu ? "\u0625\u063A\u0644\u0627\u0642 \u0627\u0644\u0642\u0627\u0626\u0645\u0629" : "\u0641\u062A\u062D \u0627\u0644\u0642\u0627\u0626\u0645\u0629"}
  >
              {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            {
    /* (2026-و76) سويتش اللغة EN|عربي — آخر عنصر في طرف النافبار
       (بعد الهامبرجر) وباين على الموبايل والديسكتوب من غير ما تفتح القايمة */
  }
            <LangToggle />
          </div>
        </div>

        {
    /* Mobile Menu */
  }
        {mobileMenu && <div className="md:hidden border-t bg-background/95 backdrop-blur-md px-4 py-3 space-y-2">
            {
    /* (2026-و76) YouTube أول عنصر في قايمة الموبايل — عوّض الأيقونة
       اللي اتخفت من صف النافبار على الشاشات الصغيرة */
  }
            {youtubeLink && <a
    href={youtubeLink}
    target="_blank"
    rel="noopener noreferrer"
    onClick={() => setMobileMenu(false)}
    className="flex items-center gap-2 min-h-[44px] px-3 rounded-xl border border-border bg-muted/40 text-foreground font-bold text-sm"
  >
                <Youtube className="h-4 w-4 text-red-500" />
                YouTube
              </a>}
            {
    /* (2026-و32) أوائل الطلبة أول عنصر في قايمة الموبايل — طلب المستر */
  }
            <button
    type="button"
    onClick={function() {
      setMobileMenu(false);
      setTopStudentsOpen(true);
    }}
    className="flex items-center gap-2 min-h-[44px] px-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-bold text-sm cursor-pointer"
  >
              <Trophy className="h-4 w-4" />
              {T("\u0623\u0648\u0627\u0626\u0644 \u0627\u0644\u0637\u0644\u0628\u0629", "Top Students")}
            </button>
            {
    /* (ص119) قواعد النحو — ظاهر للكل: زائر/طالب/أدمن */
  }
            <a
    href="/grammar-rules"
    onClick={() => setMobileMenu(false)}
    className="flex items-center gap-2 min-h-[44px] px-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold text-sm"
  >
              <BookOpenText className="h-4 w-4" />
              قواعد النحو — اللغة العربية
            </a>
            {
    /* (و35) مواعيد السنتر في قايمة الموبايل */
  }
            <a
    href="/schedule"
    onClick={() => setMobileMenu(false)}
    className="flex items-center gap-2 min-h-[44px] px-3 rounded-xl border border-border bg-muted/40 text-foreground font-bold text-sm"
  >
              <CalendarClock className="h-4 w-4" />
              {T("\u0645\u0648\u0627\u0639\u064A\u062F \u0627\u0644\u0633\u0646\u062A\u0631 \u2014 \u062C\u062F\u0648\u0644 \u0627\u0644\u062D\u0635\u0635", "Center Schedule")}
            </a>
            {
    /* (2026-و106) زر تثبيت المنصة كتطبيق على الموبايل — PWA */
  }
            <div className="flex [&_button]:w-full [&_button]:justify-center [&_button]:min-h-[44px]">
              <InstallPwaButton variant="outline" />
            </div>
            {currentStudent ? <>
                <p className="text-sm text-muted-foreground py-2">
                  {T("\u0645\u0631\u062D\u0628\u0627\u064B", "Welcome")},{" "}
                  <span className="font-semibold text-foreground">
                    {currentStudent.name}
                  </span>
                </p>
                <Button
    variant="outline"
    size="sm"
    className="w-full min-h-[44px]"
    onClick={handleLogout}
  >
                  <LogOut className="h-4 w-4 ml-1" />
                  {T("\u062E\u0631\u0648\u062C", "Logout")}
                </Button>
              </> : isAdminLoggedIn && currentAdmin ? <>
                <Button
    variant="ghost"
    size="sm"
    className="w-full min-h-[44px] justify-start text-foreground"
    onClick={() => {
      setView("admin-dashboard");
      setMobileMenu(false);
    }}
  >
                  <LayoutDashboard className="h-4 w-4 ml-2" />
                  {T("\u0644\u0648\u062D\u0629 \u0627\u0644\u062A\u062D\u0643\u0645", "Dashboard")}
                </Button>
                <Button
    variant="outline"
    size="sm"
    className="w-full min-h-[44px]"
    onClick={handleLogout}
  >
                  <LogOut className="h-4 w-4 ml-1" />
                  {T("\u062E\u0631\u0648\u062C", "Logout")}
                </Button>
              </> : <>
                <Button
    variant="outline"
    size="sm"
    className="w-full min-h-[44px] bg-card border-border hover:bg-muted text-foreground rounded-xl transition-all duration-200"
    onClick={handleLoginClick}
  >
                  <LogIn className="h-4 w-4 ml-1" />
                  {T("\u0633\u062C\u0644 \u062F\u062E\u0648\u0644\u0643", "Login")}
                </Button>
                <Button
    size="sm"
    className="w-full min-h-[44px] bg-[#0F3D3E] hover:bg-[#0a2e2f] dark:bg-[#1e3a5f] dark:hover:bg-[#16294a] text-white rounded-xl transition-all duration-200 shadow-sm"
    onClick={handleRegisterClick}
  >
                  <UserPlus className="h-4 w-4 ml-1" />
                  {T("\u0627\u0639\u0645\u0644 \u062D\u0633\u0627\u0628", "Sign Up")}
                </Button>
              </>}
          </div>}
      </header>

      {
    /* (2026-و29) دايلوج أوائل الطلبة — أول 3 طلاب */
  }
      <TopStudentsDialog open={topStudentsOpen} onOpenChange={setTopStudentsOpen} />

      {
    /* Admin Login Dialog - Hidden Entry Point */
  }
      <AdminLoginDialog />
    </>;
}
function AdminLoginDialog() {
  const {
    showAdminLogin,
    setShowAdminLogin,
    setCurrentAdmin,
    setAdminLoggedIn,
    setView
  } = useAppStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const handleLogin = async () => {
    if (!email || !password) {
      toast.error("\u0627\u0644\u0631\u062C\u0627\u0621 \u0625\u062F\u062E\u0627\u0644 \u0627\u0644\u0628\u0631\u064A\u062F \u0648\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631");
      return;
    }
    if (loading) return;
    setLoading(true);
    setStatusMsg("\u062C\u0627\u0631\u064A \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u0627\u0644\u0633\u064A\u0631\u0641\u0631...");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15e3);
    try {
      setStatusMsg("\u062C\u0627\u0631\u064A \u0627\u0644\u062A\u062D\u0642\u0642 \u0645\u0646 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A...");
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        signal: controller.signal
      });
      const data = await res.json();
      if (res.ok) {
        setStatusMsg("\u062C\u0627\u0631\u064A \u062A\u062D\u0645\u064A\u0644 \u0644\u0648\u062D\u0629 \u0627\u0644\u062A\u062D\u0643\u0645...");
        setCurrentAdmin(data.admin);
        setAdminLoggedIn(true);
        setShowAdminLogin(false);
        setView("admin-dashboard");
        toast.success("\u0645\u0631\u062D\u0628\u0627\u064B \u0628\u0643 \u0641\u064A \u0644\u0648\u062D\u0629 \u0627\u0644\u062A\u062D\u0643\u0645");
      } else {
        toast.error(data.error || "\u062E\u0637\u0623 \u0641\u064A \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644");
      }
    } catch (err) {
      if (err.name === "AbortError") {
        toast.error("\u0627\u0646\u062A\u0647\u062A \u0645\u0647\u0644\u0629 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u2014 \u062D\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649");
      } else {
        toast.error("\u062D\u062F\u062B \u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u0627\u062A\u0635\u0627\u0644");
      }
    } finally {
      clearTimeout(timeout);
      setLoading(false);
      setStatusMsg("");
    }
  };
  return <Dialog open={showAdminLogin} onOpenChange={(open) => {
    if (!loading) setShowAdminLogin(open);
  }}>
      <DialogContent className="sm:max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-center gap-2 text-lg">
            <Shield className="h-5 w-5 text-primary" />
            دخول المشرفين
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          {/* (و150 التحصين) حقول دخول المشرفين داخل فورم صحيح — تحذير كروم + autoComplete */}
          <form noValidate autoComplete="on" onSubmit={function(e) { e.preventDefault(); }}>
          <div className="space-y-2">
            <Label htmlFor="admin-dialog-email" className="text-foreground">
              البريد الإلكتروني
            </Label>
            <Input
    id="admin-dialog-email"
    type="email"
    placeholder="البريد الإلكتروني"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    onKeyDown={(e) => e.key === "Enter" && !loading && handleLogin()}
    dir="ltr"
    className="min-h-[44px]"
    disabled={loading}
    autoComplete="email"
  />
          </div>
          <div className="space-y-2">
            <Label htmlFor="admin-dialog-password" className="text-foreground">
              كلمة المرور
            </Label>
            <Input
    id="admin-dialog-password"
    type="password"
    placeholder="كلمة المرور"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    onKeyDown={(e) => e.key === "Enter" && !loading && handleLogin()}
    dir="ltr"
    className="min-h-[44px]"
    disabled={loading}
    autoComplete="current-password"
  />
          </div>
          {statusMsg && <p className="text-xs text-center text-muted-foreground animate-pulse">{statusMsg}</p>}
          <Button
    type="button"
    className="w-full min-h-[44px] font-semibold"
    onClick={handleLogin}
    disabled={loading}
  >
            {loading ? <>
                <Loader2 className="h-4 w-4 ml-2 animate-spin" />
                جاري تسجيل الدخول...
              </> : "\u062F\u062E\u0648\u0644 \u0644\u0648\u062D\u0629 \u0627\u0644\u062A\u062D\u0643\u0645"}
          </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>;
}

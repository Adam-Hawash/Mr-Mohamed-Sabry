"use client";
import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { UserCheck, Users, Smartphone, BellRing, Trash2, Search, RefreshCw, Loader2, GraduationCap } from "lucide-react";
import { toast } from "sonner";
function formatDate(v) {
  try {
    if (!v) return "\u2014";
    var d = new Date(v);
    if (isNaN(d.getTime())) return String(v);
    return d.toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric" });
  } catch (e) {
    return String(v || "\u2014");
  }
}
export function ParentsManager({ adminId }) {
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [confirmFor, setConfirmFor] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const loadParents = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const res = await fetch("/api/admin/parents?adminId=" + encodeURIComponent(adminId), { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "\u062E\u0637\u0623 \u0641\u064A \u062A\u062D\u0645\u064A\u0644 \u0623\u0648\u0644\u064A\u0627\u0621 \u0627\u0644\u0623\u0645\u0648\u0631", { duration: 8e3 });
        setParents([]);
      } else {
        setParents(data.parents || []);
      }
    } catch {
      toast.error("\u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u2014 \u062C\u0631\u0628 \u062A\u062D\u0645\u064A\u0644 \u062A\u0627\u0646\u064A");
    }
    setLoading(false);
  };
  useEffect(() => {
    loadParents();
  }, [adminId]);
  const filtered = useMemo(() => {
    const norm = (v) => String(v || "").replace(/[٠-٩]/g, (x) => String("\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".indexOf(x))).trim().toLowerCase();
    const q = norm(search);
    if (!q) return parents;
    return parents.filter((p) => {
      if (norm(p.name).includes(q) || norm(p.phone).includes(q)) return true;
      for (var i = 0; i < (p.students || []).length; i++) {
        if (norm(p.students[i].name).includes(q) || norm(p.students[i].phone).includes(q)) return true;
      }
      return false;
    });
  }, [parents, search]);
  const handleDelete = async () => {
    if (!confirmFor || deleting) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/admin/parents?adminId=" + encodeURIComponent(adminId), {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: confirmFor.id })
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        toast.success("\u062A\u0645 \u0645\u0633\u062D \u062D\u0633\u0627\u0628 \u0648\u0644\u064A \u0627\u0644\u0623\u0645\u0631 (\xAB" + (confirmFor.name || confirmFor.phone) + "\xBB) \u0646\u0647\u0627\u0626\u064A\u064B\u0627 \u2014 \u0627\u0644\u0637\u0627\u0644\u0628 \u0648\u062F\u0631\u062C\u0627\u062A\u0647 \u0645\u0627 \u0627\u062A\u0644\u0645\u0633\u0648\u0634");
        setConfirmFor(null);
        loadParents(false);
      } else {
        toast.error(data.error || "\u0641\u0634\u0644 \u0627\u0644\u062D\u0630\u0641 \u2014 \u062C\u0631\u0628 \u062A\u0627\u0646\u064A", { duration: 8e3 });
      }
    } catch {
      toast.error("\u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u2014 \u062C\u0631\u0628 \u062A\u0627\u0646\u064A");
    }
    setDeleting(false);
  };
  return <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="shrink-0 h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
                <UserCheck className="h-4.5 w-4.5 text-primary" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-lg">أولياء الأمور</CardTitle>
                <p className="text-xs text-muted-foreground">كل اللي عملوا حساب متابعة لأولادهم — تقدر تمسح منهم</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث بالاسم أو الرقم أو اسم الابن…" className="pr-9 w-full sm:w-72 min-h-[40px]" />
              </div>
              <Button size="icon" variant="outline" className="h-10 w-10 shrink-0" onClick={() => loadParents()} aria-label="تحديث القائمة">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? <div className="space-y-2">
              {[0, 1, 2].map((i) => <div key={i} className="h-16 rounded-xl bg-muted/60 animate-pulse" />)}
            </div> : filtered.length === 0 ? <div className="text-center py-10">
              <UserCheck className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm font-semibold text-foreground">{search ? "\u0645\u0641\u064A\u0634 \u0646\u062A\u064A\u062C\u0629 \u0644\u0644\u0628\u062D\u062B \u062F\u0647" : "\u0645\u0641\u064A\u0634 \u0623\u0648\u0644\u064A\u0627\u0621 \u0623\u0645\u0648\u0631 \u0645\u0633\u062C\u0644\u064A\u0646 \u0644\u0633\u0647"}</p>
              <p className="text-xs text-muted-foreground mt-1">{search ? "\u062C\u0631\u0628 \u0627\u0633\u0645 \u0623\u0648 \u0631\u0642\u0645 \u062A\u0627\u0646\u064A" : "\u0623\u0648\u0644 \u0645\u0627 \u0648\u0627\u062D\u062F \u064A\u0639\u0645\u0644 \u062D\u0633\u0627\u0628 \u0645\u062A\u0627\u0628\u0639\u0629 \u0647\u064A\u0638\u0647\u0631 \u0647\u0646\u0627"}</p>
            </div> : <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1 [scrollbar-width:thin]">
              {filtered.map((p) => <div key={p.id} className="rounded-xl border border-border bg-card px-3.5 py-3 flex items-center justify-between gap-3 flex-wrap hover:bg-muted/30 transition-colors">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-foreground truncate">{p.name || "\u0648\u0644\u064A \u0623\u0645\u0631"}</p>
                      <span className="text-xs text-muted-foreground" dir="ltr">{p.phone}</span>
                      {p.pushDevices > 0 ? <Badge variant="outline" className="gap-1 text-[10px] border-emerald-500/30 text-emerald-600 bg-emerald-500/[0.06]">
                          <Smartphone className="h-3 w-3" />{p.pushDevices} جهاز إشعارات
                        </Badge> : <Badge variant="outline" className="text-[10px] text-muted-foreground">مفيش إشعارات مفعّلة</Badge>}
                      {p.notifications > 0 && <Badge variant="outline" className="gap-1 text-[10px]">
                          <BellRing className="h-3 w-3" />{p.notifications} إشعار
                        </Badge>}
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
                      {(p.students || []).length > 0 ? p.students.map((s) => <span key={s.id} className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">
                            <GraduationCap className="h-3 w-3 text-primary" />{s.name}{s.grade ? " \u2014 " + s.grade : ""}
                          </span>) : <span className="text-[11px] text-amber-600 font-medium">⚠️ حسابه مش مربوط بطالب (الطالب ممكن يكون اتمسح)</span>}
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1">مسجل من {formatDate(p.createdAt)}</p>
                  </div>
                  <Button
    size="sm"
    variant="outline"
    className="h-9 gap-1.5 text-xs text-destructive border-destructive/30 hover:bg-destructive/10 shrink-0"
    onClick={() => setConfirmFor(p)}
  >
                    <Trash2 className="h-3.5 w-3.5" />
                    مسح
                  </Button>
                </div>)}
            </div>}
          {!loading && parents.length > 0 && <p className="text-[11px] text-muted-foreground mt-3 flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" />
              الإجمالي: {parents.length} ولي أمر{search && filtered.length !== parents.length ? " \u2014 \u0645\u0646\u0647\u0645 " + filtered.length + " \u0641\u064A \u0646\u062A\u0627\u064A\u062C \u0627\u0644\u0628\u062D\u062B" : ""}
            </p>}
        </CardContent>
      </Card>

      <AlertDialog open={!!confirmFor} onOpenChange={(v) => {
    if (!v) setConfirmFor(null);
  }}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>تمسح حساب ولي الأمر ده نهائيًا؟</AlertDialogTitle>
            <AlertDialogDescription className="leading-relaxed">
              «{confirmFor?.name || confirmFor?.phone}» — هيتمسح حسابه ورقمه وكل إشعاراته وأجهزته المفعّلة
              {confirmFor && confirmFor.students.length > 0 ? <> — بس <span className="font-bold text-foreground">الطلاب نفسهم ودرجاتهم مش هتتلمس</span> (أبناءه: {confirmFor.students.map((s) => s.name).join("\u060C ")})</> : null}
              . الحذف مفيش له رجعة.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>سيبك — متمسحوش</AlertDialogCancel>
            <AlertDialogAction
    onClick={(e) => {
      e.preventDefault();
      handleDelete();
    }}
    disabled={deleting}
    className="bg-destructive text-white hover:bg-destructive/90"
  >
              {deleting ? <Loader2 className="h-4 w-4 ml-1.5 animate-spin" /> : <Trash2 className="h-4 w-4 ml-1.5" />}
              {deleting ? "\u062C\u0627\u0631\u064A \u0627\u0644\u0645\u0633\u062D\u2026" : "\u0627\u0645\u0633\u062D\u0647 \u0646\u0647\u0627\u0626\u064A\u064B\u0627"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>;
}

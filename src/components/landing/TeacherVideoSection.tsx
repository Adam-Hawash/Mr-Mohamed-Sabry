"use client";
import { useAppStore } from "@/stores/app-store";
import { introVideoKind } from "@/lib/intro-video";
import { ConfigVideoPlayer } from "@/components/landing/ConfigVideoPlayer";
import { GraduationCap } from "lucide-react";
export function TeacherVideoSection() {
  let siteConfig = useAppStore(function(s) {
    return s.siteConfig;
  });
  let teacherName = String(siteConfig.hero_title_line2 || "\u0645\u0633\u062A\u0631 \u0645\u062D\u0645\u062F \u0635\u0628\u0631\u064A").trim() || "\u0645\u0633\u062A\u0631 \u0645\u062D\u0645\u062F \u0635\u0628\u0631\u064A";
  let url = String(siteConfig.teacher_video_url || "").trim();
  const kind = introVideoKind(url);
  if (kind === "none") return null;
  return <section id="teacher-video" className="py-12 sm:py-20" aria-label="فيديو عن المستر">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            فيديو عن المستر
          </span>
          <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
            تعرّف على {teacherName}
          </h2>
        </div>

        <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
          <div className="aspect-video w-full bg-black">
            <ConfigVideoPlayer url={url} title="فيديو عن المستر — منصة الأوائل" />
          </div>
        </div>
      </div>
    </section>;
}
export default TeacherVideoSection;

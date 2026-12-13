"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Save, Upload, Loader2, Image as ImageIcon, Trash2, Link2, Layout, GraduationCap, Compass, Lightbulb, BookOpen, Globe, CalendarClock, PlusCircle, MonitorPlay, PlayCircle, Clapperboard } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { useAppStore } from "@/stores/app-store";
import { chunkedUpload } from "@/lib/chunked-upload";
import { normalizeIntroVideoUrl } from "@/lib/intro-video";
import { ConfigVideoPlayer } from "@/components/landing/ConfigVideoPlayer";
import { parseCustomContent, emptyCustomItem } from "@/lib/custom-content";
import { toEmbedUrl, isPlatformFile } from "@/lib/howto-video";
var TEXT_SECTIONS = [
  {
    id: "navbar",
    title: "\u0634\u0631\u064A\u0637 \u0627\u0644\u062A\u0646\u0642\u0644",
    titleEn: "Navbar",
    icon: Layout,
    fields: [
      { key: "navbar_brand", label: "\u0627\u0633\u0645 \u0627\u0644\u0645\u0648\u0642\u0639 \u0641\u064A \u0627\u0644\u0646\u0627\u0641\u0628\u0627\u0631", type: "text" },
      { key: "navbar_subtitle", label: "\u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0641\u0631\u0639\u064A \u0641\u064A \u0627\u0644\u0646\u0627\u0641\u0628\u0627\u0631", type: "text" }
    ]
  },
  {
    id: "hero",
    title: "\u0627\u0644\u0642\u0633\u0645 \u0627\u0644\u0631\u0626\u064A\u0633\u064A",
    titleEn: "Hero Section",
    icon: GraduationCap,
    fields: [
      { key: "hero_badge", label: "\u0634\u0627\u0631\u0629 \u0627\u0644\u0628\u0637\u0644 | Hero Badge", type: "text" },
      { key: "hero_title_line1", label: "\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0628\u0637\u0644 \u0633\u0637\u0631 1", type: "text" },
      { key: "hero_title_line2", label: "\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0628\u0637\u0644 \u0633\u0637\u0631 2", type: "text" },
      { key: "hero_subtitle", label: "\u0646\u0635 \u0627\u0644\u0628\u0637\u0644 | Hero Subtitle", type: "textarea" },
      { key: "hero_stat1_value", label: "\u0625\u062D\u0635\u0627\u0626\u064A\u0629 1 \u0627\u0644\u0642\u064A\u0645\u0629", type: "text" },
      { key: "hero_stat1_label", label: "\u0625\u062D\u0635\u0627\u0626\u064A\u0629 1 \u0627\u0644\u062A\u0633\u0645\u064A\u0629", type: "text" },
      { key: "hero_stat2_value", label: "\u0625\u062D\u0635\u0627\u0626\u064A\u0629 2 \u0627\u0644\u0642\u064A\u0645\u0629", type: "text" },
      { key: "hero_stat2_label", label: "\u0625\u062D\u0635\u0627\u0626\u064A\u0629 2 \u0627\u0644\u062A\u0633\u0645\u064A\u0629", type: "text" },
      { key: "hero_stat3_value", label: "\u0625\u062D\u0635\u0627\u0626\u064A\u0629 3 \u0627\u0644\u0642\u064A\u0645\u0629", type: "text" },
      { key: "hero_stat3_label", label: "\u0625\u062D\u0635\u0627\u0626\u064A\u0629 3 \u0627\u0644\u062A\u0633\u0645\u064A\u0629", type: "text" },
      { key: "instructor_name", label: "\u0627\u0633\u0645 \u0627\u0644\u0645\u0639\u0644\u0645 | Instructor Name", type: "text" },
      { key: "instructor_title", label: "\u0644\u0642\u0628 \u0627\u0644\u0645\u0639\u0644\u0645 | Instructor Title", type: "text" },
      { key: "hero_developer_url", label: "\u0631\u0627\u0628\u0637 Prime Developer Portfolio", type: "text" },
      { key: "prime_developer_url", label: "\u0631\u0627\u0628\u0637 Prime Developer (Powered by)", type: "text" },
      { key: "hero_developer_label", label: "\u0643\u0644\u0645\u0629 Prime Developer (\u0627\u0644\u0646\u0635 \u0627\u0644\u0638\u0627\u0647\u0631)", type: "text" },
      { key: "footer_made_by_label", label: "\u0643\u0644\u0645\u0629 Made by ... (\u0627\u0644\u0646\u0635 \u0627\u0644\u0638\u0627\u0647\u0631 \u0641\u064A \u0627\u0644\u0641\u0648\u062A\u0631)", type: "text" }
    ]
  },
  {
    id: "features",
    title: "\u0642\u0633\u0645 \u0627\u0644\u0645\u0645\u064A\u0632\u0627\u062A",
    titleEn: "Features Section",
    icon: BookOpen,
    fields: [
      { key: "features_title", label: "\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0642\u0633\u0645", type: "text" },
      { key: "features_subtitle", label: "\u0648\u0635\u0641 \u0627\u0644\u0642\u0633\u0645", type: "textarea" },
      { key: "feature1_title", label: "\u0645\u064A\u0632\u0629 1 \u0627\u0644\u0639\u0646\u0648\u0627\u0646", type: "text" },
      { key: "feature1_desc", label: "\u0645\u064A\u0632\u0629 1 \u0627\u0644\u0648\u0635\u0641", type: "textarea" },
      { key: "feature2_title", label: "\u0645\u064A\u0632\u0629 2 \u0627\u0644\u0639\u0646\u0648\u0627\u0646", type: "text" },
      { key: "feature2_desc", label: "\u0645\u064A\u0632\u0629 2 \u0627\u0644\u0648\u0635\u0641", type: "textarea" },
      { key: "feature3_title", label: "\u0645\u064A\u0632\u0629 3 \u0627\u0644\u0639\u0646\u0648\u0627\u0646", type: "text" },
      { key: "feature3_desc", label: "\u0645\u064A\u0632\u0629 3 \u0627\u0644\u0648\u0635\u0641", type: "textarea" },
      { key: "feature4_title", label: "\u0645\u064A\u0632\u0629 4 \u0627\u0644\u0639\u0646\u0648\u0627\u0646", type: "text" },
      { key: "feature4_desc", label: "\u0645\u064A\u0632\u0629 4 \u0627\u0644\u0648\u0635\u0641", type: "textarea" }
    ]
  },
  {
    id: "grades",
    title: "\u0627\u0644\u0633\u0646\u0648\u0627\u062A \u0627\u0644\u062F\u0631\u0627\u0633\u064A\u0629",
    titleEn: "Grades Section",
    icon: BookOpen,
    fields: [
      { key: "grades_title", label: "\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0642\u0633\u0645", type: "text" },
      { key: "grades_subtitle", label: "\u0648\u0635\u0641 \u0627\u0644\u0642\u0633\u0645", type: "textarea" }
    ]
  },
  {
    id: "schedule",
    title: "\u0645\u0648\u0627\u0639\u064A\u062F \u0627\u0644\u0633\u0646\u062A\u0631",
    titleEn: "Schedule Page",
    icon: CalendarClock,
    fields: [
      { key: "schedule_title", label: "\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0635\u0641\u062D\u0629", type: "text" },
      { key: "schedule_badge", label: "\u0634\u0627\u0631\u0629 \u0627\u0644\u0635\u0641\u062D\u0629", type: "text" },
      { key: "schedule_subtitle", label: "\u0648\u0635\u0641 \u0627\u0644\u0635\u0641\u062D\u0629", type: "textarea" },
      { key: "schedule_brand", label: "\u0627\u0633\u0645 \u0627\u0644\u0628\u0631\u0627\u0646\u062F \u062A\u062D\u062A \u0627\u0644\u0639\u0646\u0648\u0627\u0646", type: "text" },
      { key: "schedule_footer_note", label: "\u0645\u0644\u0627\u062D\u0638\u0629 \u0627\u0644\u0641\u0648\u062A\u0631", type: "textarea" },
      { key: "schedule_data", label: "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u0648\u0627\u0639\u064A\u062F (JSON) - \u0627\u062A\u0631\u0643\u0647 \u0641\u0627\u0631\u063A \u0644\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0627\u0644\u0645\u0648\u0627\u0639\u064A\u062F \u0627\u0644\u0627\u0641\u062A\u0631\u0627\u0636\u064A\u0629", type: "textarea" }
    ]
  },
  {
    id: "tips",
    title: "\u0646\u0635\u0627\u0626\u062D \u0627\u0644\u0623\u0633\u062A\u0627\u0630",
    titleEn: "Tips Section",
    icon: Lightbulb,
    fields: [
      { key: "tips_badge", label: "\u0634\u0627\u0631\u0629 \u0627\u0644\u0642\u0633\u0645", type: "text" },
      { key: "tips_title", label: "\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0642\u0633\u0645", type: "text" },
      { key: "tips_subtitle", label: "\u0648\u0635\u0641 \u0627\u0644\u0642\u0633\u0645", type: "textarea" },
      { key: "tips_card1_title", label: "\u0646\u0635\u064A\u062D\u0629 1 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0639\u0631\u0628\u064A", type: "text" },
      { key: "tips_card1_title_en", label: "\u0646\u0635\u064A\u062D\u0629 1 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0625\u0646\u062C\u0644\u064A\u0632\u064A", type: "text" },
      { key: "tips_card1_desc", label: "\u0646\u0635\u064A\u062D\u0629 1 - \u0627\u0644\u0648\u0635\u0641", type: "textarea" },
      { key: "tips_card2_title", label: "\u0646\u0635\u064A\u062D\u0629 2 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0639\u0631\u0628\u064A", type: "text" },
      { key: "tips_card2_title_en", label: "\u0646\u0635\u064A\u062D\u0629 2 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0625\u0646\u062C\u0644\u064A\u0632\u064A", type: "text" },
      { key: "tips_card2_desc", label: "\u0646\u0635\u064A\u062D\u0629 2 - \u0627\u0644\u0648\u0635\u0641", type: "textarea" },
      { key: "tips_card3_title", label: "\u0646\u0635\u064A\u062D\u0629 3 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0639\u0631\u0628\u064A", type: "text" },
      { key: "tips_card3_title_en", label: "\u0646\u0635\u064A\u062D\u0629 3 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0625\u0646\u062C\u0644\u064A\u0632\u064A", type: "text" },
      { key: "tips_card3_desc", label: "\u0646\u0635\u064A\u062D\u0629 3 - \u0627\u0644\u0648\u0635\u0641", type: "textarea" },
      { key: "tips_card4_title", label: "\u0646\u0635\u064A\u062D\u0629 4 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0639\u0631\u0628\u064A", type: "text" },
      { key: "tips_card4_title_en", label: "\u0646\u0635\u064A\u062D\u0629 4 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0625\u0646\u062C\u0644\u064A\u0632\u064A", type: "text" },
      { key: "tips_card4_desc", label: "\u0646\u0635\u064A\u062D\u0629 4 - \u0627\u0644\u0648\u0635\u0641", type: "textarea" }
    ]
  },
  {
    id: "guide",
    title: "\u062F\u0644\u064A\u0644 \u0627\u0644\u0627\u0633\u062A\u062E\u062F\u0627\u0645",
    titleEn: "Guide Section",
    icon: Compass,
    fields: [
      { key: "guide_badge", label: "\u0634\u0627\u0631\u0629 \u0627\u0644\u0642\u0633\u0645", type: "text" },
      { key: "guide_title", label: "\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0642\u0633\u0645", type: "text" },
      { key: "guide_subtitle", label: "\u0648\u0635\u0641 \u0627\u0644\u0642\u0633\u0645", type: "textarea" },
      { key: "guide_card1_title", label: "\u062E\u0637\u0648\u0629 1 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0639\u0631\u0628\u064A", type: "text" },
      { key: "guide_card1_title_en", label: "\u062E\u0637\u0648\u0629 1 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0625\u0646\u062C\u0644\u064A\u0632\u064A", type: "text" },
      { key: "guide_card1_desc", label: "\u062E\u0637\u0648\u0629 1 - \u0627\u0644\u0648\u0635\u0641", type: "textarea" },
      { key: "guide_card2_title", label: "\u062E\u0637\u0648\u0629 2 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0639\u0631\u0628\u064A", type: "text" },
      { key: "guide_card2_title_en", label: "\u062E\u0637\u0648\u0629 2 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0625\u0646\u062C\u0644\u064A\u0632\u064A", type: "text" },
      { key: "guide_card2_desc", label: "\u062E\u0637\u0648\u0629 2 - \u0627\u0644\u0648\u0635\u0641", type: "textarea" },
      { key: "guide_card3_title", label: "\u062E\u0637\u0648\u0629 3 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0639\u0631\u0628\u064A", type: "text" },
      { key: "guide_card3_title_en", label: "\u062E\u0637\u0648\u0629 3 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0625\u0646\u062C\u0644\u064A\u0632\u064A", type: "text" },
      { key: "guide_card3_desc", label: "\u062E\u0637\u0648\u0629 3 - \u0627\u0644\u0648\u0635\u0641", type: "textarea" },
      { key: "guide_card4_title", label: "\u062E\u0637\u0648\u0629 4 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0639\u0631\u0628\u064A", type: "text" },
      { key: "guide_card4_title_en", label: "\u062E\u0637\u0648\u0629 4 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0625\u0646\u062C\u0644\u064A\u0632\u064A", type: "text" },
      { key: "guide_card4_desc", label: "\u062E\u0637\u0648\u0629 4 - \u0627\u0644\u0648\u0635\u0641", type: "textarea" },
      { key: "guide_card5_title", label: "\u062E\u0637\u0648\u0629 5 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0639\u0631\u0628\u064A", type: "text" },
      { key: "guide_card5_title_en", label: "\u062E\u0637\u0648\u0629 5 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0625\u0646\u062C\u0644\u064A\u0632\u064A", type: "text" },
      { key: "guide_card5_desc", label: "\u062E\u0637\u0648\u0629 5 - \u0627\u0644\u0648\u0635\u0641", type: "textarea" },
      { key: "guide_card6_title", label: "\u062E\u0637\u0648\u0629 6 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0639\u0631\u0628\u064A", type: "text" },
      { key: "guide_card6_title_en", label: "\u062E\u0637\u0648\u0629 6 - \u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0625\u0646\u062C\u0644\u064A\u0632\u064A", type: "text" },
      { key: "guide_card6_desc", label: "\u062E\u0637\u0648\u0629 6 - \u0627\u0644\u0648\u0635\u0641", type: "textarea" }
    ]
  },
  /* (ز23: قسم معرض الصور اتشال بطلب المستر) */
  /* (و78) قسم المحتوى الديناميكي — مش حقول ثابتة، بيرسم CustomContentSection
     (نصائح/مميزات إضافية من غير حدود) — والقديم فضل زي ما هو احتياطي */
  {
    id: "custom-content",
    title: "\u0625\u0636\u0627\u0641\u0629 \u0646\u0635\u0627\u0626\u062D \u0648\u0645\u0645\u064A\u0632\u0627\u062A",
    titleEn: "Add Tips & Features",
    icon: Lightbulb,
    fields: []
  },
  {
    id: "contact",
    title: "\u0627\u0644\u062A\u0648\u0627\u0635\u0644 \u0648\u0627\u0644\u0641\u0648\u062A\u0631",
    titleEn: "Contact & Footer",
    icon: Globe,
    fields: [
      { key: "whatsapp_number", label: "\u0631\u0642\u0645 \u0648\u0627\u062A\u0633\u0627\u0628 (\u0628\u0627\u0644\u0635\u064A\u063A\u0629 \u0627\u0644\u062F\u0648\u0644\u064A\u0629 \u0645\u0646 \u063A\u064A\u0631 + \u0632\u064A 201012345678) \u2014 \u0644\u0648 \u0641\u0627\u0636\u064A \u0632\u0631 \u0627\u0644\u0648\u0627\u062A\u0633\u0627\u0628 \u0627\u0644\u0639\u0627\u0626\u0645 \u0645\u0634 \u0647\u064A\u0638\u0647\u0631", type: "text" },
      { key: "social_facebook", label: "\u0631\u0627\u0628\u0637 \u0641\u064A\u0633\u0628\u0648\u0643", type: "text" },
      { key: "social_whatsapp_channel", label: "\u0631\u0627\u0628\u0637 \u0642\u0646\u0627\u0629 \u0648\u0627\u062A\u0633\u0627\u0628", type: "text" },
      { key: "social_instagram", label: "\u0631\u0627\u0628\u0637 \u0627\u0646\u0633\u062A\u062C\u0631\u0627\u0645", type: "text" },
      { key: "social_youtube", label: "\u0631\u0627\u0628\u0637 \u064A\u0648\u062A\u064A\u0648\u0628", type: "text" },
      { key: "footer_brand", label: "\u0627\u0633\u0645 \u0627\u0644\u0645\u0648\u0642\u0639 \u0641\u064A \u0627\u0644\u0641\u0648\u062A\u0631", type: "text" },
      { key: "footer_copyright", label: "\u0646\u0635 \u062D\u0642\u0648\u0642 \u0627\u0644\u0645\u0644\u0643\u064A\u0629", type: "text" },
      { key: "hero_developer_url", label: "\u0631\u0627\u0628\u0637 Prime Developer Portfolio", type: "text" },
      { key: "prime_developer_url", label: "\u0631\u0627\u0628\u0637 Prime Developer (Powered by)", type: "text" },
      { key: "hero_developer_label", label: "\u0643\u0644\u0645\u0629 Prime Developer (\u0627\u0644\u0646\u0635 \u0627\u0644\u0638\u0627\u0647\u0631)", type: "text" },
      { key: "footer_made_by_label", label: "\u0643\u0644\u0645\u0629 Made by ... (\u0627\u0644\u0646\u0635 \u0627\u0644\u0638\u0627\u0647\u0631 \u0641\u064A \u0627\u0644\u0641\u0648\u062A\u0631)", type: "text" }
    ]
  }
];
var IMAGE_SLOTS = [
  { configKey: "hero_bg_image", label: "\u0635\u0648\u0631\u0629 \u0627\u0644\u0628\u0627\u0646\u0631 (\u0627\u0644\u062E\u0644\u0641\u064A\u0629)", labelEn: "Hero Banner Image", shape: "wide" },
  { configKey: "instructor_photo", label: "\u0635\u0648\u0631\u0629 \u0627\u0644\u0645\u0639\u0644\u0645", labelEn: "Instructor Photo", shape: "circle" },
  { configKey: "site_logo", label: "\u0634\u0639\u0627\u0631 \u0627\u0644\u0645\u0648\u0642\u0639", labelEn: "Site Logo", shape: "wide" },
  { configKey: "tip1_image", label: "\u0635\u0648\u0631\u0629 \u0646\u0635\u064A\u062D\u0629 1", labelEn: "Tip 1 Image", shape: "square" },
  { configKey: "tip2_image", label: "\u0635\u0648\u0631\u0629 \u0646\u0635\u064A\u062D\u0629 2", labelEn: "Tip 2 Image", shape: "square" },
  { configKey: "tips_bg_image", label: "\u0635\u0648\u0631\u0629 \u062E\u0644\u0641\u064A\u0629 \u0642\u0633\u0645 \u0627\u0644\u0646\u0635\u0627\u0626\u062D", labelEn: "Tips Section Background", shape: "wide" },
  { configKey: "tips_section_image", label: "\u0635\u0648\u0631\u0629 \u0642\u0633\u0645 \u0627\u0644\u0646\u0635\u0627\u0626\u062D (\u0627\u0644\u0648\u0633\u0637)", labelEn: "Tips Section Image (Center)", shape: "wide" },
  { configKey: "tip3_image", label: "\u0635\u0648\u0631\u0629 \u0646\u0635\u064A\u062D\u0629 3", labelEn: "Tip 3", shape: "square" },
  { configKey: "favicon_url", label: "\u0623\u064A\u0642\u0648\u0646\u0629 \u0627\u0644\u062A\u0628\u0648\u064A\u0628 (Favicon)", labelEn: "Browser Tab Icon", shape: "square" }
];
function CustomListCard(props) {
  var configKey = props.configKey;
  var items = parseCustomContent(props.config[configKey]);
  var writeItems = function(next) {
    var newConfig = Object.assign({}, props.config);
    newConfig[configKey] = JSON.stringify(next);
    props.setConfig(newConfig);
    return newConfig;
  };
  var handleField = function(idx, field, value) {
    var next = [];
    for (var i = 0; i < items.length; i++) {
      if (i !== idx) {
        next.push(items[i]);
        continue;
      }
      var n = Object.assign({}, items[i]);
      n[field] = value;
      next.push(n);
    }
    writeItems(next);
  };
  var handleSaveItem = async function() {
    var newConfig = Object.assign({}, props.config);
    newConfig[configKey] = JSON.stringify(items);
    props.setConfig(newConfig);
    await props.persistNow(newConfig);
  };
  var handleAdd = async function() {
    var next = items.concat([emptyCustomItem()]);
    var newConfig = writeItems(next);
    await props.persistNow(newConfig);
  };
  var handleDelete = async function(idx) {
    var next = [];
    for (var i = 0; i < items.length; i++) {
      if (i !== idx) next.push(items[i]);
    }
    var newConfig = writeItems(next);
    await props.persistNow(newConfig);
  };
  return <Card>
      <CardHeader>
        <CardTitle className="text-lg">{props.heading}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.length === 0 && <p className="text-xs text-muted-foreground">مفيش عناصر إضافية لسه — اضغط الزرار تحت لإضافة أول عنصر، وهيظهر في اللاندينج بعد الثابتة فورًا.</p>}
        {items.map(function(item, idx) {
    return <div key={"ci-" + idx} className="rounded-lg border border-border/60 p-4 space-y-3 bg-muted/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">{props.itemNoun} #{idx + 1}</span>
                <div className="flex items-center gap-1.5">
                  <Button variant="outline" size="sm" className="h-7" onClick={function() {
      handleSaveItem();
    }}>
                    <Save className="h-3 w-3" />
                    <span className="text-[10px] mr-1">حفظ</span>
                  </Button>
                  <Button variant="ghost" size="sm" className="h-7" onClick={function() {
      handleDelete(idx);
    }}>
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </Button>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label className="text-xs mb-1 block">عنوان عربي</Label>
                  <Input value={item.titleAr} onChange={function(e) {
      handleField(idx, "titleAr", e.target.value);
    }} />
                </div>
                <div>
                  <Label className="text-xs mb-1 block" dir="ltr">Title EN</Label>
                  <Input dir="ltr" value={item.titleEn} onChange={function(e) {
      handleField(idx, "titleEn", e.target.value);
    }} />
                </div>
                <div>
                  <Label className="text-xs mb-1 block">وصف عربي</Label>
                  <Textarea rows={3} value={item.descAr} onChange={function(e) {
      handleField(idx, "descAr", e.target.value);
    }} />
                </div>
                <div>
                  <Label className="text-xs mb-1 block" dir="ltr">Description EN</Label>
                  <Textarea rows={3} dir="ltr" value={item.descEn} onChange={function(e) {
      handleField(idx, "descEn", e.target.value);
    }} />
                </div>
              </div>
            </div>;
  })}
        <Button variant="outline" onClick={function() {
    handleAdd();
  }}>
          <PlusCircle className="h-4 w-4 ml-1" />
          {props.addLabel}
        </Button>
      </CardContent>
    </Card>;
}
function CustomContentSection(props) {
  return <div className="space-y-6">
      <CustomListCard
    heading="نصائح إضافية | Custom Tips"
    configKey="custom_tips"
    addLabel="+ إضافة نصيحة جديدة"
    itemNoun="نصيحة إضافية"
    config={props.config}
    setConfig={props.setConfig}
    persistNow={props.persistNow}
  />
      <CustomListCard
    heading="مميزات إضافية | Custom Features"
    configKey="custom_features"
    addLabel="+ إضافة ميزة جديدة"
    itemNoun="ميزة إضافية"
    config={props.config}
    setConfig={props.setConfig}
    persistNow={props.persistNow}
  />
    </div>;
}
function HowToVideoCard(props) {
  const currentUrl = String(props.config.howto_video_url || "");
  const currentKind = String(props.config.howto_video_kind || "link");
  const linkState = useState("");
  const linkInput = linkState[0];
  const setLinkInput = linkState[1];
  const busyState = useState(null);
  const busy = busyState[0];
  const setBusy = busyState[1];
  const videoFileRef = useRef(null);
  const applyVideo = async function(url, kind) {
    const newConfig = Object.assign({}, props.config);
    newConfig.howto_video_url = url;
    newConfig.howto_video_kind = kind;
    props.setConfig(newConfig);
    await props.persistNow(newConfig);
  };
  const handleSaveLink = async function() {
    const v = linkInput.trim();
    if (!v) {
      toast.error("\u0627\u0643\u062A\u0628 \u0644\u064A\u0646\u0643 \u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0627\u0644\u0623\u0648\u0644 (\u064A\u0648\u062A\u064A\u0648\u0628 / \u062F\u0631\u0627\u064A\u0641 / vimeo)");
      return;
    }
    setBusy("link");
    await applyVideo(v, "link");
    setLinkInput("");
    setBusy(null);
  };
  const handleUploadFile = async function(file) {
    setBusy("upload");
    try {
      const data = await chunkedUpload(file, "howto-video");
      await applyVideo(String(data.filePath || ""), "file");
      toast.success("\u062A\u0645 \u0631\u0641\u0639 \u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0648\u062D\u0641\u0638\u0647 \u2014 \u0627\u0644\u0633\u0643\u0634\u0646 \u0638\u0647\u0631 \u0644\u0644\u0637\u0644\u0627\u0628");
    } catch (err) {
      toast.error(err && err.message || "\u062E\u0637\u0623 \u0641\u064A \u0631\u0641\u0639 \u0627\u0644\u0641\u064A\u062F\u064A\u0648");
    }
    setBusy(null);
    if (videoFileRef.current) videoFileRef.current.value = "";
  };
  const handleDeleteVideo = async function() {
    setBusy("delete");
    await applyVideo("", "link");
    toast.success("\u062A\u0645 \u062D\u0630\u0641 \u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u2014 \u0627\u0644\u0633\u0643\u0634\u0646 \u0627\u062E\u062A\u0641\u0649 \u0645\u0646 \u0627\u0644\u0635\u0641\u062D\u0629 \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629");
    setBusy(null);
  };
  const hasVideo = !!currentUrl.trim();
  const isFile = currentKind === "file" || isPlatformFile(currentUrl);
  return <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center justify-between flex-wrap gap-2">
          <span className="flex items-center gap-2"><MonitorPlay className="h-5 w-5" />فيديو إزاي تستخدم المنصة | How-To Video</span>
          <span className={"text-[10px] font-semibold px-2 py-0.5 rounded-full " + (hasVideo ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground")}>
            {hasVideo ? isFile ? "\u0645\u0644\u0641 \u0645\u0631\u0641\u0648\u0639 \u2713" : "\u0644\u064A\u0646\u0643 \u2713" : "\u0645\u0641\u064A\u0634 \u0641\u064A\u062F\u064A\u0648 \u2014 \u0627\u0644\u0633\u0643\u0634\u0646 \u0645\u062E\u0641\u064A"}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-xs text-muted-foreground">
          اختياري: لو ضفت فيديو هيظهر قسم «إزاي تستخدم المنصة؟» في الصفحة الرئيسية بعد المميزات — ولو فضّيته (حذف) القسم بيختفي خالص.
        </p>

        {
    /* معاينة حية للفيديو الحالي */
  }
        {hasVideo && <div className="rounded-lg border border-border/60 p-3 bg-muted/20">
            <p className="text-[10px] font-semibold text-muted-foreground mb-2">المعاينة الحالية (اللي بياه الطلاب):</p>
            {isFile ? <video controls playsInline preload="metadata" src={currentUrl} className="w-full rounded-lg bg-black aspect-video max-h-64" /> : <div className="relative w-full aspect-video max-h-64 rounded-lg overflow-hidden bg-black">
                <iframe
    src={toEmbedUrl(currentUrl)}
    title="معاينة فيديو إزاي تستخدم المنصة"
    className="absolute inset-0 h-full w-full"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
    allowFullScreen
    loading="lazy"
  />
              </div>}
          </div>}

        {
    /* 1) خانة لينك + حفظ */
  }
        <div className="grid gap-2 sm:grid-cols-[1fr_auto] items-end">
          <div>
            <Label className="text-xs mb-1 block">لينك فيديو (YouTube / Google Drive / Vimeo)</Label>
            <Input
    placeholder="https://www.youtube.com/watch?v=..."
    value={linkInput}
    onChange={function(e) {
      setLinkInput(e.target.value);
    }}
    dir="ltr"
    className="min-h-[44px]"
  />
          </div>
          <Button onClick={function() {
    handleSaveLink();
  }} disabled={busy !== null} className="min-h-[44px]">
            {busy === "link" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span className="mr-1">{busy === "link" ? "\u062C\u0627\u0631\u064A \u0627\u0644\u062D\u0641\u0638..." : "\u062D\u0641\u0638 \u0627\u0644\u0644\u064A\u0646\u0643"}</span>
          </Button>
        </div>

        {
    /* 2) رفع من الجهاز + 3) حذف */
  }
        <div className="flex flex-wrap items-center gap-2">
          <input
    ref={function(el) {
      videoFileRef.current = el;
    }}
    type="file"
    accept="video/mp4,video/webm,video/quicktime,video/*"
    className="hidden"
    onChange={function(e) {
      const f = e.target.files?.[0];
      if (f) handleUploadFile(f);
    }}
  />
          <Button variant="outline" onClick={function() {
    videoFileRef.current?.click();
  }} disabled={busy !== null} className="min-h-[44px]">
            {busy === "upload" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            <span className="mr-1">{busy === "upload" ? "\u062C\u0627\u0631\u064A \u0627\u0644\u0631\u0641\u0639..." : "\u0631\u0641\u0639 \u0645\u0646 \u0627\u0644\u062C\u0647\u0627\u0632"}</span>
          </Button>
          {hasVideo && <Button variant="ghost" onClick={function() {
    handleDeleteVideo();
  }} disabled={busy !== null} className="min-h-[44px] text-destructive hover:text-destructive">
              {busy === "delete" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              <span className="mr-1">{busy === "delete" ? "\u062C\u0627\u0631\u064A \u0627\u0644\u062D\u0630\u0641..." : "\u062D\u0630\u0641 \u0627\u0644\u0641\u064A\u062F\u064A\u0648"}</span>
            </Button>}
        </div>
        <p className="text-[10px] text-muted-foreground">
          ملاحظة: الملف المرفوع بيتخزن بنفس بنية ملفات المنصة (Media عبر /api/upload/chunk) وبيتشغل من /api/files — الحد الأقصى 120 ميجا.
        </p>
      </CardContent>
    </Card>;
}
function IntroVideosCard(props) {
  var introLinkState = useState("");
  var introLink = introLinkState[0];
  var setIntroLink = introLinkState[1];
  var teacherLinkState = useState("");
  var teacherLink = teacherLinkState[0];
  var setTeacherLink = teacherLinkState[1];
  var busyState = useState(null);
  var busy = busyState[0];
  var setBusy = busyState[1];
  var introFileRef = useRef(null);
  var teacherFileRef = useRef(null);
  var currentIntro = String(props.config.intro_video_url || "");
  var currentTeacher = String(props.config.teacher_video_url || "");
  var applyValue = async function(key, value) {
    var newConfig = Object.assign({}, props.config);
    newConfig[key] = value;
    props.setConfig(newConfig);
    await props.persistNow(newConfig);
  };
  var removeOrphanMedia = function(oldValue) {
    var m = String(oldValue || "").match(/\/api\/files\/([\w-]+)/);
    if (!m) return;
    try {
      var adminId = useAppStore.getState().currentAdmin?.id || "";
      fetch("/api/files/" + m[1] + "?adminId=" + encodeURIComponent(adminId), { method: "DELETE" }).catch(function() {
      });
    } catch (e) {
    }
  };
  var saveLink = async function(which) {
    var raw = (which === "intro" ? introLink : teacherLink).trim();
    var busyKey = which === "intro" ? "intro-link" : "teacher-link";
    var key = which === "intro" ? "intro_video_url" : "teacher_video_url";
    var current = which === "intro" ? currentIntro : currentTeacher;
    if (!raw) {
      toast.error("\u0627\u0643\u062A\u0628 \u0644\u064A\u0646\u0643 \u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0627\u0644\u0623\u0648\u0644 (\u064A\u0648\u062A\u064A\u0648\u0628 / \u062F\u0631\u0627\u064A\u0641 / \u0633\u062A\u0631\u064A\u0645\u0627\u0628\u0644)");
      return;
    }
    setBusy(busyKey);
    try {
      var normalized = normalizeIntroVideoUrl(raw);
      await applyValue(key, normalized);
      if (normalized !== current) removeOrphanMedia(current);
      if (which === "intro") setIntroLink("");
      else setTeacherLink("");
      toast.success(which === "intro" ? "\u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0627\u0644\u062A\u0639\u0631\u064A\u0641\u064A \u0627\u062A\u0633\u062C\u0644 \u2014 \u0647\u064A\u0638\u0647\u0631 \u0628\u0639\u062F \u0627\u0644\u0647\u064A\u0631\u0648 \u0641\u064A \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629" : "\u0641\u064A\u062F\u064A\u0648 \u0627\u0644\u0645\u0633\u062A\u0631 \u0627\u062A\u0633\u062C\u0644 \u2014 \u0647\u064A\u0638\u0647\u0631 \u0642\u0628\u0644 \u0627\u0644\u0645\u0639\u0631\u0636 \u0641\u064A \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629");
    } catch (e) {
      toast.error(e && e.message || "\u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u062D\u0641\u0638");
    }
    setBusy(null);
  };
  var uploadFile = async function(which, file) {
    var busyKey = which === "intro" ? "intro-upload" : "teacher-upload";
    var key = which === "intro" ? "intro_video_url" : "teacher_video_url";
    var current = which === "intro" ? currentIntro : currentTeacher;
    setBusy(busyKey);
    try {
      var data = await chunkedUpload(file, "intro-video");
      var path = String(data.filePath || "");
      await applyValue(key, path);
      if (path !== current) removeOrphanMedia(current);
      toast.success("\u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0627\u062A\u0631\u0641\u0639 \u0648\u062D\u064F\u0641\u0638 \u2014 \u0627\u0644\u0633\u0643\u0634\u0646 \u0638\u0647\u0631 \u0644\u0644\u0637\u0644\u0627\u0628");
    } catch (err) {
      toast.error(err && err.message || "\u062E\u0637\u0623 \u0641\u064A \u0631\u0641\u0639 \u0627\u0644\u0641\u064A\u062F\u064A\u0648");
    }
    setBusy(null);
    if (which === "intro" && introFileRef.current) introFileRef.current.value = "";
    if (which === "teacher" && teacherFileRef.current) teacherFileRef.current.value = "";
  };
  var deleteVideo = async function(which) {
    var busyKey = which === "intro" ? "intro-delete" : "teacher-delete";
    var key = which === "intro" ? "intro_video_url" : "teacher_video_url";
    var current = which === "intro" ? currentIntro : currentTeacher;
    setBusy(busyKey);
    try {
      await applyValue(key, "");
      removeOrphanMedia(current);
      toast.success("\u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0627\u062A\u0645\u0633\u062D \u2014 \u0627\u0644\u0633\u0643\u0634\u0646 \u0627\u062E\u062A\u0641\u0649 \u0645\u0646 \u0627\u0644\u0635\u0641\u062D\u0629 \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629");
    } catch (e) {
      toast.error(e && e.message || "\u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u062D\u0630\u0641");
    }
    setBusy(null);
  };
  var renderOne = function(which) {
    var isIntro = which === "intro";
    var current = isIntro ? currentIntro : currentTeacher;
    var linkVal = isIntro ? introLink : teacherLink;
    var setLinkVal = isIntro ? setIntroLink : setTeacherLink;
    var fileRef = isIntro ? introFileRef : teacherFileRef;
    var busyPrefix = isIntro ? "intro" : "teacher";
    var has = !!current.trim();
    var title = isIntro ? "\u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0627\u0644\u062A\u0639\u0631\u064A\u0641\u064A \u0644\u0644\u0645\u0646\u0635\u0629 | Intro Video" : "\u0641\u064A\u062F\u064A\u0648 \u0639\u0646 \u0627\u0644\u0645\u0633\u062A\u0631 | Teacher Video";
    var hint = isIntro ? "\u0644\u0648 \u0636\u0641\u062A \u0641\u064A\u062F\u064A\u0648 \u0647\u064A\u0638\u0647\u0631 \u0642\u0633\u0645 \xAB\u0627\u0644\u0641\u064A\u062F\u064A\u0648 \u0627\u0644\u062A\u0639\u0631\u064A\u0641\u064A\xBB \u0641\u064A \u0627\u0644\u0635\u0641\u062D\u0629 \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629 \u0628\u0639\u062F \u0627\u0644\u0647\u064A\u0631\u0648 \u0645\u0628\u0627\u0634\u0631\u0629 \u2014 \u0648\u0644\u0648 \u0641\u0636\u0651\u064A\u062A\u0647 (\u062D\u0630\u0641) \u0627\u0644\u0642\u0633\u0645 \u0628\u064A\u062E\u062A\u0641\u064A \u062E\u0627\u0644\u0635." : "\u0644\u0648 \u0636\u0641\u062A \u0641\u064A\u062F\u064A\u0648 \u0647\u064A\u0638\u0647\u0631 \u0642\u0633\u0645 \xAB\u0641\u064A\u062F\u064A\u0648 \u0639\u0646 \u0627\u0644\u0645\u0633\u062A\u0631\xBB \u0641\u064A \u0627\u0644\u0635\u0641\u062D\u0629 \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629 \u0642\u0628\u0644 \u0627\u0644\u0645\u0639\u0631\u0636 \u2014 \u0648\u0644\u0648 \u0641\u0636\u0651\u064A\u062A\u0647 (\u062D\u0630\u0641) \u0627\u0644\u0642\u0633\u0645 \u0628\u064A\u062E\u062A\u0641\u064A \u062E\u0627\u0644\u0635.";
    return <div className="rounded-xl border border-border/60 p-4 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <p className="text-sm font-bold flex items-center gap-2">
            {isIntro ? <PlayCircle className="h-4 w-4 text-primary" /> : <GraduationCap className="h-4 w-4 text-primary" />}
            {title}
          </p>
          <span className={"text-[10px] font-semibold px-2 py-0.5 rounded-full " + (has ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground")}>
            {has ? "\u0645\u0636\u0627\u0641 \u2713" : "\u0645\u0641\u064A\u0634 \u2014 \u0627\u0644\u0633\u0643\u0634\u0646 \u0645\u062E\u0641\u064A"}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">{hint}</p>

        {has && <div className="rounded-lg border border-border/60 p-2 bg-muted/20">
            <p className="text-[10px] font-semibold text-muted-foreground mb-1.5">المعاينة الحالية (اللي بياه الطلاب):</p>
            <div className="aspect-video max-h-56 w-full overflow-hidden rounded-lg bg-black">
              <ConfigVideoPlayer url={current} title={title} />
            </div>
          </div>}

        <div className="grid gap-2 sm:grid-cols-[1fr_auto] items-end">
          <div>
            <Label className="text-xs mb-1 block">لينك فيديو (YouTube / Drive / Streamable)</Label>
            <Input
      placeholder="https://www.youtube.com/watch?v=..."
      value={linkVal}
      onChange={function(e) {
        setLinkVal(e.target.value);
      }}
      dir="ltr"
      className="min-h-[44px]"
    />
          </div>
          <Button onClick={function() {
      saveLink(which);
    }} disabled={busy !== null} className="min-h-[44px]">
            {busy === busyPrefix + "-link" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span className="mr-1">{busy === busyPrefix + "-link" ? "\u062C\u0627\u0631\u064A \u0627\u0644\u062D\u0641\u0638..." : "\u062D\u0641\u0638 \u0627\u0644\u0644\u064A\u0646\u0643"}</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
      ref={function(el) {
        fileRef.current = el;
      }}
      type="file"
      accept="video/mp4,video/webm,video/quicktime,video/*"
      className="hidden"
      onChange={function(e) {
        const f = e.target.files?.[0];
        if (f) uploadFile(which, f);
      }}
    />
          <Button variant="outline" onClick={function() {
      fileRef.current?.click();
    }} disabled={busy !== null} className="min-h-[44px]">
            {busy === busyPrefix + "-upload" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            <span className="mr-1">{busy === busyPrefix + "-upload" ? "\u062C\u0627\u0631\u064A \u0627\u0644\u0631\u0641\u0639..." : "\u0631\u0641\u0639 \u0645\u0646 \u0627\u0644\u062C\u0647\u0627\u0632"}</span>
          </Button>
          {has && <Button variant="ghost" onClick={function() {
      deleteVideo(which);
    }} disabled={busy !== null} className="min-h-[44px] text-destructive hover:text-destructive">
              {busy === busyPrefix + "-delete" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              <span className="mr-1">{busy === busyPrefix + "-delete" ? "\u062C\u0627\u0631\u064A \u0627\u0644\u062D\u0630\u0641..." : "\u062D\u0630\u0641 \u0627\u0644\u0641\u064A\u062F\u064A\u0648"}</span>
            </Button>}
        </div>
      </div>;
  };
  return <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Clapperboard className="h-5 w-5 text-primary" />
          الفيديوهات التعريفية | Intro Videos
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-xs text-muted-foreground">
          زي منصة مستر أحمد شعبان بالظبط: فيديو تعريفي عن المنصة + فيديو تعريفي عن المستر. كل واحد اختياري — فاضي = مش بيظهر خالص.
        </p>
        {renderOne("intro")}
        {renderOne("teacher")}
      </CardContent>
    </Card>;
}
export function CMSPanel() {
  var [config, setConfig] = useState({});
  var [loading, setLoading] = useState(true);
  var [saving, setSaving] = useState(false);
  var [uploading, setUploading] = useState(null);
  var fileRefs = useRef({});
  var [previews, setPreviews] = useState({});
  var [activeSection, setActiveSection] = useState("navbar");
  var loadConfig = async function() {
    setLoading(true);
    try {
      var res = await fetch("/api/config?fresh=" + Date.now());
      if (!res.ok) {
        var errText = "";
        try {
          errText = await res.text();
        } catch (x) {
        }
        toast.error("\u062E\u0637\u0623 \u0641\u064A \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A: " + res.status + " " + errText.substring(0, 100));
        setLoading(false);
        return;
      }
      var data = await res.json();
      if (data && data.error && data.defaults) {
        console.warn("CMSPanel: config API returned error shape, using defaults");
        data = data.defaults || {};
      }
      var arOnly = {};
      var dkeys = Object.keys(data || {});
      for (var di = 0; di < dkeys.length; di++) {
        if (dkeys[di].slice(-3) === "_en") continue;
        arOnly[dkeys[di]] = data[dkeys[di]];
      }
      setConfig(arOnly);
      var pvs = {};
      IMAGE_SLOTS.forEach(function(slot) {
        pvs[slot.configKey] = arOnly[slot.configKey] || "";
      });
      setPreviews(pvs);
    } catch (e) {
      toast.error("\u062E\u0637\u0623 \u0641\u064A \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A");
    }
    setLoading(false);
  };
  useEffect(function() {
    loadConfig();
  }, []);
  var handleSave = async function() {
    setSaving(true);
    try {
      var cleanConfig = {};
      var keys = Object.keys(config);
      for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        if (key === "error" || key === "defaults" || key === "grades_data" || key === "schedule_data" || key === "favicon_reset_v1") continue;
        if (key.slice(-3) === "_en") continue;
        cleanConfig[key] = config[key];
      }
      var res = await fetch("/api/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleanConfig)
      });
      if (res.ok) {
        toast.success("\u062A\u0645 \u062D\u0641\u0638 \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0628\u0646\u062C\u0627\u062D | Settings saved");
        var storeState = await (await import("@/stores/app-store")).useAppStore.getState();
        storeState.setSiteConfig(cleanConfig);
      } else {
        var errText = "";
        try {
          errText = await res.text();
        } catch (x) {
        }
        toast.error("\u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u062D\u0641\u0638: " + res.status + " " + errText.substring(0, 150));
      }
    } catch (e) {
      toast.error("\u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u0627\u062A\u0635\u0627\u0644");
    }
    setSaving(false);
  };
  var persistConfigNow = async function(newConfig) {
    try {
      var cleanConfig = {};
      var keys = Object.keys(newConfig);
      for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        if (key === "error" || key === "defaults" || key === "grades_data" || key === "schedule_data" || key === "favicon_reset_v1") continue;
        if (key.slice(-3) === "_en") continue;
        cleanConfig[key] = newConfig[key];
      }
      var res = await fetch("/api/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleanConfig)
      });
      if (res.ok) {
        toast.success("\u062A\u0645 \u0627\u0644\u062D\u0641\u0638 \u0641\u0648\u0631\u064B\u0627 | Saved");
        var storeState = await (await import("@/stores/app-store")).useAppStore.getState();
        storeState.setSiteConfig(Object.assign({}, storeState.siteConfig || {}, cleanConfig));
      } else {
        var errText = "";
        try {
          errText = await res.text();
        } catch (x) {
        }
        toast.error("\u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u062D\u0641\u0638: " + res.status + " " + errText.substring(0, 150));
      }
    } catch (e) {
      toast.error("\u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u0627\u062A\u0635\u0627\u0644");
    }
  };
  var handleUpload = async function(file, configKey) {
    setUploading(configKey);
    try {
      var data = await chunkedUpload(file, "photos");
      var newConfig = Object.assign({}, config);
      newConfig[configKey] = data.filePath;
      setConfig(newConfig);
      setPreviews(function(prev) {
        var n = Object.assign({}, prev);
        n[configKey] = data.filePath;
        return n;
      });
      toast.success("\u062A\u0645 \u0631\u0641\u0639 \u0627\u0644\u0635\u0648\u0631\u0629 \u0628\u0646\u062C\u0627\u062D");
    } catch (err) {
      toast.error(err.message || "\u062E\u0637\u0623 \u0641\u064A \u0631\u0641\u0639 \u0627\u0644\u0635\u0648\u0631\u0629");
    }
    setUploading(null);
  };
  var handleRemove = function(configKey) {
    var newConfig = Object.assign({}, config);
    newConfig[configKey] = "";
    setConfig(newConfig);
    setPreviews(function(prev) {
      var n = Object.assign({}, prev);
      n[configKey] = "";
      return n;
    });
    toast.success("\u062A\u0645 \u0625\u0632\u0627\u0644\u0629 \u0627\u0644\u0635\u0648\u0631\u0629");
  };
  var handleSetUrl = function(configKey, url) {
    var newConfig = Object.assign({}, config);
    newConfig[configKey] = url;
    setConfig(newConfig);
    setPreviews(function(prev) {
      var n = Object.assign({}, prev);
      n[configKey] = url;
      return n;
    });
  };
  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  return <div className="space-y-6">
      {
    /* Image Management */
  }
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center justify-between">
            <span className="flex items-center gap-2"><ImageIcon className="h-5 w-5" />إدارة الصور | Image Management</span>
            <Button size="sm" onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? "\u062C\u0627\u0631\u064A \u0627\u0644\u062D\u0641\u0638..." : "\u062D\u0641\u0638 \u0627\u0644\u0643\u0644"}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {IMAGE_SLOTS.map(function(slot) {
    var preview = previews[slot.configKey] || "";
    var isUploading = uploading === slot.configKey;
    return <div key={slot.configKey} className="flex flex-col items-center gap-2 p-4 rounded-lg border border-dashed hover:border-primary/30 transition-colors">
                  <div className={"overflow-hidden border-2 border-primary/20 shrink-0 bg-muted " + (slot.shape === "circle" ? "w-24 h-24 rounded-full" : slot.shape === "wide" ? "w-full h-24 rounded-lg" : "w-full h-20 rounded-lg")}>
                    {preview ? <img src={preview} alt={slot.label} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        {slot.shape === "circle" ? <span className="text-2xl">👤</span> : <ImageIcon className="h-6 w-6" />}
                      </div>}
                  </div>
                  <p className="text-xs font-medium text-center">{slot.label} | {slot.labelEn}</p>
                  <div className="flex items-center gap-1.5">
                    <input
      ref={function(el) {
        fileRefs.current[slot.configKey] = el;
      }}
      type="file"
      accept="image/*"
      className="hidden"
      onChange={function(e) {
        var f = e.target.files?.[0];
        if (f) handleUpload(f, slot.configKey);
      }}
    />
                    <Button variant="outline" size="sm" onClick={function() {
      fileRefs.current[slot.configKey]?.click();
    }} disabled={isUploading} className="h-8">
                      {isUploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
                      <span className="text-[10px] mr-1">رفع</span>
                    </Button>
                    {preview && <Button variant="ghost" size="sm" onClick={function() {
      handleRemove(slot.configKey);
    }} className="h-8">
                        <Trash2 className="h-3 w-3 text-destructive" />
                      </Button>}
                  </div>
                  <div className="flex items-center gap-1.5 w-full">
                    <Link2 className="h-3 w-3 text-muted-foreground shrink-0" />
                    <Input
      placeholder="أو أدخل رابط صورة..."
      value={config[slot.configKey] && !config[slot.configKey].startsWith("/uploads/") ? config[slot.configKey] : ""}
      onChange={function(e) {
        handleSetUrl(slot.configKey, e.target.value);
      }}
      dir="ltr"
      className="h-7 text-[10px]"
    />
                  </div>
                </div>;
  })}
          </div>
        </CardContent>
      </Card>

      {
    /* (ص119) شكل صورة المستر في الهيرو — بإطار ذهبي أو نضيفة بدون أي إطار */
  }
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">شكل صورة المستر في الواجهة | Hero Photo Style</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
    type="button"
    onClick={function() {
      var next = (config["hero_photo_frame"] || "0") === "1" ? "0" : "1";
      setConfig(function(p) {
        return Object.assign({}, p, { hero_photo_frame: next });
      });
      persistConfigNow({ hero_photo_frame: next });
    }}
    className={"flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border-2 px-4 text-sm font-bold transition-colors " + ((config["hero_photo_frame"] || "0") === "1" ? "border-primary bg-primary/10 text-primary" : "border-dashed border-border bg-transparent text-muted-foreground hover:border-primary/40")}
  >
              {(config["hero_photo_frame"] || "0") === "1" ? <span className="text-lg">🖼️</span> : null}
              <span>بإطار ذهبي</span>
            </button>
            <button
    type="button"
    onClick={function() {
      setConfig(function(p) {
        return Object.assign({}, p, { hero_photo_frame: "0" });
      });
      persistConfigNow({ hero_photo_frame: "0" });
    }}
    className={"flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border-2 px-4 text-sm font-bold transition-colors " + ((config["hero_photo_frame"] || "0") !== "1" ? "border-primary bg-primary/10 text-primary" : "border-dashed border-border bg-transparent text-muted-foreground hover:border-primary/40")}
  >
              <span className="text-lg">✨ صورة نضيفة بدون إطار</span>
            </button>
          </div>

          {
    /* (ص122) توجل سحابة الحروف المخطوطة — تحكم كامل من الأدمن */
  }
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <span className="text-xs font-bold text-muted-foreground sm:w-32">سحابة الحروف المخطوطة:</span>
            <button
    type="button"
    onClick={function() {
      setConfig(function(p) {
        return Object.assign({}, p, { hero_photo_cloud: "1" });
      });
      persistConfigNow({ hero_photo_cloud: "1" });
    }}
    className={"flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border-2 px-4 text-sm font-bold transition-colors " + ((config["hero_photo_cloud"] || "0") === "1" ? "border-primary bg-primary/10 text-primary" : "border-dashed border-border bg-transparent text-muted-foreground hover:border-primary/40")}
  >
              {(config["hero_photo_cloud"] || "0") === "1" ? <span className="text-lg">☁️</span> : null}
              <span>ظاهرة تحت الصورة</span>
            </button>
            <button
    type="button"
    onClick={function() {
      setConfig(function(p) {
        return Object.assign({}, p, { hero_photo_cloud: "0" });
      });
      persistConfigNow({ hero_photo_cloud: "0" });
    }}
    className={"flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border-2 px-4 text-sm font-bold transition-colors " + ((config["hero_photo_cloud"] || "0") !== "1" ? "border-primary bg-primary/10 text-primary" : "border-dashed border-border bg-transparent text-muted-foreground hover:border-primary/40")}
  >
              {(config["hero_photo_cloud"] || "0") !== "1" ? <span className="text-lg">🚫</span> : null}
              <span>مخفية</span>
            </button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            «صورة نضيفة بدون إطار» = قصاصة المستر بتطلع عايمة نضيفة. و«سحابة الحروف المخطوطة» اختياري: لو ظاهرة بتبقى سحابة ذهبية بحروف عربية (نحو إعراب بلاغة...) واقفة تحتها — زي سحابة منصة مستر أحمد شعبان بس بهوية المنصة. ارفع الصورة من غير خلفية (PNG شفاف) وهتظهر نضيفة من غير أي تعديل عليها. الاختيار بيتحفظ فورًا.
          </p>
        </CardContent>
      </Card>

      {
    /* (ص119) الفيديوهات التعريفية — فيديو المنصة + فيديو المستر (زي زيكولا) */
  }
      <IntroVideosCard config={config} setConfig={setConfig} persistNow={persistConfigNow} />

      {
    /* (G-2) فيديو «إزاي تستخدم المنصة» — لينك أو ملف مرفوع + حذف (اختياري بالكامل) */
  }
      <HowToVideoCard config={config} setConfig={setConfig} persistNow={persistConfigNow} />

      {
    /* Section Tabs */
  }
      <div className="flex flex-wrap gap-2">
        {TEXT_SECTIONS.map(function(section) {
    var IconComp = section.icon;
    var isActive = activeSection === section.id;
    return <Button
      key={section.id}
      variant={isActive ? "default" : "outline"}
      size="sm"
      onClick={function() {
        setActiveSection(section.id);
      }}
      className="text-xs"
    >
              <IconComp className="h-3.5 w-3.5 mr-1.5" />
              {section.title}
            </Button>;
  })}
      </div>

      {
    /* Active Section Fields */
  }
      {activeSection === "custom-content" ? (
    /* (و78) قسم المحتوى الديناميكي: نصائح/مميزات إضافية من غير حدود */
    <CustomContentSection config={config} setConfig={setConfig} persistNow={persistConfigNow} />
  ) : TEXT_SECTIONS.map(function(section) {
    if (section.id !== activeSection) return null;
    var IconComp = section.icon;
    return <Card key={section.id}>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <IconComp className="h-5 w-5" />{section.title} | {section.titleEn}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-5 sm:grid-cols-2">
                {section.fields.map(function(field) {
      return <div key={field.key} className={field.type === "textarea" ? "sm:col-span-2" : ""}>
                      <Label className="text-xs mb-1 block">{field.label}</Label>
                      {field.type === "textarea" ? <Textarea
        value={config[field.key] || ""}
        onChange={function(e) {
          var n = Object.assign({}, config);
          n[field.key] = e.target.value;
          setConfig(n);
        }}
        rows={3}
      /> : <Input
        value={config[field.key] || ""}
        onChange={function(e) {
          var n = Object.assign({}, config);
          n[field.key] = e.target.value;
          setConfig(n);
        }}
      />}
                      {
        /* (ز35) منصة عربي بس — خانة الإنجليزي المزدوجة اتشالت
           نهائيًا من لوحة الأدمن، ومفاتيح *_en بتتنقّي عند
           التحميل والحفظ */
      }
                    </div>;
    })}
              </div>
              <div className="mt-4 flex justify-end">
                <Button onClick={handleSave} disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin ml-1" /> : <Save className="h-4 w-4 ml-1" />}
                  {saving ? "\u062C\u0627\u0631\u064A \u0627\u0644\u062D\u0641\u0638..." : "\u062D\u0641\u0638"}
                </Button>
              </div>
            </CardContent>
          </Card>;
  })}
    </div>;
}

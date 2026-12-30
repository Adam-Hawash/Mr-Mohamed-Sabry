// @ts-nocheck
import { NextResponse } from "next/server";
import { db, safeWrite } from "@/lib/db";
import { requireAdmin, hasAdminSession } from "@/lib/security/session";
import { rateLimitRequest, clientIp } from "@/lib/rate-limit";
var DEFAULTS = {
  // === Navbar ===
  /* (ز34) البراند الموحد: منصة الأوائل — اسم المستر فضل في السبتايتل */
  navbar_brand: "\u0645\u0646\u0635\u0629 \u0627\u0644\u0623\u0648\u0627\u0626\u0644",
  /* (ز29 — طلب المستر) القبول التلقائي للتسجيلات:
     «1» = أي طالب يعمل حساب بيتقبل تلقائي (مفعّل دلوقتي) | «0» = التسجيلات تستنى موافقة الأستر */
  auto_approve_students: "1",
  navbar_subtitle: "\u0645\u0633\u062A\u0631 \u0645\u062D\u0645\u062F \u0635\u0628\u0631\u064A",
  // === Hero Section ===
  hero_badge: "\u0645\u0646\u0635\u0651\u0629 \u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629",
  hero_title_line1: "Mr. Mohamed Sabry",
  hero_title_line2: "\u0645\u0633\u062A\u0631 \u0645\u062D\u0645\u062F \u0635\u0628\u0631\u064A",
  hero_subtitle: "\u0646\u064F\u062D\u0628\u0651 \u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0648\u0646\u0642\u0631\u0651\u0628\u0647\u0627 \u0644\u0627\u0628\u0646\u0643! \u0646\u062D\u0648 \u0648\u0628\u0644\u0627\u063A\u0629 \u0648\u0625\u0639\u0631\u0627\u0628 \u0648\u0625\u0645\u0644\u0627\u0621 \u0628\u0623\u0633\u0644\u0648\u0628 \u0645\u0628\u0633\u0651\u0637 \u2014 \u062F\u0631\u0648\u0633 \u0645\u0634\u0631\u0648\u062D\u0629\u060C \u0648\u0627\u062C\u0628\u0627\u062A \u0623\u0633\u0628\u0648\u0639\u064A\u0629\u060C \u0627\u0645\u062A\u062D\u0627\u0646\u0627\u062A \u0645\u0646\u062A\u0638\u0645\u0629\u060C \u0648\u0645\u062A\u0627\u0628\u0639\u0629 \u0645\u0633\u062A\u0645\u0631\u0629 \u0644\u062A\u0642\u062F\u0651\u0645\u0647 \u0627\u0644\u0623\u0643\u0627\u062F\u064A\u0645\u064A.",
  hero_stat1_value: "8+",
  hero_stat1_label: "Grade Levels",
  hero_stat2_value: "100+",
  hero_stat2_label: "Video Lessons",
  hero_stat3_value: "24/7",
  hero_stat3_label: "Progress Tracking",
  hero_developer_url: "https://prime-developer-portfolio-11.vercel.app",
  /* (ر5) اسم المطوّر الموحّد — طلب المستر: «لما أكتب برايم ديفيلوبر يبقى
     كل اللي في المنصة برايم ديفيلوبر» — Prime Developer مش Hero Developer */
  hero_developer_label: "Prime Developer",
  footer_made_by_label: "Developed by Adam Hawash",
  prime_developer_url: "https://prime-developer-portfolio-11.vercel.app",
  // === Schedule Page ===
  schedule_title: "\u0645\u0648\u0627\u0639\u064A\u062F \u0627\u0644\u0633\u0646\u062A\u0631",
  schedule_subtitle: "\u062C\u062F\u0648\u0644 \u0645\u0648\u0627\u0639\u064A\u062F \u0627\u0644\u062D\u0635\u0635 \u0627\u0644\u0623\u0633\u0628\u0648\u0639\u064A\u0629 \u0644\u0643\u0644 \u0627\u0644\u0635\u0641\u0648\u0641 \u0627\u0644\u062F\u0631\u0627\u0633\u064A\u0629 \u2014 \u0627\u062E\u062A\u0631 \u0627\u0644\u064A\u0648\u0645 \u0627\u0644\u0645\u0646\u0627\u0633\u0628 \u0644\u0643 \u0648\u062A\u0627\u0628\u0639 \u0645\u0648\u0639\u062F \u062D\u0635\u062A\u0643",
  schedule_badge: "\u062C\u062F\u0648\u0644 \u0627\u0644\u062D\u0635\u0635 \u0627\u0644\u0623\u0633\u0628\u0648\u0639\u064A",
  schedule_footer_note: "\u062C\u0645\u064A\u0639 \u0627\u0644\u0645\u0648\u0627\u0639\u064A\u062F \u0628\u062A\u0648\u0642\u064A\u062A \u0627\u0644\u0642\u0627\u0647\u0631\u0629. \u0644\u0648 \u0639\u0646\u062F\u0643 \u0623\u064A \u0627\u0633\u062A\u0641\u0633\u0627\u0631 \u0639\u0646 \u0645\u0648\u0639\u062F \u062D\u0635\u062A\u0643 \u062A\u0648\u0627\u0635\u0644 \u0645\u0639\u0646\u0627 \u0639\u0628\u0631 \u0648\u0627\u062A\u0633\u0627\u0628.",
  schedule_brand: "\u0645\u0646\u0635\u0629 \u0627\u0644\u0623\u0648\u0627\u0626\u0644 \u2014 \u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629",
  schedule_data: "",
  // === Instructor ===
  instructor_name: "\u0645\u0633\u062A\u0631 \u0645\u062D\u0645\u062F \u0635\u0628\u0631\u064A",
  instructor_title: "\u0645\u0639\u0644\u0645 \u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0627\u0644\u0645\u062A\u062E\u0635\u0635",
  instructor_photo: "/images/teacher.jpg",
  // === (ص119) شكل صورة المستر في الهيرو ===
  // '0' = بدون إطار/خلفية خالص (زي منصة مستر أحمد شعبان) — الافتراضي
  // '1' = بإطار التذهيب الذهبي زي التصميم القديم
  hero_photo_frame: "0",
  // === (ص122) سحابة الحروف المخطوطة تحت صورة المستر ===
  // '1' = السحابة ظاهرة (القصاصة واقفة عليها) / '0' = مخفية — الافتراضي
  // بيتحكم فيه من لوحة الأدمن
  hero_photo_cloud: "0",
  // === Features Section ===
  features_title: "\u0644\u0645\u0627\u0630\u0627 \u062A\u062E\u062A\u0627\u0631\u0646\u0627\u061F",
  features_subtitle: "\u0646\u0642\u062F\u0651\u0645 \u062A\u062C\u0631\u0628\u0629 \u062A\u0639\u0644\u064A\u0645\u064A\u0629 \u0641\u0631\u064A\u062F\u0629 \u062A\u062C\u0645\u0639 \u0628\u064A\u0646 \u0627\u0644\u0634\u0631\u062D \u0627\u0644\u0645\u0628\u0633\u0651\u0637 \u0648\u0627\u0644\u062A\u0637\u0628\u064A\u0642 \u0627\u0644\u0639\u0645\u0644\u064A \u0641\u064A \u0627\u0644\u0646\u062D\u0648 \u0648\u0627\u0644\u0628\u0644\u0627\u063A\u0629 \u0648\u0627\u0644\u0623\u062F\u0628",
  feature1_title: "\u0634\u0631\u062D \u0645\u0628\u0633\u0637",
  feature1_desc: "\u0634\u0631\u062D \u0648\u0627\u0636\u062D \u0648\u0645\u0628\u0633\u0637 \u0644\u0643\u0644 \u062F\u0631\u0633 \u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0628\u0637\u0631\u064A\u0642\u0629 \u062A\u0633\u0627\u0639\u062F \u0627\u0644\u0637\u0627\u0644\u0628 \u0639\u0644\u0649 \u0627\u0644\u0641\u0647\u0645 \u0627\u0644\u0633\u0631\u064A\u0639 \u0648\u0627\u0644\u0627\u0633\u062A\u064A\u0639\u0627\u0628 \u0627\u0644\u0639\u0645\u064A\u0642 \u0644\u0642\u0648\u0627\u0639\u062F \u0627\u0644\u0646\u062D\u0648 \u0648\u0627\u0644\u0625\u0639\u0631\u0627\u0628 \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629.",
  feature2_title: "\u0641\u0647\u0645 \u0639\u0645\u064A\u0642",
  feature2_desc: "\u0646\u0631\u0643\u0651\u0632 \u0639\u0644\u0649 \u0641\u0647\u0645 \u0627\u0644\u0644\u063A\u0629 \u0645\u0646 \u0627\u0644\u062C\u0630\u0648\u0631 \u0648\u0644\u064A\u0633 \u0627\u0644\u062D\u0641\u0638 \u0641\u0642\u0637 \u2014 \u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u0648\u0627\u0644\u0627\u0633\u062A\u064A\u0639\u0627\u0628 \u0648\u0627\u0644\u062A\u062D\u0644\u064A\u0644 \u0627\u0644\u0623\u062F\u0628\u064A \u064A\u0628\u0646\u064A \u0642\u062F\u0631\u0629 \u062D\u0642\u064A\u0642\u064A\u0629 \u0639\u0644\u0649 \u0627\u0644\u062A\u0639\u0628\u064A\u0631 \u0648\u0627\u0644\u0625\u0639\u0631\u0627\u0628 \u0627\u0644\u0635\u062D\u064A\u062D.",
  feature3_title: "\u062A\u062F\u0631\u064A\u0628\u0627\u062A \u0648\u062A\u0637\u0628\u064A\u0642",
  feature3_desc: "\u062A\u062F\u0631\u064A\u0628\u0627\u062A \u0645\u062A\u062F\u0631\u062C\u0629 \u0639\u0644\u0649 \u0627\u0644\u0625\u0639\u0631\u0627\u0628 \u0648\u0627\u0644\u062A\u0639\u0628\u064A\u0631 \u0645\u0639 \u0645\u0644\u062E\u0635\u0627\u062A \u0628\u0635\u0631\u064A\u0629 \u062A\u0633\u0647\u0651\u0644 \u0627\u0644\u0641\u0647\u0645 \u0648\u0627\u0644\u062A\u0630\u0643\u0651\u0631.",
  feature4_title: "\u062A\u062D\u0636\u064A\u0631 \u0648\u0627\u0645\u062A\u062D\u0627\u0646\u0627\u062A",
  feature4_desc: "\u062A\u062D\u0636\u064A\u0631 \u0634\u0627\u0645\u0644 \u0648\u0645\u0631\u0627\u062C\u0639\u0627\u062A \u062F\u0648\u0631\u064A\u0629 \u0648\u0627\u062E\u062A\u0628\u0627\u0631\u0627\u062A \u0623\u0633\u0628\u0648\u0639\u064A\u0629 \u0644\u0636\u0645\u0627\u0646 \u0627\u0644\u062A\u0641\u0648\u0651\u0642 \u0648\u0627\u0644\u0627\u0633\u062A\u0639\u062F\u0627\u062F \u0627\u0644\u0643\u0627\u0645\u0644 \u0644\u0644\u0627\u0645\u062A\u062D\u0627\u0646\u0627\u062A \u0627\u0644\u0646\u0647\u0627\u0626\u064A\u0629.",
  // === Grades Section ===
  grades_title: "\u0627\u0644\u0633\u0646\u0648\u0627\u062A \u0627\u0644\u062F\u0631\u0627\u0633\u064A\u0629",
  grades_subtitle: "\u0627\u062E\u062A\u0631 \u0635\u0641\u0643 \u0627\u0644\u062F\u0631\u0627\u0633\u064A \u0644\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0627\u0644\u0645\u062D\u062A\u0648\u0649 \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A \u0627\u0644\u0645\u062E\u0635\u0635 \u0644\u0643",
  // === Tips Section ===
  tips_badge: "\u0646\u0635\u0627\u0626\u062D \u0644\u0644\u062A\u0641\u0648\u0651\u0642",
  tips_title: "\u0646\u0635\u0627\u0626\u062D \u0627\u0644\u0645\u0633\u062A\u0631",
  tips_subtitle: "\u0646\u0635\u0627\u0626\u062D \u0630\u0647\u0628\u064A\u0629 \u0645\u0646 \u0645\u0633\u062A\u0631 \u0645\u062D\u0645\u062F \u0635\u0628\u0631\u064A \u0644\u0644\u062A\u0641\u0648\u0651\u0642 \u0641\u064A \u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629",
  tips_card1_title: "\u0627\u0642\u0631\u0623 \u0643\u0644 \u064A\u0648\u0645 \u0642\u0644\u064A\u0644\u0627",
  tips_card1_title_en: "Read Daily",
  tips_card1_desc: "\u062E\u0635\u0635 20-30 \u062F\u0642\u064A\u0642\u0629 \u0643\u0644 \u064A\u0648\u0645 \u0644\u0644\u0642\u0631\u0627\u0621\u0629 \u2014 \u0642\u0635\u0635 \u0648\u0645\u0642\u0627\u0644\u0627\u062A \u0648\u0634\u0639\u0631. \u0627\u0644\u0627\u0633\u062A\u0645\u0631\u0627\u0631\u064A\u0629 \u0647\u064A \u0645\u0641\u062A\u0627\u062D \u0627\u0644\u062A\u0641\u0648\u0651\u0642 \u0641\u064A \u0627\u0644\u0644\u063A\u0629.",
  tips_card2_title: "\u0627\u0641\u0647\u0645 \u0627\u0644\u0642\u0627\u0639\u062F\u0629 \u0644\u0627 \u062A\u062D\u0641\u0638\u0647\u0627",
  tips_card2_title_en: "Understand, Don\u2019t Memorize",
  tips_card2_desc: "\u062D\u0627\u0648\u0644 \u0641\u0647\u0645 \u0644\u0645\u0627\u0630\u0627 \u0648\u0644\u064A\u0633 \u0643\u064A\u0641 \u0641\u0642\u0637. \u0641\u0647\u0645 \u0627\u0644\u0642\u0627\u0639\u062F\u0629 \u0627\u0644\u0646\u062D\u0648\u064A\u0629 \u064A\u0628\u0642\u064A\u0647\u0627 \u0645\u0639\u0643 \u0644\u0641\u062A\u0631\u0629 \u0623\u0637\u0648\u0644 \u0648\u064A\u0635\u062D\u062D \u0625\u0639\u0631\u0627\u0628\u0643 \u0641\u064A \u0643\u0644 \u062C\u0645\u0644\u0629.",
  tips_card3_title: "\u062A\u062F\u0631\u0628 \u0639\u0644\u0649 \u0627\u0644\u062A\u0639\u0628\u064A\u0631 \u0643\u0644 \u064A\u0648\u0645",
  tips_card3_title_en: "Practice Writing Daily",
  tips_card3_desc: "\u0627\u0643\u062A\u0628 \u0641\u0642\u0631\u0629 \u0642\u0635\u064A\u0631\u0629 \u0643\u0644 \u064A\u0648\u0645 \u2014 \u062A\u0639\u0628\u064A\u0631 \u0623\u0648 \u0648\u0635\u0641 \u0623\u0648 \u062E\u0627\u0637\u0631\u0629. \u0627\u0644\u0643\u062A\u0627\u0628\u0629 \u0627\u0644\u064A\u0648\u0645\u064A\u0629 \u062A\u0635\u0642\u0644 \u0644\u063A\u062A\u0643 \u0648\u062A\u062B\u0631\u064A \u0645\u0641\u0631\u062F\u0627\u062A\u0643.",
  tips_card4_title: "\u0644\u0627 \u062A\u062A\u0631\u062F\u062F \u0641\u064A \u0627\u0644\u0633\u0624\u0627\u0644",
  tips_card4_title_en: "Never Hesitate to Ask",
  tips_card4_desc: "\u0625\u0630\u0627 \u0644\u0645 \u062A\u0641\u0647\u0645 \u0634\u064A\u0626\u0627\u064B \u0627\u0633\u0623\u0644 \u0641\u0648\u0631\u0627\u064B. \u0627\u0644\u0633\u0624\u0627\u0644 \u0627\u0644\u062C\u064A\u062F \u0647\u0648 \u0628\u062F\u0627\u064A\u0629 \u0627\u0644\u0641\u0647\u0645 \u0627\u0644\u0639\u0645\u064A\u0642.",
  // === Guide Section ===
  guide_badge: "\u062F\u0644\u064A\u0644\u0643 \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A",
  guide_title: "\u0643\u064A\u0641 \u062A\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0645\u0646\u0635\u0629\u061F",
  guide_subtitle: "\u0633\u062A \u062E\u0637\u0648\u0627\u062A \u0628\u0633\u064A\u0637\u0629 \u0644\u062A\u0628\u062F\u0623 \u0631\u062D\u0644\u062A\u0643 \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A\u0629 \u0641\u064A \u0645\u0646\u0635\u0629 \u0627\u0644\u0623\u0648\u0627\u0626\u0644",
  guide_card1_title: "\u062A\u0633\u062C\u064A\u0644 \u062D\u0633\u0627\u0628\u0643",
  guide_card1_title_en: "Register",
  guide_card1_desc: "\u0623\u0646\u0634\u0626 \u062D\u0633\u0627\u0628\u0643 \u0641\u064A \u0627\u0644\u0645\u0646\u0635\u0629 \u0628\u0633\u0631\u0639\u0629 \u0648\u0633\u0647\u0648\u0644\u0629. \u0627\u062E\u062A\u0631 \u0635\u0641\u0651\u0643 \u0627\u0644\u062F\u0631\u0627\u0633\u064A \u0648\u0627\u0628\u062F\u0623 \u0631\u062D\u0644\u062A\u0643 \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A\u0629 \u0641\u0648\u0631\u0627\u064B.",
  guide_card2_title: "\u0645\u0634\u0627\u0647\u062F\u0629 \u0627\u0644\u062F\u0631\u0648\u0633",
  guide_card2_title_en: "Watch Lessons",
  guide_card2_desc: "\u062A\u0627\u0628\u0639 \u0634\u0631\u0648\u062D\u0627\u062A \u0645\u0628\u0633\u0651\u0637\u0629 \u0648\u0645\u062A\u0633\u0644\u0633\u0644\u0629 \u0644\u0643\u0644 \u062F\u0631\u0633 \u0645\u0646 \u062F\u0631\u0648\u0633 \u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0628\u0623\u0633\u0644\u0648\u0628 \u062A\u0641\u0627\u0639\u0644\u064A \u064A\u062C\u0639\u0644 \u0627\u0644\u0641\u0647\u0645 \u0623\u0633\u0647\u0644.",
  guide_card3_title: "\u062D\u0644 \u0627\u0644\u0648\u0627\u062C\u0628\u0627\u062A",
  guide_card3_title_en: "Homework",
  guide_card3_desc: "\u0623\u0643\u0645\u0644 \u0648\u0627\u062C\u0628\u0627\u062A\u0643 \u0627\u0644\u0623\u0633\u0628\u0648\u0639\u064A\u0629 \u0648\u062D\u0644\u0651 \u0627\u0644\u062A\u0645\u0627\u0631\u064A\u0646 \u0644\u062A\u062B\u0628\u064A\u062A \u0627\u0644\u0645\u0639\u0644\u0648\u0645\u0627\u062A \u0648\u0627\u062E\u062A\u0628\u0627\u0631 \u0641\u0647\u0645\u0643.",
  guide_card4_title: "\u0623\u062F\u0627\u0621 \u0627\u0644\u0627\u0645\u062A\u062D\u0627\u0646\u0627\u062A",
  guide_card4_title_en: "Take Exams",
  guide_card4_desc: "\u0634\u0627\u0631\u0643 \u0641\u064A \u0627\u0644\u0627\u0645\u062A\u062D\u0627\u0646\u0627\u062A \u0627\u0644\u062F\u0648\u0631\u064A\u0629 \u0644\u0645\u062A\u0627\u0628\u0639\u0629 \u0645\u0633\u062A\u0648\u0627\u064A\u0643 \u0648\u0627\u0644\u0627\u0633\u062A\u0639\u062F\u0627\u062F \u0644\u0644\u0627\u0645\u062A\u062D\u0627\u0646\u0627\u062A \u0627\u0644\u0646\u0647\u0627\u0626\u064A\u0629.",
  guide_card5_title: "\u0628\u0637\u0627\u0642\u0627\u062A \u062A\u0639\u0644\u064A\u0645\u064A\u0629",
  guide_card5_title_en: "Flashcards",
  guide_card5_desc: "\u0627\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0628\u0637\u0627\u0642\u0627\u062A \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A\u0629 \u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0627\u0644\u0642\u0648\u0627\u0639\u062F \u0627\u0644\u0646\u062D\u0648\u064A\u0629 \u0648\u0627\u0644\u0645\u0635\u0637\u0644\u062D\u0627\u062A \u0627\u0644\u0628\u0644\u0627\u063A\u064A\u0629 \u0628\u0634\u0643\u0644 \u0633\u0631\u064A\u0639.",
  guide_card6_title: "\u062A\u062D\u062F\u064A\u0627\u062A \u0648\u0645\u0633\u0627\u0628\u0642\u0627\u062A",
  guide_card6_title_en: "Challenges",
  guide_card6_desc: "\u062A\u0646\u0627\u0641\u0633 \u0645\u0639 \u0632\u0645\u0644\u0627\u0626\u0643 \u0641\u064A \u062A\u062D\u062F\u064A\u0627\u062A \u0644\u063A\u0648\u064A\u0629 \u0645\u0645\u062A\u0639\u0629 \u0648\u0627\u0631\u0628\u062D \u0645\u0631\u0627\u0643\u0632 \u0645\u062A\u0642\u062F\u0645\u0629.",
  // === Gallery ===
  gallery_title: "\u0635\u0648\u0631 \u0637\u0644\u0627\u0628\u064A \u0627\u0644\u0623\u0639\u0632\u0627\u0621",
  gallery_subtitle: "\u0644\u062D\u0638\u0627\u062A \u0645\u0645\u064A\u0632\u0629 \u0645\u0646 \u0631\u062D\u0644\u062A\u0646\u0627 \u0627\u0644\u062A\u0639\u0644\u064A\u0645\u064A\u0629",
  // === Social Links ===
  social_facebook: "",
  social_whatsapp_channel: "",
  social_instagram: "",
  social_youtube: "",
  // === WhatsApp Button === (ص2: فاضي افتراضيًا — المستر يضبط رقمه من لوحة التحكم)
  whatsapp_number: "",
  // === Footer ===
  footer_brand: "\u0645\u0646\u0635\u0629 \u0627\u0644\u0623\u0648\u0627\u0626\u0644",
  footer_copyright: "\u062C\u0645\u064A\u0639 \u0627\u0644\u062D\u0642\u0648\u0642 \u0645\u062D\u0641\u0648\u0638\u0629 \u0644\u0640 \u0622\u062F\u0645 \u062D\u0648\u0627\u0648\u0634",
  // === Favicon ===
  favicon_url: "",
  // === Tips Section Background ===
  tips_bg_image: "",
  // === Tips Section Center Image ===
  tips_section_image: "",
  // === API Keys ===
  resend_api_key: "",
  // === Payment Numbers (shown to students) ===
  payment_vodafone_cash: "",
  payment_instapay: "",
  payment_fawry: "",
  // === (G-2) قسم «إزاي تستخدم المنصة» — فيديو اختياري من الأدمن ===
  // فاضي = السكشن مش بيظهر خالص في الصفحة الرئيسية (إخفاء شرطي صارم)
  // kind: 'link' (يوتيوب/درايف/vimeo → iframe embed) أو 'file' (ملف مرفوع → <video>)
  howto_video_url: "",
  howto_video_kind: "link",
  // === (ص119) الفيديوهات التعريفية — زي منصة مستر أحمد شعبان ===
  // فاضي = السكشن مش بيظهر خالص في الصفحة الرئيسية (إخفاء شرطي صارم)
  intro_video_url: "",
  teacher_video_url: "",
  // === (2026-ص2) مفتاح قفل التسلسل الموحد — دروس/واجبات/امتحانات ===
  // '1' (أو غايب) = التسلسل شغّال: كل حاجة بتفتح بعد اللي قبلها لكل الطلبة
  // '0' = التسلسل مطفي للكل: كله مفتوح بنفس الشكل لكل الطلبة
  video_sequence_lock: "1"
};
export const dynamic = "force-dynamic";
export async function GET(request) {
  try {
    var configs = await db.siteConfig.findMany();
    var map = Object.assign({}, DEFAULTS);
    for (var i = 0; i < configs.length; i++) {
      var c = configs[i];
      map[c.key] = c.value;
    }
    var cfgAdminOk = await hasAdminSession(request);
    if (!cfgAdminOk) {
      var SECRET_KEY = /(api.?key|api.?secret|secret|password|token|private|msg_channel)/i;
      for (var sk in map) {
        if (SECRET_KEY.test(sk)) map[sk] = "";
      }
    }
    var res = NextResponse.json(map);
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  } catch (error) {
    console.error("Config fetch error:", error);
    var errRes = NextResponse.json(Object.assign({}, DEFAULTS));
    errRes.headers.set("Cache-Control", "private, no-store");
    return errRes;
  }
}
export async function PUT(request) {
  try {
    var cfgDenied = await requireAdmin(request);
    if (cfgDenied) return cfgDenied;
    /* التحصين v2: تعديل إعدادات المنصة — 10 طلبات كتابة/دقيقة + حقول مقيدة */
    var cfgBlocked = rateLimitRequest(request, {
      key: "config-put:ip:" + clientIp(request),
      limit: 10,
      message: "طلبات كتابة كتيرة أوي — استنى دقيقة"
    });
    if (cfgBlocked) return cfgBlocked;
    var body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
    }
    var keys = Object.keys(body);
    /* (و158) إصلاح «خطأ في الحفظ: 400 طلب كبير أوي» بطلب المستر: لوحة
       الإعدادات بتضغط حفظ فبتنبعت بيها كل مفاتيح الكونفج المقروءة —
       ومع كثرة المفاتيح المحفوظة في القاعدة العدد بيعدي 80 فالطلب بيرفض
       غلط. السقف بقى 300 مفتاح — لسه محدود ضد أي تلاعب وبياخد كل مفاتيح
       المنصة الفعلية */
    if (keys.length > 300) {
      return NextResponse.json({ error: "طلب كبير أوي" }, { status: 400 });
    }
    var upserts = [];
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      var value = body[key];
      if (String(key).length > 120) {
        return NextResponse.json({ error: "مفتاح غير صالح" }, { status: 400 });
      }
      if (String(value).length > 400000) {
        return NextResponse.json({ error: "قيمة كبيرة أوي" }, { status: 400 });
      }
      if (key === "error" || key === "defaults" || key === "grades_data" || key === "schedule_data" || key === "favicon_reset_v1") continue;
      upserts.push(
        db.siteConfig.upsert({
          where: { key },
          update: { value: String(value), updatedAt: /* @__PURE__ */ new Date() },
          create: { key, value: String(value) }
        })
      );
    }
    if (upserts.length > 0) {
      await safeWrite(function() {
        return db.$transaction(upserts);
      });
    }
    return NextResponse.json({ message: "Config updated" });
  } catch (error) {
    console.error("Config update error:", error);
    return NextResponse.json({ error: "Failed to update config", detail: error.message, code: error.code }, { status: 500 });
  }
}

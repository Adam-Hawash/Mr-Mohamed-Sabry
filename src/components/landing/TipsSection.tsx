"use client";
import { Card, CardContent } from "@/components/ui/card";
import { useAppStore } from "@/stores/app-store";
import { useLangStore, pickConfig } from "@/lib/i18n";
import { parseCustomContent } from "@/lib/custom-content";
import { Lightbulb, Clock, Brain, Pencil, MessageCircle } from "lucide-react";
import { useState, useEffect } from "react";
var TIP_ICONS = [Clock, Brain, Pencil, MessageCircle];
var TIP_COLORS = [
  "bg-[#C49A38]/10 text-[#C49A38] dark:bg-[#C49A38]/15 dark:text-[#E5BE5A]",
  "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
  "bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
  "bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"
];
export default function TipsSection() {
  var { siteConfig, setSiteConfig, configLoaded } = useAppStore();
  var lang = useLangStore(function(s) {
    return s.lang;
  });
  var initialCfg = typeof window !== "undefined" && window.__INITIAL_CONFIG__ || {};
  var cfg = configLoaded ? siteConfig : Object.keys(siteConfig).length > 0 ? siteConfig : initialCfg;
  useEffect(function() {
    if (!configLoaded && Object.keys(siteConfig).length === 0) {
      fetch("/api/config").then(function(r) {
        return r.json();
      }).then(function(data) {
        setSiteConfig(data);
        useAppStore.getState().setConfigLoaded(true);
      }).catch(function() {
      });
    }
  }, [configLoaded, siteConfig, setSiteConfig]);
  var tipsBgImage = cfg.tips_bg_image || "";
  var tipsSectionImage = cfg.tips_section_image || "";
  var tipImages = [
    cfg.tip1_image || "",
    cfg.tip2_image || "",
    cfg.tip3_image || ""
  ];
  var [tipLoaded, setTipLoaded] = useState([false, false, false, false]);
  var [bgLoaded, setBgLoaded] = useState(false);
  var [sectionImgLoaded, setSectionImgLoaded] = useState(false);
  var tips = [
    {
      icon: TIP_ICONS[0],
      titleAr: cfg.tips_card1_title || "\u062D\u062F\u062F \u0648\u0642\u062A \u064A\u0648\u0645\u064A \u0644\u0644\u0645\u0631\u0627\u062C\u0639\u0629",
      titleEn: cfg.tips_card1_title_en || "Set Daily Review Time",
      description: cfg.tips_card1_desc || "\u062E\u0635\u0635 20-30 \u062F\u0642\u064A\u0642\u0629 \u0643\u0644 \u064A\u0648\u0645 \u0644\u0645\u0631\u0627\u062C\u0639\u0629 \u0645\u0627 \u062A\u0639\u0644\u0645\u062A\u0647. \u0627\u0644\u0627\u0633\u062A\u0645\u0631\u0627\u0631\u064A\u0629 \u0647\u064A \u0645\u0641\u062A\u0627\u062D \u0627\u0644\u062A\u0641\u0648\u0651\u0642 \u0641\u064A \u0627\u0644\u0631\u064A\u0627\u0636\u064A\u0627\u062A. Dedicate 20-30 minutes daily for review.",
      descriptionEn: cfg.tips_card1_desc_en || "Dedicate 20-30 minutes every day to review what you learned. Consistency is the key to excellence in mathematics.",
      color: TIP_COLORS[0]
    },
    {
      icon: TIP_ICONS[1],
      titleAr: cfg.tips_card2_title || "\u0631\u0643\u0632 \u0639\u0644\u0649 \u0627\u0644\u0641\u0647\u0645 \u0648\u0644\u064A\u0633 \u0627\u0644\u062D\u0641\u0638",
      titleEn: cfg.tips_card2_title_en || "Focus on Understanding, Not Memorization",
      description: cfg.tips_card2_desc || "\u062D\u0627\u0648\u0644 \u0641\u0647\u0645 \u0644\u0645\u0627\u0630\u0627 \u0648\u0644\u064A\u0633 \u0643\u064A\u0641 \u0641\u0642\u0637. \u0627\u0644\u0641\u0647\u0645 \u0627\u0644\u0639\u0645\u064A\u0642 \u064A\u0628\u0642\u064A \u0627\u0644\u0645\u0639\u0644\u0648\u0645\u0629 \u0644\u0641\u062A\u0631\u0629 \u0623\u0637\u0648\u0644 \u0648\u064A\u0633\u0627\u0639\u062F\u0643 \u0641\u064A \u062D\u0644 \u0645\u0633\u0627\u0626\u0644 \u062C\u062F\u064A\u062F\u0629. Understand why, not just how.",
      descriptionEn: cfg.tips_card2_desc_en || "Try to understand why, not just how \u2014 deep understanding keeps knowledge longer and helps you solve new problems.",
      color: TIP_COLORS[1]
    },
    {
      icon: TIP_ICONS[2],
      titleAr: cfg.tips_card3_title || "\u062D\u0644 \u0645\u0633\u0627\u0626\u0644 \u0625\u0636\u0627\u0641\u064A\u0629 \u0643\u0644 \u064A\u0648\u0645",
      titleEn: cfg.tips_card3_title_en || "Solve Extra Problems Daily",
      description: cfg.tips_card3_desc || "\u0644\u0627 \u062A\u0643\u062A\u0641\u064A \u0628\u0627\u0644\u0648\u0627\u062C\u0628\u0627\u062A \u0641\u0642\u0637. \u062D\u0644 \u0645\u0633\u0627\u0626\u0644 \u0625\u0636\u0627\u0641\u064A\u0629 \u0645\u0646 \u0627\u0644\u0643\u062A\u0627\u0628 \u0627\u0644\u0645\u062F\u0631\u0633\u064A \u0644\u062A\u0639\u0632\u064A\u0632 \u0645\u0647\u0627\u0631\u0627\u062A\u0643. Practice beyond homework for stronger skills.",
      descriptionEn: cfg.tips_card3_desc_en || "Do not stop at homework \u2014 solve extra problems from the textbook to build stronger skills.",
      color: TIP_COLORS[2]
    },
    {
      icon: TIP_ICONS[3],
      titleAr: cfg.tips_card4_title || "\u0644\u0627 \u062A\u062A\u0631\u062F\u062F \u0641\u064A \u0627\u0644\u0633\u0624\u0627\u0644",
      titleEn: cfg.tips_card4_title_en || "Never Hesitate to Ask",
      description: cfg.tips_card4_desc || "\u0625\u0630\u0627 \u0644\u0645 \u062A\u0641\u0647\u0645 \u0634\u064A\u0626\u0627\u064B \u0627\u0633\u0623\u0644 \u0641\u0648\u0631\u0627\u064B. \u0627\u0644\u0633\u0624\u0627\u0644 \u0627\u0644\u062C\u064A\u062F \u0647\u0648 \u0628\u062F\u0627\u064A\u0629 \u0627\u0644\u0641\u0647\u0645 \u0627\u0644\u0639\u0645\u064A\u0642. Ask immediately when something is unclear.",
      descriptionEn: cfg.tips_card4_desc_en || "If something is unclear, ask right away \u2014 a good question is the beginning of deep understanding.",
      color: TIP_COLORS[3]
    }
  ];
  var customTips = parseCustomContent(cfg.custom_tips);
  for (var ct = 0; ct < customTips.length; ct++) {
    var cti = customTips[ct];
    tips.push({
      icon: TIP_ICONS[ct % TIP_ICONS.length],
      titleAr: cti.titleAr || cti.titleEn,
      titleEn: cti.titleEn || cti.titleAr,
      description: cti.descAr || cti.descEn,
      descriptionEn: cti.descEn || cti.descAr,
      color: TIP_COLORS[ct % TIP_COLORS.length]
    });
  }
  function renderTipCard(tip, idx) {
    return <Card
      key={"tip-" + idx}
      className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 border-border/50 bg-card"
    >
        <CardContent className="p-4 sm:p-5 flex gap-4 items-start">
          {tipImages[idx] ? <div className="h-11 w-11 shrink-0 rounded-lg overflow-hidden border border-border/50 relative">
              {!tipLoaded[idx] && <div className="h-full w-full animate-pulse bg-muted" />}
              <img
      src={tipImages[idx]}
      alt={tip.titleAr}
      className={"h-full w-full object-cover transition-opacity duration-300 " + (tipLoaded[idx] ? "opacity-100" : "opacity-0 absolute")}
      loading="eager"
      onLoad={function() {
        setTipLoaded(function(prev) {
          var n = [...prev];
          n[idx] = true;
          return n;
        });
      }}
    />
            </div> : <div
      className={"inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition-transform duration-300 group-hover:scale-110 " + tip.color}
    >
              <tip.icon className="h-5 w-5" />
            </div>}
          <div className="space-y-1.5 min-w-0">
            <h3 className="font-semibold text-sm sm:text-base text-foreground leading-snug">
              {
      /* (ز35) منصة عربي بس — مفيش إنجليزي في العناوين */
    }
              <span className="block">{tip.titleAr}</span>
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {tip.description}
            </p>
          </div>
        </CardContent>
      </Card>;
  }
  return <section className="py-16 sm:py-20 relative" dir="rtl">
      {
    /* Background image */
  }
      {tipsBgImage && <>
          {!bgLoaded && <div className="absolute inset-0 animate-pulse bg-muted/50" />}
          <img
    src={tipsBgImage}
    alt=""
    className={"absolute inset-0 w-full h-full object-cover -z-10 transition-opacity duration-500 " + (bgLoaded ? "opacity-100" : "opacity-0")}
    loading="eager"
    fetchPriority="high"
    onLoad={function() {
      setBgLoaded(true);
    }}
  />
          <div className="absolute inset-0 -z-10 bg-muted/80" />
        </>}
      {!tipsBgImage && <div className="absolute inset-0 -z-10 bg-muted/30" />}

      <div className="mx-auto max-w-5xl px-4 sm:px-6 relative z-10">
        {
    /* Section Header */
  }
        <div className="text-center mb-10 sm:mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            <Lightbulb className="h-4 w-4" />
            <span>{pickConfig(cfg, "tips_badge", lang, "\u0646\u0635\u0627\u0626\u062D \u0644\u0644\u062A\u0641\u0648\u0651\u0642 | Tips for Excellence", "Tips for Excellence")}</span>
          </div>
          <h2 className="text-2xl font-bold sm:text-3xl text-foreground">
            {pickConfig(cfg, "tips_title", lang, "\u0646\u0635\u0627\u0626\u062D \u0644\u0644\u062A\u0641\u0648\u0651\u0642 \u0641\u064A \u0627\u0644\u0631\u064A\u0627\u0636\u064A\u0627\u062A | Tips for Excellence", "Tips for Excellence in Mathematics")}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
            {pickConfig(cfg, "tips_subtitle", lang, "\u0646\u0635\u0627\u0626\u062D \u0630\u0647\u0628\u064A\u0629 \u0644\u0644\u062A\u0641\u0648\u0651\u0642 \u0641\u064A \u0627\u0644\u0631\u064A\u0627\u0636\u064A\u0627\u062A \u2014 Golden advice for excellence in Mathematics", "Golden advice for excellence in Mathematics")}
          </p>
        </div>

        {
    /* Two-column layout: Tips (left) + Image (right) */
  }
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-6 lg:gap-8 items-start">
          {
    /* Tips column - on mobile: order 2 (below), on desktop: LEFT (order 2 in RTL) */
  }
          <div className="order-2 lg:order-2 space-y-4">
            {tips.map(function(tip, idx) {
    return renderTipCard(tip, idx);
  })}
          </div>

          {
    /* Image column - on mobile: order 1 (on top), on desktop: RIGHT (order 1 in RTL) */
  }
          {tipsSectionImage && <div className="order-1 lg:order-1">
              <div className="lg:sticky lg:top-24 relative rounded-2xl overflow-hidden shadow-xl border border-border/20">
                {!sectionImgLoaded && <div className="w-full aspect-[3/4] animate-pulse bg-muted" />}
                <img
    src={tipsSectionImage}
    alt="نصائح مستر محمد صبري"
    className={"w-full aspect-[3/4] object-cover transition-opacity duration-500 " + (sectionImgLoaded ? "opacity-100" : "opacity-0 absolute inset-0")}
    loading="eager"
    onLoad={function() {
      setSectionImgLoaded(true);
    }}
  />
              </div>
            </div>}
        </div>
      </div>
    </section>;
}

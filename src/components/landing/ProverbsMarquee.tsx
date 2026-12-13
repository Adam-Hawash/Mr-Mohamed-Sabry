"use client";
import { SmallRosette } from "./Ornaments";
const PROVERBS = [
  "\u062E\u064A\u0631 \u0627\u0644\u0643\u0644\u0627\u0645 \u0645\u0627 \u0642\u0644\u0651 \u0648\u062F\u0644\u0651",
  "\u0627\u0644\u0639\u0644\u0645 \u0641\u064A \u0627\u0644\u0635\u063A\u0631 \u0643\u0627\u0644\u0646\u0642\u0634 \u0639\u0644\u0649 \u0627\u0644\u062D\u062C\u0631",
  "\u0645\u0646 \u062C\u062F\u0651 \u0648\u062C\u062F\u060C \u0648\u0645\u0646 \u0632\u0631\u0639 \u062D\u0635\u062F",
  "\u0627\u0644\u0635\u0628\u0631 \u0645\u0641\u062A\u0627\u062D \u0627\u0644\u0641\u0631\u062C",
  "\u0627\u0644\u0639\u0642\u0644 \u0627\u0644\u0633\u0644\u064A\u0645 \u0641\u064A \u0627\u0644\u062C\u0633\u0645 \u0627\u0644\u0633\u0644\u064A\u0645",
  "\u0627\u0644\u0623\u062F\u0628 \u0623\u0634\u0631\u0641 \u0627\u0644\u062E\u0644\u0627\u064A\u0642",
  "\u0631\u0628\u0651 \u0627\u0644\u0643\u0644\u0645\u0629 \u0637\u0628\u064A\u0628\u0629\u060C \u0648\u0631\u0628\u0651 \u0627\u0644\u0643\u0644\u0645\u0629 \u0633\u0642\u0645",
  "\u0627\u0637\u0644\u0628 \u0627\u0644\u0639\u0644\u0645 \u0645\u0646 \u0627\u0644\u0645\u0647\u062F \u0625\u0644\u0649 \u0627\u0644\u0644\u062D\u062F",
  "\u0627\u0644\u0644\u0633\u0627\u0646 \u0627\u0644\u0639\u0631\u0628\u064A \u0628\u062D\u0631\u064C \u0644\u0627 \u0633\u0627\u062D\u0644 \u0644\u0647"
];
export function ProverbsMarquee() {
  const row = [...PROVERBS, ...PROVERBS];
  return <div
    className="marquee-hover-pause relative overflow-hidden border-y border-gold-500/25 bg-night-700/80 py-3.5"
    dir="rtl"
    aria-label="حكم وأمثال عربية"
  >
      {
    /* تلاشي الحواف */
  }
      <div className="pointer-events-none absolute inset-y-0 start-0 z-10 w-20 bg-gradient-to-l from-transparent to-night-800" />
      <div className="pointer-events-none absolute inset-y-0 end-0 z-10 w-20 bg-gradient-to-r from-transparent to-night-800" />

      <div className="flex w-max animate-marquee items-center gap-8">
        {row.map((p, i) => <div key={i} className="flex items-center gap-8">
            <p className="whitespace-nowrap font-amiri text-lg text-gold-200/90 sm:text-xl">
              «{p}»
            </p>
            <SmallRosette className="shrink-0 text-gold-500/70" />
          </div>)}
      </div>
    </div>;
}

"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { m } from "framer-motion";
import { BookOpen, ArrowRight } from "lucide-react";
import { OCEAN_TRANSITION, runWithViewTransition } from "@/lib/motion";
import { cn } from "@/lib/utils";

export function CourseCard({
  subjectName,
  topicName,
  title,
  href,
  footerLabel = "Học liệu số Educare AI",
  ctaLabel = "Vào học bài này",
  accentClass = "from-sky-500 to-ocean-600",
  badge,
  viewTransitionName,
}: {
  subjectName: string;
  topicName?: string;
  title: string;
  href: string;
  footerLabel?: string;
  ctaLabel?: string;
  accentClass?: string;
  badge?: string;
  viewTransitionName?: string;
}) {
  const router = useRouter();
  const vtStyle = viewTransitionName
    ? ({ viewTransitionName } as React.CSSProperties)
    : undefined;

  return (
    <Link
      href={href}
      onClick={(e) => {
        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
          e.preventDefault();
          runWithViewTransition(() => {
            router.push(href);
          });
        }
      }}
      className="block h-full focus-visible:rounded-panel"
    >
      <m.div
        style={vtStyle}
        whileHover={{ y: -3 }}
        transition={OCEAN_TRANSITION.fast}
        className="cq-card card-interactive group h-full rounded-panel bg-surface border border-border hover:border-sky-400 shadow-1 hover:shadow-3 overflow-hidden flex flex-col justify-between transition-colors"
      >
        <div>
          <div className={cn("h-1.5 w-full bg-gradient-to-r", accentClass)} />
          <div className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200 px-2.5 py-0.5 rounded-full truncate">
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {subjectName}
                  {topicName ? ` • ${topicName}` : ""}
                </span>
              </span>
              {badge && (
                <span className="text-xs font-semibold text-ink-muted shrink-0">
                  {badge}
                </span>
              )}
            </div>
            <h4 className="text-sm sm:text-base font-bold text-ink group-hover:text-ocean-600 transition-colors line-clamp-2 leading-snug">
              {title}
            </h4>
          </div>
        </div>

        <div className="px-4 sm:px-5 py-3 bg-canvas/70 border-t border-border/70 flex items-center justify-between text-xs text-ink-muted">
          <span>{footerLabel}</span>
          <span className="font-semibold text-ocean-600 inline-flex items-center gap-1 group-hover:text-ocean-deep transition-colors">
            {ctaLabel}
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </m.div>
    </Link>
  );
}

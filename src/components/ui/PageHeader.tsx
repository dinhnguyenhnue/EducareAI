import React from "react";
import { getModuleTheme, type ModuleToneKey } from "@/lib/theme";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  badge,
  badgeIcon,
  tone = "overview",
  variant = "card",
  viewTransitionName,
  meta,
  actions,
  className,
}: {
  title: string;
  description?: string;
  badge?: string;
  badgeIcon?: React.ReactNode;
  tone?: ModuleToneKey;
  variant?: "card" | "hero" | "clean";
  viewTransitionName?: string;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  const theme = getModuleTheme(tone);
  const vtStyle = viewTransitionName
    ? ({ viewTransitionName } as React.CSSProperties)
    : undefined;

  if (variant === "hero") {
    return (
      <section
        style={vtStyle}
        className={cn(
          "relative overflow-hidden rounded-bento bg-surface border border-border p-6 sm:p-7 shadow-2",
          className
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-ocean-mesh opacity-70"
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {badge && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border bg-surface/90 shadow-1",
                    theme.text,
                    theme.border
                  )}
                >
                  {badgeIcon}
                  <span>{badge}</span>
                </span>
              )}
              {meta}
            </div>
            <h1 className="text-fluid-h1 font-extrabold text-ink">
              {title}
            </h1>
            {description && (
              <p className="text-base text-ink-muted max-w-2xl leading-relaxed text-pretty">
                {description}
              </p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>}
        </div>
      </section>
    );
  }

  return (
    <section
      style={vtStyle}
      className={cn(
        variant === "card"
          ? "p-5 sm:p-6 rounded-panel bg-surface border border-border shadow-1"
          : "pb-5 border-b border-border",
        "flex flex-col lg:flex-row lg:items-center justify-between gap-4",
        className
      )}
    >
      <div className="space-y-1.5 min-w-0">
        {(badge || meta) && (
          <div className="flex flex-wrap items-center gap-2">
            {badge && (
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full border",
                  theme.bgSoft,
                  theme.text,
                  theme.border
                )}
              >
                {badgeIcon}
                <span>{badge}</span>
              </span>
            )}
            {meta}
          </div>
        )}
        <h1 className="text-fluid-h1 font-bold text-ink">{title}</h1>
        {description && (
          <p className="text-sm sm:text-base text-ink-muted max-w-3xl leading-relaxed text-pretty">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </section>
  );
}

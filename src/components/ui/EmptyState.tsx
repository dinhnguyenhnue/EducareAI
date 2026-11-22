import React from "react";
import { getModuleTheme, type ModuleToneKey } from "@/lib/theme";
import { cn } from "@/lib/utils";

function TokenEmptySvg() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="text-current"
    >
      <rect
        x="4"
        y="6"
        width="24"
        height="20"
        rx="4"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="3 3"
      />
      <path
        d="M10 14H22M10 19H17"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="22" cy="19" r="2" fill="currentColor" />
    </svg>
  );
}

export function EmptyState({
  title,
  description,
  icon,
  tone = "overview",
  action,
  className,
}: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  tone?: ModuleToneKey;
  action?: React.ReactNode;
  className?: string;
}) {
  const theme = getModuleTheme(tone);

  return (
    <div
      className={cn(
        "rounded-panel border border-dashed border-border bg-canvas/60 px-6 py-10 text-center flex flex-col items-center justify-center",
        className
      )}
    >
      <div
        className={cn(
          "w-12 h-12 rounded-2xl flex items-center justify-center mb-3",
          theme.iconBg
        )}
      >
        {icon || <TokenEmptySvg />}
      </div>
      <h3 className="text-base font-bold text-ink">{title}</h3>
      {description && (
        <p className="text-sm text-ink-muted mt-1.5 max-w-md leading-relaxed text-pretty">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

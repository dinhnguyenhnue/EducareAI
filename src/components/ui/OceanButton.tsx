"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { m } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { OCEAN_TRANSITION, runWithViewTransition } from "@/lib/motion";

export type ButtonVariant =
  | "primary"
  | "gradient"
  | "ai"
  | "secondary"
  | "soft"
  | "ghost"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-ocean-600 hover:bg-ocean-deep text-white shadow-1 hover:shadow-3 border border-transparent",
  gradient:
    "bg-gradient-primary text-white shadow-3 hover:brightness-105 border border-transparent",
  ai: "bg-gradient-ai text-white shadow-ai/40 hover:brightness-105 border border-transparent",
  secondary:
    "bg-surface hover:bg-surface-muted text-ink border border-border hover:border-border-strong shadow-1",
  soft: "bg-ocean-light/85 hover:bg-ocean-light text-ocean-deep border border-ocean-200/80",
  ghost:
    "bg-transparent hover:bg-surface-muted text-ink-muted hover:text-ink border border-transparent",
  danger:
    "bg-red-600 hover:bg-red-700 text-white shadow-1 border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs sm:text-sm min-h-[38px] gap-1.5 rounded-sm",
  md: "px-4 py-2.5 text-sm sm:text-[15px] min-h-[44px] gap-2 rounded-button",
  lg: "px-5 py-3 text-base min-h-[48px] gap-2.5 rounded-button",
};

export interface OceanButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onDrag"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
}

export function OceanButton({
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  children,
  className,
  disabled,
  ...props
}: OceanButtonProps) {
  return (
    <m.button
      whileTap={disabled || loading ? undefined : { scale: 0.98 }}
      transition={OCEAN_TRANSITION.instant}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600 focus-visible:ring-offset-2 disabled:opacity-55 disabled:pointer-events-none select-none cursor-pointer",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...(props as Record<string, unknown>)}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : icon}
      {children}
    </m.button>
  );
}

export function OceanButtonLink({
  href,
  variant = "primary",
  size = "md",
  icon,
  children,
  viewTransition = false,
  className,
}: {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  children: React.ReactNode;
  viewTransition?: boolean;
  className?: string;
}) {
  const router = useRouter();

  return (
    <Link
      href={href}
      onClick={(e) => {
        if (
          viewTransition &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.shiftKey &&
          !e.altKey
        ) {
          e.preventDefault();
          runWithViewTransition(() => {
            router.push(href);
          });
        }
      }}
      className={cn(
        "inline-flex items-center justify-center font-semibold transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600 focus-visible:ring-offset-2 select-none",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
    >
      {icon}
      {children}
    </Link>
  );
}

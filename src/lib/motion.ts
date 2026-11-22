import type { Transition, Variants } from "framer-motion";

/**
 * EDUCARE AI — Motion System Tokens (Phase V Overhaul)
 * - Durations: instant (100ms), fast (160ms), base (240ms), slow (360ms), page (320ms)
 *   + backward-compatible keys (micro, hover, modal, sidebar, chart)
 * - Easings: standard, emphasizedOut, emphasizedIn, and SPRING_GENTLE
 * - View Transitions progressive enhancement helper with reduced-motion & exam-room guard
 */

export const MOTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const MOTION_EASE_EMPHASIZED_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const MOTION_EASE_EMPHASIZED_IN: [number, number, number, number] = [0.7, 0, 0.84, 0];

export const MOTION_EASING = {
  standard: MOTION_EASE,
  emphasizedOut: MOTION_EASE_EMPHASIZED_OUT,
  emphasizedIn: MOTION_EASE_EMPHASIZED_IN,
} as const;

export const MOTION_DURATION = {
  // Phase V canonical tokens
  instant: 0.1, // 100ms
  fast: 0.16, // 160ms
  base: 0.24, // 240ms
  slow: 0.36, // 360ms
  page: 0.32, // 320ms
  // Legacy aliases preserved for zero breaking imports
  micro: 0.15, // 150ms
  hover: 0.18, // 180ms
  modal: 0.24, // 240ms
  sidebar: 0.26, // 260ms
  chart: 0.55, // 550ms
} as const;

export const OCEAN_TRANSITION: Record<keyof typeof MOTION_DURATION, Transition> = {
  instant: { duration: MOTION_DURATION.instant, ease: MOTION_EASE },
  fast: { duration: MOTION_DURATION.fast, ease: MOTION_EASE },
  base: { duration: MOTION_DURATION.base, ease: MOTION_EASE },
  slow: { duration: MOTION_DURATION.slow, ease: MOTION_EASE_EMPHASIZED_OUT },
  page: { duration: MOTION_DURATION.page, ease: MOTION_EASE_EMPHASIZED_OUT },
  micro: { duration: MOTION_DURATION.micro, ease: MOTION_EASE },
  hover: { duration: MOTION_DURATION.hover, ease: MOTION_EASE },
  modal: { duration: MOTION_DURATION.modal, ease: MOTION_EASE },
  sidebar: { duration: MOTION_DURATION.sidebar, ease: MOTION_EASE },
  chart: { duration: MOTION_DURATION.chart, ease: MOTION_EASE },
};

export const SPRING_GENTLE: Transition = {
  type: "spring",
  stiffness: 340,
  damping: 30,
  mass: 0.85,
};

/**
 * Stagger 35ms, capped at 5 items per group in components
 */
export const STAGGER_STEP_SECONDS = 0.035;
export const STAGGER_MAX_ITEMS = 5;

export const pageTransitionVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: OCEAN_TRANSITION.page,
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: MOTION_DURATION.instant, ease: MOTION_EASE },
  },
};

export const staggerContainerVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: STAGGER_STEP_SECONDS,
      delayChildren: 0.02,
    },
  },
};

export const staggerItemVariants: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: OCEAN_TRANSITION.base,
  },
};

export const modalBackdropVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: MOTION_DURATION.fast, ease: MOTION_EASE } },
  exit: { opacity: 0, transition: { duration: MOTION_DURATION.instant, ease: MOTION_EASE } },
};

export const modalPanelVariants: Variants = {
  initial: { opacity: 0, scale: 0.97, y: 8 },
  animate: { opacity: 1, scale: 1, y: 0, transition: OCEAN_TRANSITION.base },
  exit: { opacity: 0, scale: 0.98, y: 6, transition: OCEAN_TRANSITION.instant },
};

export const drawerSlideVariants: Variants = {
  initial: { x: "-100%", opacity: 0.85 },
  animate: { x: 0, opacity: 1, transition: OCEAN_TRANSITION.sidebar },
  exit: { x: "-100%", opacity: 0.85, transition: OCEAN_TRANSITION.base },
};

export const drawerRightSlideVariants: Variants = {
  initial: { x: "100%", opacity: 0.85 },
  animate: { x: 0, opacity: 1, transition: OCEAN_TRANSITION.sidebar },
  exit: { x: "100%", opacity: 0.85, transition: OCEAN_TRANSITION.base },
};

/**
 * Checks whether animations/view-transitions should be suppressed:
 * - OS prefers-reduced-motion: reduce
 * - User profile toggle data-reduced-motion="true"
 * - Exam room active data-exam-active="true"
 */
export function shouldReduceMotionRuntime(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  const root = document.documentElement;
  if (
    root.dataset.reducedMotion === "true" ||
    root.dataset.examActive === "true"
  ) {
    return true;
  }
  if (typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  return false;
}

/**
 * Progressive enhancement wrapper for the browser View Transitions API.
 * Automatically falls back to synchronous execution if unsupported, in reduced-motion, or in Exam mode.
 */
export function runWithViewTransition(callback: () => void): void {
  if (typeof document === "undefined" || shouldReduceMotionRuntime()) {
    callback();
    return;
  }
  const docWithVT = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };
  if (typeof docWithVT.startViewTransition === "function") {
    try {
      docWithVT.startViewTransition(() => {
        callback();
      });
      return;
    } catch {
      callback();
      return;
    }
  }
  callback();
}

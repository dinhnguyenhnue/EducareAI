"use client";

import React, { useEffect, useState } from "react";
import { LazyMotion, domAnimation, MotionConfig } from "framer-motion";

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [forceReduced, setForceReduced] = useState(false);

  useEffect(() => {
    const syncPreference = () => {
      const root = document.documentElement;
      setForceReduced(
        root.dataset.reducedMotion === "true" ||
          root.dataset.examActive === "true" ||
          localStorage.getItem("educare_reduced_motion") === "true"
      );
    };
    syncPreference();
    window.addEventListener("educare:preferences-change", syncPreference);
    return () => window.removeEventListener("educare:preferences-change", syncPreference);
  }, []);

  return (
    <LazyMotion features={domAnimation} strict={false}>
      {forceReduced ? (
        <MotionConfig reducedMotion="always">{children}</MotionConfig>
      ) : (
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      )}
    </LazyMotion>
  );
}

"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { useRole } from "@/context/RoleContext";
import { AppHeader } from "./AppHeader";
import { AppSidebar } from "./AppSidebar";
import { BottomNav } from "./BottomNav";
import { PageTransition } from "../ui/PageTransition";

const FloatingAIAssistant = dynamic(
  () => import("../ai/FloatingAIAssistant").then((m) => m.FloatingAIAssistant),
  { ssr: false }
);

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { role } = useRole();

  return (
    <div
      data-role={role.toLowerCase()}
      className="min-h-dvh flex flex-col bg-canvas text-ink antialiased"
    >
      {/* Scroll-driven reading progress indicator (Phase V Section 6.3) */}
      <div
        aria-hidden="true"
        className="fixed top-0 inset-x-0 h-0.5 bg-ocean-600/80 z-50 pointer-events-none scroll-reading-progress"
      />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-button focus:bg-ocean-600 focus:text-white focus:font-bold focus:text-xs focus:shadow-dialog"
      >
        Chuyển đến nội dung chính
      </a>
      <AppHeader onOpenMobileSidebar={() => setMobileSidebarOpen(true)} />
      <div className="flex-1 flex min-w-0">
        <AppSidebar
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 max-w-[1440px] w-full mx-auto focus:outline-none"
        >
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
      <FloatingAIAssistant />
      <BottomNav />
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { BookOpen, Sparkles, FileCheck2 } from "lucide-react";

export const STUDENT_LEARNING_TABS = [
  {
    id: "chuong-trinh",
    label: "1. Chương trình & bài học",
    href: "/hoc-sinh/mon-hoc",
    matchPath: "/hoc-sinh/mon-hoc",
    icon: BookOpen,
    desc: "Bài giảng và chủ đề môn học của lớp em",
  },
  {
    id: "thi-diem",
    label: "2. Lớp thí điểm (Khối 6–8)",
    href: "/hoc-sinh/thi-diem",
    matchPath: "/hoc-sinh/thi-diem",
    icon: Sparkles,
    desc: "Bài học tương tác, hình ảnh Drive và trò chơi 10 câu theo khối",
  },
  {
    id: "on-tap",
    label: "3. Ôn tập lớp 6 (KNTT)",
    href: "/hoc-sinh/on-tap",
    matchPath: "/hoc-sinh/on-tap",
    icon: FileCheck2,
    desc: "Đề cương ôn tập Toán, Ngữ văn 6 và trò chơi tự luyện",
  },
] as const;

export function StudentLearningTabs() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");

  return (
    <nav
      aria-label="Chế độ học tập và ôn tập"
      className="rounded-panel border border-border bg-surface p-3 shadow-1"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {STUDENT_LEARNING_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            tabParam === tab.id ||
            (!tabParam &&
              (pathname === tab.matchPath ||
                pathname.startsWith(tab.matchPath + "/")));

          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={`min-h-[44px] p-3 rounded-button border transition-all duration-150 flex items-start gap-2.5 ${
                isActive
                  ? "bg-ocean-light/85 border-ocean-600 text-ink shadow-1"
                  : "bg-canvas border-border hover:bg-surface-muted text-ink-muted hover:text-ink"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 mt-0.5 ${
                  isActive ? "text-ocean-600" : "text-ink-muted"
                }`}
              />
              <div className="min-w-0">
                <div
                  className={`text-sm font-bold truncate ${
                    isActive ? "text-ocean-deep" : "text-ink"
                  }`}
                >
                  {tab.label}
                </div>
                <div className="text-xs text-ink-muted line-clamp-1 mt-0.5">
                  {tab.desc}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

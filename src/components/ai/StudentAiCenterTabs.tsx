"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, MessageSquareQuote, Flame, Compass, Gamepad2 } from "lucide-react";

export const AI_CENTER_TABS = [
  {
    id: "tutor",
    label: "1. Gia sư môn học",
    href: "/hoc-sinh/ai-tutor",
    matchPaths: ["/hoc-sinh/ai-tutor"],
    icon: Flame,
    desc: "Hỏi đáp gợi mở từng bước theo đúng lớp và bài học của em",
    activeClass: "bg-ocean-light/80 border-ocean-600 text-ink shadow-1",
    activeIcon: "text-ocean-600",
    activeTitle: "text-ocean-deep",
  },
  {
    id: "prompt-lab",
    label: "2. Gợi ý câu hỏi",
    href: "/hoc-sinh/prompt-lab",
    matchPaths: ["/hoc-sinh/prompt-lab"],
    icon: MessageSquareQuote,
    desc: "Mẫu câu hỏi theo bài học & khung lắp ghép câu hỏi dễ hiểu",
    activeClass: "bg-ocean-light/80 border-ocean-600 text-ink shadow-1",
    activeIcon: "text-ocean-600",
    activeTitle: "text-ocean-deep",
  },
  {
    id: "subject-skills",
    label: "3. Kỹ năng AI theo môn",
    href: "/hoc-sinh/gemini-gems",
    matchPaths: ["/hoc-sinh/gemini-gems"],
    icon: Compass,
    desc: "Liên kết mở công cụ AI theo môn học & câu hỏi mẫu dự phòng",
    activeClass: "bg-ocean-light/80 border-ocean-600 text-ink shadow-1",
    activeIcon: "text-ocean-600",
    activeTitle: "text-ocean-deep",
  },
  {
    id: "ai-creator",
    label: "4. Sáng tạo cùng AI",
    href: "/hoc-sinh/sang-tao-cung-ai",
    matchPaths: ["/hoc-sinh/sang-tao-cung-ai"],
    icon: Sparkles,
    desc: "Hướng dẫn thiết kế trò chơi học tập từ nội dung bài học",
    activeClass: "bg-ocean-light/80 border-ocean-600 text-ink shadow-1",
    activeIcon: "text-ocean-600",
    activeTitle: "text-ocean-deep",
  },
];

export function StudentAiCenterTabs() {
  const pathname = usePathname();

  // Các mục này nằm trong cổng Học sinh; ở cổng khác bấm vào sẽ bị báo "không có quyền".
  if (!pathname.startsWith("/hoc-sinh")) return null;

  return (
    <nav
      aria-label="Các mục trong Trợ lý AI"
      className="rounded-panel border border-border bg-surface p-3.5 shadow-1"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 pb-3 mb-3 border-b border-border">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-ocean-light text-ocean-deep">
            <Sparkles className="w-3.5 h-3.5" />
            Trung tâm Trợ lý AI học tập
          </span>
          <span className="text-xs text-ink-muted">
            Đồng hành theo lớp và bài học — gợi mở tư duy, không giải bài hộ
          </span>
        </div>
        <Link
          href="/hoc-sinh/xuong-tro-choi"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ocean-600 hover:text-ocean-deep hover:underline"
        >
          <Gamepad2 className="w-3.5 h-3.5" />
          <span>Mở trang Trò chơi học tập →</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {AI_CENTER_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.matchPaths.some(
            (p) => pathname === p || pathname.startsWith(p + "/")
          );
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={`min-h-[44px] p-3 rounded-button border transition-all duration-150 flex items-start gap-2.5 ${
                isActive
                  ? tab.activeClass
                  : "bg-canvas border-border hover:bg-surface-muted text-ink-muted hover:text-ink"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 mt-0.5 ${
                  isActive ? tab.activeIcon : "text-ink-muted"
                }`}
              />
              <div className="min-w-0">
                <div
                  className={`text-sm font-bold truncate ${
                    isActive ? tab.activeTitle : "text-ink"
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

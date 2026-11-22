"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Gamepad2, Code2, FolderKanban, Compass } from "lucide-react";

export const STUDENT_CREATIVE_TABS = [
  {
    id: "choi",
    label: "1. Chơi trò chơi",
    href: "/hoc-sinh/xuong-tro-choi?tab=choi",
    icon: Gamepad2,
    desc: "Trò chơi học tập của các bạn đã được thầy cô duyệt",
  },
  {
    id: "tao",
    label: "2. Tạo trò chơi của em",
    href: "/hoc-sinh/xuong-tro-choi?tab=tao",
    icon: Code2,
    desc: "Thiết kế trò chơi từ bài học và gửi thầy cô duyệt",
  },
  {
    id: "san-pham",
    label: "3. Sản phẩm của em",
    href: "/hoc-sinh/san-pham",
    icon: FolderKanban,
    desc: "Hồ sơ lưu giữ các bài làm và dự án sáng tạo của riêng em",
  },
  {
    id: "cong-dong",
    label: "4. Cộng đồng học tập",
    href: "/hoc-sinh/cong-dong",
    icon: Compass,
    desc: "Chia sẻ sản phẩm và học hỏi kinh nghiệm từ các bạn",
  },
] as const;

export function StudentCreativeTabs({
  activeStudioTab,
  onSelectStudioTab,
}: {
  activeStudioTab?: "LIBRARY" | "MY_STUDIO";
  onSelectStudioTab?: (tab: "LIBRARY" | "MY_STUDIO") => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryTab = searchParams.get("tab");

  const getIsActive = (tabId: string) => {
    if (pathname.startsWith("/hoc-sinh/san-pham")) return tabId === "san-pham";
    if (pathname.startsWith("/hoc-sinh/cong-dong")) return tabId === "cong-dong";
    if (pathname.startsWith("/hoc-sinh/xuong-tro-choi")) {
      if (activeStudioTab === "MY_STUDIO" || queryTab === "tao") {
        return tabId === "tao";
      }
      return tabId === "choi";
    }
    return false;
  };

  return (
    <nav
      aria-label="Các mục Trò chơi và Sáng tạo"
      className="rounded-panel border border-border bg-surface p-3 shadow-1"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {STUDENT_CREATIVE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = getIsActive(tab.id);

          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              onClick={() => {
                if (
                  onSelectStudioTab &&
                  pathname.startsWith("/hoc-sinh/xuong-tro-choi")
                ) {
                  if (tab.id === "choi") onSelectStudioTab("LIBRARY");
                  if (tab.id === "tao") onSelectStudioTab("MY_STUDIO");
                }
              }}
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

"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, LineChart } from "lucide-react";

const CLASS_ANALYTICS_TABS = [
  {
    id: "lop-hoc",
    href: "/giao-vien/lop-hoc",
    label: "1. Danh sách lớp & học sinh",
    description: "Sĩ số, mã học sinh, trạng thái nộp bài và liên kết Google Sheets của lớp",
    icon: Users,
  },
  {
    id: "phan-tich",
    href: "/giao-vien/phan-tich",
    label: "2. Phân tích tiến độ & nhận xét AI",
    description: "Thống kê điểm thực tế, nhật ký làm bài và duyệt nhận xét AI có căn cứ",
    icon: LineChart,
  },
] as const;

export function TeacherClassAnalyticsTabs() {
  const pathname = usePathname() || "";

  return (
    <div
      role="navigation"
      aria-label="Chuyển đổi giữa Danh sách lớp và Phân tích tiến độ"
      className="p-2 rounded-2xl bg-surface border border-border shadow-card"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {CLASS_ANALYTICS_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={`p-3 rounded-xl border transition-all flex items-start gap-2.5 ${
                isActive
                  ? "bg-ocean-600 text-white border-ocean-600 shadow-sm"
                  : "bg-canvas hover:bg-sky-50/60 text-ink border-border"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-sky-100 text-ocean-700"
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold leading-snug">
                  {tab.label}
                </div>
                <div
                  className={`text-[11px] mt-0.5 line-clamp-1 ${
                    isActive ? "text-sky-100" : "text-ink-muted"
                  }`}
                >
                  {tab.description}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

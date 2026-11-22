"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layers, BookOpen } from "lucide-react";

const ADMIN_SCHOOL_TABS = [
  {
    id: "lop-hoc",
    href: "/quan-tri/lop-hoc",
    label: "1. Lớp học & năm học",
    description: "Quản lý năm học, khối lớp 6–8, giáo viên chủ nhiệm và sĩ số thực tế",
    icon: Layers,
  },
  {
    id: "mon-hoc",
    href: "/quan-tri/mon-hoc",
    label: "2. Danh mục môn học & chủ đề",
    description: "Quản lý môn học, chủ đề chương trình, bài giảng số và ngân hàng bài tập",
    icon: BookOpen,
  },
] as const;

export function AdminSchoolTabs() {
  const pathname = usePathname() || "";

  return (
    <div
      role="navigation"
      aria-label="Chuyển đổi giữa Lớp học & năm học và Danh mục môn học"
      className="p-2 rounded-2xl bg-surface border border-border shadow-card"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {ADMIN_SCHOOL_TABS.map((tab) => {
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

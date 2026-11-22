"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserCheck, CheckCircle2 } from "lucide-react";

export interface ParentLinkedChildOption {
  studentId: string;
  studentCode: string;
  fullName: string;
  className: string;
}

export function ParentChildSwitcher({
  childrenList,
  selectedStudentId,
}: {
  childrenList: ParentLinkedChildOption[];
  selectedStudentId?: string | null;
}) {
  const pathname = usePathname() || "/phu-huynh/tong-quan";

  if (childrenList.length === 0) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Bộ chọn con học sinh cố định của Phụ huynh"
      className="p-3.5 rounded-2xl bg-surface border border-border shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2 text-xs font-bold text-ink">
        <UserCheck className="w-4 h-4 text-ocean-600 shrink-0" />
        <span>Đang theo dõi hồ sơ học tập của con:</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {childrenList.map((child) => {
          const isSelected =
            selectedStudentId === child.studentId ||
            (!selectedStudentId && child.studentId === childrenList[0].studentId);
          return (
            <Link
              key={child.studentId}
              href={`${pathname}?studentId=${encodeURIComponent(child.studentId)}`}
              aria-current={isSelected ? "true" : undefined}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 border ${
                isSelected
                  ? "bg-ocean-600 text-white border-ocean-600 shadow-xs"
                  : "bg-canvas hover:bg-sky-50 text-ink border-border"
              }`}
            >
              {isSelected && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
              <span>{child.fullName}</span>
              <span
                className={`text-[11px] font-mono ${
                  isSelected ? "text-sky-100" : "text-ink-muted"
                }`}
              >
                (Lớp {child.className} • {child.studentCode})
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

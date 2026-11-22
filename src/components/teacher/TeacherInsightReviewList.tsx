"use client";

import React, { useState } from "react";
import { CheckCircle2, Edit3, Sparkles, Save } from "lucide-react";

export interface InsightDraftItem {
  id: string;
  studentName: string;
  subjectName: string;
  masteryPercent: number;
  gaps: string;
}

export function TeacherInsightReviewList({
  items,
}: {
  items: InsightDraftItem[];
}) {
  const [statuses, setStatuses] = useState<
    Record<string, "PENDING" | "APPROVED">
  >({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [customTexts, setCustomTexts] = useState<Record<string, string>>({});

  if (items.length === 0) {
    return (
      <div className="p-4 rounded-xl bg-surface border border-violet-200/60 shadow-xs text-xs text-ink-muted">
        Chưa đủ dữ liệu minh chứng học tập để tạo bản nháp gợi ý sư phạm. Hệ thống không hiển thị điểm dự đoán AI khi chưa đủ dữ liệu.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const status = statuses[item.id] || "PENDING";
        const isEditing = editingId === item.id;
        const currentText =
          customTexts[item.id] ??
          `Cần củng cố: ${item.gaps}. Đề xuất ôn lại bài học tương ứng và làm thêm 1 lượt bài tự luyện.`;

        return (
          <div
            key={item.id}
            className="p-3.5 rounded-xl bg-surface border border-violet-200/70 shadow-xs space-y-2 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-violet-800">
                {item.studentName} • {item.subjectName} (
                <span className="tabular-nums">{item.masteryPercent}%</span>)
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  status === "APPROVED"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {status === "APPROVED" ? "Đã duyệt gửi HS/PH" : "Bản nháp chờ GV duyệt"}
              </span>
            </div>

            {isEditing ? (
              <div className="space-y-2">
                <textarea
                  rows={2}
                  value={currentText}
                  onChange={(e) =>
                    setCustomTexts((prev) => ({
                      ...prev,
                      [item.id]: e.target.value,
                    }))
                  }
                  className="w-full p-2.5 rounded-lg bg-canvas border border-border text-xs text-ink"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="px-2.5 py-1 rounded-lg bg-canvas border border-border text-[11px] font-semibold text-ink"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setStatuses((prev) => ({ ...prev, [item.id]: "APPROVED" }));
                    }}
                    className="px-3 py-1 rounded-lg bg-ocean-600 text-white text-[11px] font-bold inline-flex items-center gap-1"
                  >
                    <Save className="w-3 h-3" />
                    Lưu & Duyệt
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-ink-muted leading-relaxed">{currentText}</p>
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setEditingId(item.id)}
                    className="min-h-[32px] px-2.5 py-1 rounded-lg bg-canvas hover:bg-slate-100 border border-border text-[11px] font-semibold text-ink inline-flex items-center gap-1"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Chỉnh sửa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setStatuses((prev) => ({ ...prev, [item.id]: "APPROVED" }))
                    }
                    className="min-h-[32px] px-3 py-1 rounded-lg bg-ocean-600 hover:bg-ocean-700 text-white text-[11px] font-bold inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>
                      {status === "APPROVED" ? "Đã duyệt" : "Duyệt nhận xét"}
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>
        );
      })}

      <div className="p-2.5 rounded-xl bg-violet-100/60 border border-violet-200 text-[11px] text-violet-900 flex items-start gap-2">
        <Sparkles className="w-3.5 h-3.5 text-violet-700 shrink-0 mt-0.5" />
        <span>
          Quy tắc minh bạch: Nhận xét AI chỉ hiển thị bên cổng Học sinh & Phụ huynh sau khi Giáo viên bấm <strong>Duyệt nhận xét</strong>.
        </span>
      </div>
    </div>
  );
}

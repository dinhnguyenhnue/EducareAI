"use client";

import React, { useState } from "react";
import { PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { coverUrl } from "@/lib/video-corner";

export interface LessonOption {
  slug: string;
  grade: number;
  label: string;
}

export interface VideoItem {
  id: string;
  title: string;
  description: string | null;
  provider: string;
  externalId: string | null;
  url: string;
  embedUrl: string | null;
  gradeLevel: number | null;
  sgkSlug: string | null;
  lessonLabel: string | null;
  status: string;
  isLearningResource: boolean;
  reviewNote: string | null;
  authorName: string;
  authorRole: string;
  mine: boolean;
  createdAt: string;
}

export const GRADES = Array.from({ length: 12 }, (_, i) => i + 1);

export const ROLE_LABEL: Record<string, string> = {
  STUDENT: "Học sinh",
  PARENT: "Phụ huynh",
  TEACHER: "Giáo viên",
  ADMIN: "Quản lý",
};

const STATUS: Record<string, { text: string; className: string }> = {
  PENDING: { text: "Chờ duyệt", className: "bg-status-warning-soft text-status-warning border-status-warning-border" },
  REJECTED: { text: "Chưa được duyệt", className: "bg-status-danger-soft text-status-danger border-status-danger-border" },
  HIDDEN: { text: "Đang ẩn", className: "bg-surface-muted text-ink-muted border-border" },
};

export const FIELD =
  "w-full min-h-[44px] px-3 py-2 rounded-button border border-border bg-surface text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600";

/**
 * Ảnh bìa video. Nền minh họa có tên video luôn nằm dưới, nên khi ảnh thật
 * không tải được (mạng chặn, video đã xóa, tệp Drive chưa chia sẻ) ô vẫn không bị đen.
 */
export function VideoCover({
  video,
  large = false,
}: {
  video: Pick<VideoItem, "title" | "provider" | "externalId" | "gradeLevel">;
  large?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const src = coverUrl(video.provider, video.externalId);
  return (
    <span className="absolute inset-0 block bg-gradient-to-br from-ocean-600 to-ocean-deep text-white" aria-hidden="true">
      <span className={cn("absolute inset-x-0 top-0 flex flex-col gap-1", large ? "p-8" : "p-4")}>
        <span className="text-xs font-semibold">Tin học{video.gradeLevel ? ` lớp ${video.gradeLevel}` : ""}</span>
        <span className={cn("font-bold line-clamp-2", large ? "text-2xl" : "text-base")}>{video.title}</span>
      </span>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          loading="lazy"
          // YouTube trả ảnh xám rộng 120px cho video không còn tồn tại.
          onLoad={(e) => setLoaded(e.currentTarget.naturalWidth > 120)}
          className={cn("absolute inset-0 w-full h-full object-cover", !loaded && "opacity-0")}
        />
      )}
      <PlayCircle
        className={cn(
          "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-900/60",
          large ? "w-20 h-20" : "w-12 h-12"
        )}
      />
    </span>
  );
}

export function Pill({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold",
        className ?? "border-border bg-surface-muted text-ink-muted"
      )}
    >
      {children}
    </span>
  );
}

export function VideoPills({ video }: { video: VideoItem }) {
  const status = STATUS[video.status];
  return (
    <>
      {status && <Pill className={status.className}>{status.text}</Pill>}
      {video.gradeLevel && <Pill>Lớp {video.gradeLevel}</Pill>}
      {video.isLearningResource && (
        <Pill className="border-status-success-border bg-status-success-soft text-status-success">Học liệu</Pill>
      )}
    </>
  );
}

export function formatWhen(iso: string): string {
  return new Date(iso).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

export async function api<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    cache: "no-store",
    ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "Có lỗi xảy ra, hãy thử lại."), { data });
  return data as T;
}

/** Chọn lớp rồi chọn bài SGK. */
export function LessonPicker({
  lessons,
  grade,
  slug,
  onChange,
}: {
  lessons: LessonOption[];
  grade: number | null;
  slug: string | null;
  onChange: (next: { grade: number | null; slug: string | null }) => void;
}) {
  const options = lessons.filter((l) => l.grade === grade);
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-3">
      <label className="space-y-1 text-sm font-semibold text-ink">
        <span>Lớp</span>
        <select
          className={FIELD}
          value={grade ?? ""}
          onChange={(e) => onChange({ grade: e.target.value ? Number(e.target.value) : null, slug: null })}
        >
          <option value="">Chung</option>
          {GRADES.map((g) => (
            <option key={g} value={g}>
              Lớp {g}
            </option>
          ))}
        </select>
      </label>
      <label className="space-y-1 text-sm font-semibold text-ink min-w-0">
        <span>Bài trong SGK (không bắt buộc)</span>
        <select
          className={FIELD}
          value={slug ?? ""}
          disabled={options.length === 0}
          onChange={(e) => onChange({ grade, slug: e.target.value || null })}
        >
          <option value="">{grade && options.length === 0 ? "Lớp này chưa có SGK trong hệ thống" : "Chưa gắn bài"}</option>
          {options.map((l) => (
            <option key={l.slug} value={l.slug}>
              {l.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
